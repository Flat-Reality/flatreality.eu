alter table public.channel_newsletter_subscribers
  add column topic text not null default 'all' check (topic in ('all', 'partners', 'studio'));

create function public.channel_newsletter_request(p_email text, p_locale text, p_topic text)
returns uuid language plpgsql set search_path = '' as $$
declare confirmation_token uuid;
begin
  perform pg_advisory_xact_lock(1940283);
  if (select count(*) from public.channel_newsletter_subscribers
      where requested_at >= now() - interval '1 minute') >= 12 then
    raise exception 'rate limit' using errcode = 'P4290';
  end if;
  insert into public.channel_newsletter_subscribers as s (email, locale, topic)
  values (p_email, p_locale, p_topic)
  on conflict (email) do update
  set token = gen_random_uuid(), locale = excluded.locale, topic = excluded.topic, requested_at = now()
  where s.confirmed_at is null and s.requested_at < now() - interval '15 minutes'
  returning token into confirmation_token;
  return confirmation_token;
end;
$$;

create or replace function public.channel_newsletter_request(p_email text, p_locale text)
returns uuid language sql set search_path = '' as $$
  select public.channel_newsletter_request(p_email, p_locale, 'all');
$$;

create function public.channel_newsletter_confirm(p_token uuid)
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
      or (subscriber.topic = 'partners' and a.category = 'fr-partners')
      or (subscriber.topic = 'studio' and a.category is distinct from 'fr-partners'))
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
    returning p.article_id, a.category, greatest(a.published_at,p.queued_at) as audience_at
  )
  insert into public.channel_newsletter_deliveries (article_id, subscriber_id)
  select r.article_id, s.id from ready r join public.channel_newsletter_subscribers s on s.confirmed_at <= r.audience_at
    and (s.topic = 'all'
      or (s.topic = 'partners' and r.category = 'fr-partners')
      or (s.topic = 'studio' and r.category is distinct from 'fr-partners'))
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

revoke all on function public.channel_newsletter_request(text,text,text),
  public.channel_newsletter_confirm(uuid) from public, anon, authenticated;
grant execute on function public.channel_newsletter_request(text,text,text),
  public.channel_newsletter_confirm(uuid) to service_role;
