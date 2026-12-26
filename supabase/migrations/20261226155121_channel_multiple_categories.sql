alter table public.channel_articles
  add column additional_categories text[] not null default '{}',
  add constraint channel_article_categories_valid check (
    additional_categories <@ array['studio', 'rain-heart', 'the-nick', 'fr-partners']
    and not (category = any(additional_categories))
    and cardinality(additional_categories) <= 3
    and cardinality(additional_categories) =
      ('studio' = any(additional_categories))::int +
      ('rain-heart' = any(additional_categories))::int +
      ('the-nick' = any(additional_categories))::int +
      ('fr-partners' = any(additional_categories))::int
  );

create or replace function public.channel_newsletter_confirm(p_token uuid)
returns boolean language plpgsql set search_path = '' as $$
declare
  subscriber public.channel_newsletter_subscribers%rowtype;
  latest public.channel_articles%rowtype;
begin
  update public.channel_newsletter_subscribers s
  set confirmed_at = now()
  where s.token = p_token and s.confirmed_at is null
    and s.requested_at >= now() - interval '24 hours'
  returning s.* into subscriber;

  if not found then
    return exists (
      select 1 from public.channel_newsletter_subscribers
      where token = p_token and confirmed_at is not null
    );
  end if;

  select a.* into latest
  from public.channel_articles a
  where a.status in ('published', 'scheduled') and a.published_at <= now()
    and (subscriber.topic = 'all'
      or (subscriber.topic = 'partners' and (a.category = 'fr-partners' or 'fr-partners' = any(a.additional_categories)))
      or (subscriber.topic = 'studio' and (a.category <> 'fr-partners' or cardinality(a.additional_categories) > 0)))
  order by a.published_at desc, a.id desc
  limit 1;

  if found then
    -- Older articles may have been published before the newsletter was installed.
    -- Register them for this subscriber without expanding a broadcast.
    insert into public.channel_newsletter_publications (article_id, expanded_at, article)
    values (latest.id, now(), jsonb_build_object(
      'title', latest.title, 'slug', latest.slug, 'excerpt', latest.excerpt, 'cover', latest.cover_url
    ))
    on conflict do nothing;

    insert into public.channel_newsletter_deliveries (article_id, subscriber_id)
    values (latest.id, subscriber.id)
    on conflict do nothing;
  end if;
  return true;
end;
$$;

create or replace function public.channel_newsletter_claim()
returns table (article_id uuid, subscriber_id uuid, article jsonb, email text, locale text, token uuid)
language sql set search_path = '' as $$
  with ready as (
    update public.channel_newsletter_publications p
    set expanded_at = now(),
        article = jsonb_build_object('title', a.title, 'slug', a.slug, 'excerpt', a.excerpt, 'cover', a.cover_url)
    from public.channel_articles a
    where p.article_id = a.id and p.expanded_at is null and a.status in ('published','scheduled') and a.published_at <= now()
    returning p.article_id, a.category, a.additional_categories, greatest(a.published_at,p.queued_at) as audience_at
  )
  insert into public.channel_newsletter_deliveries (article_id, subscriber_id)
  select r.article_id, s.id from ready r join public.channel_newsletter_subscribers s on s.confirmed_at <= r.audience_at
    and (s.topic = 'all'
      or (s.topic = 'partners' and (r.category = 'fr-partners' or 'fr-partners' = any(r.additional_categories)))
      or (s.topic = 'studio' and (r.category <> 'fr-partners' or cardinality(r.additional_categories) > 0)))
  on conflict do nothing;

  with picked as (
    select d.article_id, d.subscriber_id
    from public.channel_newsletter_deliveries d
    join public.channel_articles a on a.id = d.article_id
    where d.sent_at is null and d.retry_at <= now() and d.attempts < 8
      and d.queued_at > now() - interval '20 hours'
      and a.status in ('published','scheduled') and a.published_at <= now()
    order by d.retry_at, d.article_id, d.subscriber_id
    limit 5 for update of d skip locked
  )
  update public.channel_newsletter_deliveries d
  set attempts = d.attempts + 1, retry_at = now() + interval '10 minutes'
  from picked k, public.channel_newsletter_subscribers s, public.channel_newsletter_publications p
  where d.article_id = k.article_id and d.subscriber_id = k.subscriber_id
    and s.id = k.subscriber_id and p.article_id = k.article_id
  returning d.article_id, d.subscriber_id, p.article, s.email, s.locale, s.token;
$$;
