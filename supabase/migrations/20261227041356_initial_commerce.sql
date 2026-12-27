-- Service-mediated commerce: public clients cannot read customer or manufacturing data.
-- gen_random_uuid is built into supported PostgreSQL versions.
create table public.shop_settings (id text primary key check (id = 'store'), value jsonb not null default '{}', updated_at timestamptz not null default now());
insert into public.shop_settings (id) values ('store');
create table public.orders (
 id uuid primary key default gen_random_uuid(), reference text unique not null,
 request_id uuid unique not null, request_fingerprint text not null,
 email text, status text not null default 'awaiting_payment' check (status in ('awaiting_payment','paid','reviewing','ready_to_print','printing','quality_check','ready_to_ship','shipped','delivered','cancelled','refunded')),
 subtotal_cents integer not null check (subtotal_cents > 0), currency text not null default 'usd' check(currency = 'usd'),
 manufacturing_spec jsonb not null default '{}', checkout_spec jsonb not null default '{}',
 stripe_session_id text unique, stripe_payment_intent text, amount_paid_cents integer, shipping_address jsonb,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders on delete cascade, design jsonb not null, quantity integer not null check(quantity between 1 and 100), unit_price_cents integer not null check(unit_price_cents > 0));
create index order_items_order_id_idx on public.order_items(order_id);
create table public.manufacturing_jobs (id uuid primary key default gen_random_uuid(), order_id uuid not null unique references public.orders, geometry_asset text, printer text not null default 'Bambu Lab H2S', notes text not null default '', created_at timestamptz not null default now());
create table public.shipments (id uuid primary key default gen_random_uuid(), order_id uuid not null unique references public.orders, shippo_transaction_id text unique not null, carrier text, tracking_number text, tracking_url text, label_url text, tracking_status text, updated_at timestamptz not null default now());
create table public.inquiries (id uuid primary key default gen_random_uuid(), name text not null, email text not null, message text not null, kind text not null check(kind in ('contact','bulk')), quantity integer, website text, created_at timestamptz not null default now());
create table public.illustrations (id text primary key, label text not null, category text not null, species text[], genera text[], families text[], svg_path text not null, enabled boolean not null default true, created_at timestamptz not null default now());
create table public.email_outbox (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders, kind text not null, recipient text not null, payload jsonb not null, attempts integer not null default 0, lease_until timestamptz, sent_at timestamptz, last_error text, created_at timestamptz not null default now(), unique(order_id,kind));
create table public.webhook_events (id text primary key, kind text not null, created_at timestamptz not null default now());
create table public.audit_log (id bigint generated always as identity primary key, actor_id uuid, entity_id text, action text not null, detail jsonb not null default '{}', created_at timestamptz not null default now());
create table public.rate_limits (key text primary key, hits integer not null, expires_at timestamptz not null);
create table public.taxonomy_cache (key text primary key, value jsonb not null, expires_at timestamptz not null);

alter table public.shop_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.manufacturing_jobs enable row level security;
alter table public.shipments enable row level security;
alter table public.inquiries enable row level security;
alter table public.illustrations enable row level security;
alter table public.email_outbox enable row level security;
alter table public.webhook_events enable row level security;
alter table public.audit_log enable row level security;
alter table public.rate_limits enable row level security;
alter table public.taxonomy_cache enable row level security;
revoke all on public.shop_settings, public.orders, public.order_items, public.manufacturing_jobs, public.shipments, public.inquiries, public.illustrations, public.email_outbox, public.webhook_events, public.audit_log, public.rate_limits, public.taxonomy_cache from anon, authenticated;
grant all on public.shop_settings, public.orders, public.order_items, public.manufacturing_jobs, public.shipments, public.inquiries, public.illustrations, public.email_outbox, public.webhook_events, public.audit_log, public.rate_limits, public.taxonomy_cache to service_role;
grant usage, select on sequence public.audit_log_id_seq to service_role;

create function public.consume_rate_limit(p_key text, p_limit integer, p_seconds integer) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare count_value integer;
begin
 insert into public.rate_limits(key,hits,expires_at) values(p_key,1,now()+make_interval(secs=>p_seconds))
 on conflict(key) do update set hits=case when public.rate_limits.expires_at < now() then 1 else public.rate_limits.hits+1 end,
 expires_at=case when public.rate_limits.expires_at < now() then now()+make_interval(secs=>p_seconds) else public.rate_limits.expires_at end
 returning hits into count_value;
 return count_value <= p_limit;
end; $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;

create function public.create_order_draft(p_id uuid,p_reference text,p_request_id uuid,p_fingerprint text,p_email text,p_subtotal integer,p_items jsonb,p_manufacturing jsonb,p_checkout jsonb default '{}') returns uuid
language plpgsql security invoker set search_path = '' as $$
declare existing public.orders; item jsonb;
begin
 select * into existing from public.orders where request_id=p_request_id;
 if found then
  if existing.request_fingerprint <> p_fingerprint then raise exception 'Request ID already used'; end if;
  return existing.id;
 end if;
 insert into public.orders(id,reference,request_id,request_fingerprint,email,subtotal_cents,manufacturing_spec,checkout_spec) values(p_id,p_reference,p_request_id,p_fingerprint,p_email,p_subtotal,p_manufacturing,p_checkout);
 for item in select * from jsonb_array_elements(p_items) loop
  insert into public.order_items(order_id,design,quantity,unit_price_cents) values(p_id,item->'design',(item->>'quantity')::integer,(item->>'unit_price_cents')::integer);
 end loop;
 return p_id;
end; $$;
revoke all on function public.create_order_draft(uuid,text,uuid,text,text,integer,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.create_order_draft(uuid,text,uuid,text,text,integer,jsonb,jsonb,jsonb) to service_role;

-- A webhook receipt, payment transition, print job and email intent commit together.
create function public.fulfill_checkout(p_event_id text,p_session_id text,p_order_id uuid,p_subtotal integer,p_total integer,p_currency text,p_email text,p_payment_intent text,p_shipping jsonb) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare current_order public.orders;
begin
 insert into public.webhook_events(id,kind) values(p_event_id,'checkout_paid') on conflict do nothing;
 if not found then return false; end if;
 select * into current_order from public.orders where id=p_order_id for update;
 if not found then raise exception 'Order missing'; end if;
 if coalesce(btrim(p_session_id),'') = '' or current_order.stripe_session_id is distinct from p_session_id or current_order.subtotal_cents is distinct from p_subtotal or current_order.currency is distinct from p_currency or p_total is null or p_total <= 0 or p_total < p_subtotal or coalesce(btrim(p_email),'') = '' then raise exception 'Checkout mismatch'; end if;
 if current_order.status <> 'awaiting_payment' then return false; end if;
 update public.orders set status='paid',email=p_email,amount_paid_cents=p_total,stripe_payment_intent=p_payment_intent,shipping_address=p_shipping,updated_at=now() where id=p_order_id;
 insert into public.manufacturing_jobs(order_id,geometry_asset) values(p_order_id,current_order.manufacturing_spec->>'approvedGeometryAsset') on conflict do nothing;
 insert into public.email_outbox(order_id,kind,recipient,payload) values(p_order_id,'order_confirmation',p_email,jsonb_build_object('reference',current_order.reference)) on conflict do nothing;
 insert into public.audit_log(entity_id,action,detail) values(p_order_id::text,'payment_verified',jsonb_build_object('event',p_event_id));
 return true;
end; $$;
revoke all on function public.fulfill_checkout(text,text,uuid,integer,integer,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.fulfill_checkout(text,text,uuid,integer,integer,text,text,text,jsonb) to service_role;

create function public.claim_email_jobs() returns setof public.email_outbox language sql security invoker set search_path='' as $$
 update public.email_outbox set lease_until=now()+interval '5 minutes',attempts=attempts+1 where id in (
 select id from public.email_outbox where sent_at is null and attempts<10 and (lease_until is null or lease_until<now()) order by created_at for update skip locked limit 10
 ) returning *;
$$;
revoke all on function public.claim_email_jobs() from public,anon,authenticated;
grant execute on function public.claim_email_jobs() to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('manufacturing','manufacturing',false,52428800,array['image/svg+xml','application/octet-stream','model/stl','application/zip']) on conflict(id) do nothing;
-- The private manufacturing bucket has no anonymous/authenticated policies; signed downloads are issued by admin-only server endpoints.

create table public.shipping_quotes (rate_id text primary key, order_id uuid not null references public.orders, detail jsonb not null, created_at timestamptz not null default now());
create table public.shipping_label_attempts (order_id uuid primary key references public.orders, rate_id text not null, state text not null default 'pending', transaction_id text, created_at timestamptz not null default now());
alter table public.shipping_quotes enable row level security;
alter table public.shipping_label_attempts enable row level security;
revoke all on public.shipping_quotes,public.shipping_label_attempts from anon,authenticated;
grant all on public.shipping_quotes,public.shipping_label_attempts to service_role;

create function public.transition_order(p_order_id uuid,p_from text,p_to text,p_actor uuid,p_note text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if not ((p_from='awaiting_payment' and p_to='cancelled') or (p_from='paid' and p_to='reviewing') or (p_from='reviewing' and p_to='ready_to_print') or (p_from='ready_to_print' and p_to in ('printing','reviewing')) or (p_from='printing' and p_to in ('quality_check','reviewing')) or (p_from='quality_check' and p_to in ('ready_to_ship','printing')) or (p_from='ready_to_ship' and p_to in ('quality_check','shipped')) or (p_from='shipped' and p_to='delivered')) then raise exception 'Invalid transition'; end if;
 if p_to='shipped' and not exists(select 1 from public.shipments where order_id=p_order_id) then raise exception 'Shipping label required'; end if;
 update public.orders set status=p_to,updated_at=now() where id=p_order_id and status=p_from;
 if not found then return false; end if;
 insert into public.audit_log(actor_id,entity_id,action,detail) values(p_actor,p_order_id::text,'order_status',jsonb_build_object('from',p_from,'to',p_to,'note',p_note));
 if p_to='shipped' then
 insert into public.email_outbox(order_id,kind,recipient,payload)
 select o.id,'shipping_confirmation',o.email,jsonb_build_object('reference',o.reference,'trackingUrl',s.tracking_url)
 from public.orders o join public.shipments s on s.order_id=o.id where o.id=p_order_id on conflict do nothing;
 end if;
 return true;
end; $$;
revoke all on function public.transition_order(uuid,text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.transition_order(uuid,text,text,uuid,text) to service_role;

create function public.record_refund(p_event_id text,p_payment_intent text,p_full boolean,p_amount integer) returns boolean
language plpgsql security invoker set search_path='' as $$
declare order_id uuid;
begin
 insert into public.webhook_events(id,kind) values(p_event_id,'refund') on conflict do nothing;
 if not found then return false; end if;
 select id into order_id from public.orders where stripe_payment_intent=p_payment_intent for update;
 if not found then raise exception 'Order missing for refund'; end if;
 if p_full then update public.orders set status='refunded',updated_at=now() where id=order_id; end if;
 insert into public.audit_log(entity_id,action,detail) values(order_id::text,'refund_recorded',jsonb_build_object('full',p_full,'amount_cents',p_amount));
 return true;
end; $$;
revoke all on function public.record_refund(text,text,boolean,integer) from public,anon,authenticated;
grant execute on function public.record_refund(text,text,boolean,integer) to service_role;

create function public.retry_email_job(p_id uuid,p_actor uuid,p_note text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 update public.email_outbox set attempts=0,lease_until=null,last_error=null
 where id=p_id and sent_at is null and attempts>0 and (lease_until is null or lease_until<now());
 if not found then return false; end if;
 insert into public.audit_log(actor_id,entity_id,action,detail) values(p_actor,p_id::text,'email_requeued_after_reconciliation',jsonb_build_object('note',p_note));
 return true;
end; $$;
revoke all on function public.retry_email_job(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.retry_email_job(uuid,uuid,text) to service_role;
