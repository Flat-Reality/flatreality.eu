create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.channel_newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) between 3 and 254),
  locale text not null check (locale in ('en', 'es')),
  token uuid not null unique default gen_random_uuid(),
  requested_at timestamptz not null default now(),
  confirmed_at timestamptz
);
create index on public.channel_newsletter_subscribers (requested_at);
create index on public.channel_newsletter_subscribers (confirmed_at) where confirmed_at is not null;

create table public.channel_newsletter_publications (
  article_id uuid primary key references public.channel_articles(id) on delete cascade,
  queued_at timestamptz not null default now(),
  expanded_at timestamptz,
  article jsonb
);

create table public.channel_newsletter_deliveries (
  article_id uuid references public.channel_newsletter_publications(article_id) on delete cascade,
  subscriber_id uuid references public.channel_newsletter_subscribers(id) on delete cascade,
  queued_at timestamptz not null default now(),
  retry_at timestamptz not null default now(),
  attempts integer not null default 0,
  sent_at timestamptz,
  primary key (article_id, subscriber_id)
);
create index on public.channel_newsletter_deliveries (retry_at) where sent_at is null;
create index on public.channel_newsletter_deliveries (subscriber_id);

alter table public.channel_newsletter_subscribers enable row level security;
alter table public.channel_newsletter_publications enable row level security;
alter table public.channel_newsletter_deliveries enable row level security;
revoke all on public.channel_newsletter_subscribers, public.channel_newsletter_publications,
  public.channel_newsletter_deliveries from public, anon, authenticated;
grant select, insert, update, delete on public.channel_newsletter_subscribers,
  public.channel_newsletter_publications, public.channel_newsletter_deliveries to service_role;

create function public.channel_newsletter_request(p_email text, p_locale text)
returns uuid language plpgsql set search_path = '' as $$
declare confirmation_token uuid;
begin
  perform pg_advisory_xact_lock(1940283);
  if (select count(*) from public.channel_newsletter_subscribers
      where requested_at >= now() - interval '1 minute') >= 12 then
    raise exception 'rate limit' using errcode = 'P4290';
  end if;
  insert into public.channel_newsletter_subscribers as s (email, locale)
  values (p_email, p_locale)
  on conflict (email) do update set token = gen_random_uuid(), locale = excluded.locale, requested_at = now()
  where s.confirmed_at is null and s.requested_at < now() - interval '15 minutes'
  returning token into confirmation_token;
  return confirmation_token;
end;
$$;

create function public.channel_newsletter_enqueue()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status in ('published', 'scheduled') and new.published_at is not null then
    if tg_op = 'INSERT' or old.status = 'draft' or old.published_at > now() then
      insert into public.channel_newsletter_publications (article_id) values (new.id)
      on conflict do nothing;
    end if;
  end if;
  return new;
end;
$$;

create trigger channel_newsletter_article
after insert or update of status, published_at on public.channel_articles
for each row execute function public.channel_newsletter_enqueue();

insert into public.channel_newsletter_publications (article_id)
select id from public.channel_articles where status = 'scheduled' and published_at > now();

create function public.channel_newsletter_claim()
returns table (article_id uuid, subscriber_id uuid, article jsonb, email text, locale text, token uuid)
language sql set search_path = '' as $$
  with ready as (
    update public.channel_newsletter_publications p
    set expanded_at = now(),
        article = jsonb_build_object('title', a.title, 'slug', a.slug, 'excerpt', a.excerpt, 'cover', a.cover_url)
    from public.channel_articles a
    where p.article_id = a.id and p.expanded_at is null and a.status in ('published','scheduled') and a.published_at <= now()
    returning p.article_id, greatest(a.published_at,p.queued_at) as audience_at
  )
  insert into public.channel_newsletter_deliveries (article_id, subscriber_id)
  select r.article_id, s.id from ready r join public.channel_newsletter_subscribers s on s.confirmed_at <= r.audience_at;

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

select vault.create_secret(gen_random_uuid()::text || gen_random_uuid()::text, 'channel_newsletter_cron')
where not exists (select 1 from vault.secrets where name = 'channel_newsletter_cron');

create function public.channel_newsletter_credentials()
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(name, decrypted_secret), '{}'::jsonb)
  from vault.decrypted_secrets where name in ('channel_newsletter_cron', 'channel_resend_api_key', 'resend_api_key');
$$;

revoke all on function public.channel_newsletter_request(text,text), public.channel_newsletter_enqueue(),
  public.channel_newsletter_claim(), public.channel_newsletter_credentials() from public, anon, authenticated;
grant execute on function public.channel_newsletter_request(text,text), public.channel_newsletter_enqueue(),
  public.channel_newsletter_claim(), public.channel_newsletter_credentials() to service_role;

select cron.schedule('channel-newsletter', '* * * * *', $job$
  select net.http_post(
    url := 'https://yuballunxclgwdaqtbnz.supabase.co/functions/v1/channel-newsletter/deliver',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || decrypted_secret),
    timeout_milliseconds := 55000
  ) from vault.decrypted_secrets where name = 'channel_newsletter_cron';
$job$);

select cron.schedule('channel-newsletter-cleanup', '23 3 * * *', $job$
  delete from public.channel_newsletter_subscribers
  where confirmed_at is null and requested_at < now() - interval '1 day';
  delete from public.channel_newsletter_deliveries where queued_at < now() - interval '30 days';
$job$);
