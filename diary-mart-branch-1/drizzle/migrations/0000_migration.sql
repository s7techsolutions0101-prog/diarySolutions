
create type public.app_role as enum ('admin', 'customer');
create type public.order_status as enum ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled');
create type public.message_status as enum ('new', 'in_progress', 'resolved');

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Read own roles or admin reads all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins grant roles" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins revoke roles" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- emails that become admin when they register (not reachable through the API)
create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;
insert into public.admin_emails (email) values ('jpnarayana2905@gmail.com');

-- profiles (includes the delivery address)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  address_line text not null default '',
  city text not null default '',
  state text not null default '',
  postal_code text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or admin reads all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- the email column is set at sign-up and must not be changed by the customer
create or replace function public.protect_profile_email()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.email is distinct from old.email and coalesce(auth.role(), '') = 'authenticated' then
    new.email = old.email;
  end if;
  return new;
end $$;
create trigger profiles_protect_email before update on public.profiles
  for each row execute function public.protect_profile_email();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '')
  )
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'customer')
  on conflict do nothing;
  if exists (select 1 from public.admin_emails a where a.email = lower(coalesce(new.email, ''))) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- catalogue
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  description text not null default '',
  details text not null default '',
  price numeric(10,2) not null check (price >= 0),
  unit text not null default '',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  image_url text not null default '',
  gallery text[] not null default '{}',
  specifications jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
create index products_featured_idx on public.products (is_featured) where is_featured;
grant select on public.categories, public.products to anon;
grant select, insert, update, delete on public.categories, public.products to authenticated;
grant all on public.categories, public.products to service_role;
alter table public.categories enable row level security;
alter table public.products enable row level security;
create policy "Anyone can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins add categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);
create policy "Admins add products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- orders
create sequence public.order_number_seq start 1001;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number integer not null unique default nextval('public.order_number_seq'),
  user_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'pending',
  total numeric(12,2) not null check (total >= 0),
  delivery_name text not null,
  delivery_phone text not null,
  delivery_address text not null,
  delivery_city text not null,
  delivery_state text not null default '',
  delivery_postal_code text not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit text not null default '',
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant all on public.orders, public.order_items to service_role;
grant usage on sequence public.order_number_seq to service_role;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
create policy "Read own orders or admin reads all" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Read own order items or admin reads all" on public.order_items for select to authenticated
  using (order_id in (select id from public.orders where user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- Places an order for the signed-in customer. Prices and stock come from the
-- products table, never from the caller.
create or replace function public.place_order(
  p_items jsonb,
  p_name text,
  p_phone text,
  p_address text,
  p_city text,
  p_state text,
  p_postal_code text,
  p_notes text default ''
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_order uuid;
  v_total numeric(12,2) := 0;
  v_item record;
  v_product public.products%rowtype;
begin
  if v_user is null then raise exception 'You must be signed in to place an order'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'Too many items in one order'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 or length(p_name) > 100 then raise exception 'Please enter a delivery name'; end if;
  if length(trim(coalesce(p_phone, ''))) < 7 or length(p_phone) > 20 then raise exception 'Please enter a valid phone number'; end if;
  if length(trim(coalesce(p_address, ''))) < 5 or length(p_address) > 300 then raise exception 'Please enter a delivery address'; end if;
  if length(trim(coalesce(p_city, ''))) < 2 or length(p_city) > 80 then raise exception 'Please enter a city'; end if;
  if length(trim(coalesce(p_postal_code, ''))) < 3 or length(p_postal_code) > 12 then raise exception 'Please enter a postal code'; end if;

  insert into public.orders (user_id, total, delivery_name, delivery_phone, delivery_address, delivery_city, delivery_state, delivery_postal_code, notes)
  values (v_user, 0, trim(p_name), trim(p_phone), trim(p_address), trim(p_city), left(trim(coalesce(p_state, '')), 80), trim(p_postal_code), left(coalesce(p_notes, ''), 500))
  returning id into v_order;

  for v_item in
    select (e->>'product_id')::uuid as product_id, sum((e->>'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) e
    group by 1 order by 1
  loop
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 999 then
      raise exception 'Invalid quantity';
    end if;
    select * into v_product from public.products where id = v_item.product_id for update;
    if not found then raise exception 'A product in your cart no longer exists'; end if;
    if not v_product.is_available then raise exception '% is currently unavailable', v_product.name; end if;
    if v_product.stock_quantity < v_item.quantity then
      raise exception 'Only % left of %', v_product.stock_quantity, v_product.name;
    end if;
    update public.products set stock_quantity = stock_quantity - v_item.quantity where id = v_product.id;
    insert into public.order_items (order_id, product_id, product_name, unit, unit_price, quantity, line_total)
    values (v_order, v_product.id, v_product.name, v_product.unit, v_product.price, v_item.quantity, v_product.price * v_item.quantity);
    v_total := v_total + v_product.price * v_item.quantity;
  end loop;

  update public.orders set total = v_total where id = v_order;
  return v_order;
end $$;
revoke execute on function public.place_order(jsonb, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text, text, text, text, text) to authenticated;

-- admin dashboard numbers
create or replace function public.admin_dashboard()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not allowed'; end if;
  return jsonb_build_object(
    'total_products', (select count(*) from public.products),
    'available_products', (select count(*) from public.products where is_available and stock_quantity > 0),
    'out_of_stock_products', (select count(*) from public.products where is_available and stock_quantity = 0),
    'unavailable_products', (select count(*) from public.products where not is_available),
    'total_customers', (select count(*) from public.profiles),
    'total_orders', (select count(*) from public.orders),
    'pending_orders', (select count(*) from public.orders where status = 'pending'),
    'total_revenue', (select coalesce(sum(total), 0) from public.orders where status <> 'cancelled'),
    'new_messages', (select count(*) from public.contact_messages where status = 'new')
  );
end $$;

-- contact form
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null,
  message text not null,
  status public.message_status not null default 'new',
  created_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc);
grant insert on public.contact_messages to anon;
grant select, insert, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Anyone can send a message" on public.contact_messages for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(name) between 2 and 100
    and char_length(email) between 5 and 255
    and char_length(phone) <= 20
    and char_length(subject) between 2 and 150
    and char_length(message) between 10 and 2000
  );
create policy "Admins read messages" on public.contact_messages for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update messages" on public.contact_messages for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete messages" on public.contact_messages for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

revoke execute on function public.admin_dashboard() from public, anon;
grant execute on function public.admin_dashboard() to authenticated;

-- newsletter
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);
grant insert on public.newsletter_subscribers to anon;
grant select, insert, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;
create policy "Anyone can subscribe" on public.newsletter_subscribers for insert to anon, authenticated
  with check (char_length(email) between 5 and 255 and email = lower(email));
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete subscribers" on public.newsletter_subscribers for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- product photo uploads (admins only)
create policy "Admins read product images" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

-- starter catalogue
insert into public.categories (id, name, slug, sort_order) values
  ('10000000-0000-0000-0000-000000000001', 'Milk', 'milk', 1),
  ('10000000-0000-0000-0000-000000000002', 'Curd & Yogurt', 'curd-yogurt', 2),
  ('10000000-0000-0000-0000-000000000003', 'Butter & Cream', 'butter-cream', 3),
  ('10000000-0000-0000-0000-000000000004', 'Cheese', 'cheese', 4),
  ('10000000-0000-0000-0000-000000000005', 'Drinks & Desserts', 'drinks-desserts', 5);

insert into public.products (category_id, name, description, details, price, unit, stock_quantity, is_available, is_featured, image_url, gallery, specifications) values
('10000000-0000-0000-0000-000000000001', 'Farm Fresh Cow Milk', 'Whole milk from this morning''s milking, chilled and delivered the same day.',
 'Our everyday whole milk is collected at dawn, chilled within minutes and bottled on the farm. Nothing is added and nothing is taken away, so you get the natural cream line and a clean, sweet taste. Ideal for drinking, tea, coffee and setting curd at home.',
 68, '1 litre', 120, true, true, '/__l5e/assets-v1/b8ae16d5-de1c-46c2-8b6d-0beffbe58fab/p-fresh-milk.jpg',
 array['/__l5e/assets-v1/061fb093-f87c-4b4b-a632-92e09f448d73/p-glass-milk.jpg','/__l5e/assets-v1/8cf441d9-4e1b-4e51-8374-1db4648f8a83/p-milk-cookies.jpg'],
 '{"Fat":"4.5%","Type":"Whole cow milk","Processing":"Pasteurised","Pack":"Reusable bottle","Storage":"Keep refrigerated below 4°C","Best within":"2 days"}'),
('10000000-0000-0000-0000-000000000001', 'A2 Desi Cow Milk', 'Single-herd A2 milk from our native-breed cows, in a returnable glass bottle.',
 'Milk from our small herd of native-breed cows, kept separate from start to finish. Many families find A2 milk gentler and richer in flavour. It arrives in a swing-top glass bottle that we collect, wash and reuse.',
 110, '1 litre', 40, true, true, '/__l5e/assets-v1/c6ea53b7-d1d8-41d4-b61b-583d1ce55a2f/p-bottle-milk.jpg',
 array['/__l5e/assets-v1/b8ae16d5-de1c-46c2-8b6d-0beffbe58fab/p-fresh-milk.jpg'],
 '{"Fat":"4.8%","Type":"A2 cow milk","Processing":"Gently pasteurised","Pack":"Returnable glass bottle","Storage":"Keep refrigerated below 4°C","Best within":"2 days"}'),
('10000000-0000-0000-0000-000000000001', 'Toned Milk', 'Lighter milk with the same farm freshness, for everyday use.',
 'Toned milk with a lower fat content for those who prefer a lighter glass. Same-day fresh and just as good in tea, coffee and cereal.',
 32, '500 ml', 150, true, false, '/__l5e/assets-v1/061fb093-f87c-4b4b-a632-92e09f448d73/p-glass-milk.jpg',
 array['/__l5e/assets-v1/8cf441d9-4e1b-4e51-8374-1db4648f8a83/p-milk-cookies.jpg'],
 '{"Fat":"3.0%","Type":"Toned cow milk","Processing":"Pasteurised","Storage":"Keep refrigerated below 4°C","Best within":"2 days"}'),
('10000000-0000-0000-0000-000000000002', 'Fresh Dahi', 'Thick, set curd made from whole milk with a mild, clean tang.',
 'Set overnight in small batches from our whole milk, this curd is thick enough to hold a spoon. Lovely on its own, with rice, or whisked into raita and chaas.',
 55, '400 g', 60, true, true, '/__l5e/assets-v1/18665a2f-f7c1-4361-afa2-2537d85a8ae5/p-curd.jpg',
 '{}', '{"Fat":"4.0%","Made from":"Whole cow milk","Cultures":"Live active cultures","Storage":"Keep refrigerated","Best within":"5 days"}'),
('10000000-0000-0000-0000-000000000002', 'Strawberry Yogurt Cups', 'Creamy yogurt layered with real strawberry, in ready-to-eat cups.',
 'Smooth set yogurt topped with strawberry pieces. Made with our own milk and real fruit, with no artificial colours.',
 140, 'Pack of 4 × 100 g', 35, true, false, '/__l5e/assets-v1/2a99d098-f730-4285-8c7b-cf5c39f400b9/p-yogurt.jpg',
 '{}', '{"Made from":"Whole cow milk","Fruit":"Strawberry","Storage":"Keep refrigerated","Best within":"7 days"}'),
('10000000-0000-0000-0000-000000000003', 'White Butter', 'Hand-churned unsalted butter with a fresh, creamy flavour.',
 'Churned from cultured cream in small batches. Unsalted, soft and fragrant; spread it on hot rotis and parathas or use it for baking.',
 140, '200 g', 45, true, true, '/__l5e/assets-v1/84a1f618-33c6-4ccd-9a75-5dcdb7c87cba/p-butter.jpg',
 '{}', '{"Type":"Unsalted cultured butter","Milk fat":"82%","Storage":"Keep refrigerated","Best within":"15 days"}'),
('10000000-0000-0000-0000-000000000003', 'Fresh Cream', 'Pourable fresh cream skimmed from the day''s milk.',
 'Silky cream for desserts, curries and coffee. Skimmed fresh and bottled the same morning.',
 85, '200 ml', 30, true, false, '/__l5e/assets-v1/03627d9c-0e9f-400d-82e5-5d90aad51716/p-cream.jpg',
 '{}', '{"Milk fat":"25%","Pack":"Glass jar","Storage":"Keep refrigerated","Best within":"4 days"}'),
('10000000-0000-0000-0000-000000000004', 'Farmhouse Cheese', 'Semi-hard cheese aged on the farm, with a nutty, rounded taste.',
 'Made from our own milk and matured in our ageing room. Firm enough to slice and grate, and it melts beautifully.',
 320, '250 g', 20, true, true, '/__l5e/assets-v1/60fb72d9-0f8d-49ba-a290-8c9445f3e18e/p-cheese.jpg',
 array['/__l5e/assets-v1/2372de32-f781-4110-b915-960da9b1120b/p-cheeseboard.jpg'],
 '{"Style":"Semi-hard","Made from":"Cow milk","Storage":"Keep refrigerated, wrapped","Best within":"30 days"}'),
('10000000-0000-0000-0000-000000000004', 'Blue-Veined Cheese', 'Bold, creamy blue cheese made in very small batches.',
 'A creamy, crumbly blue with a sharp finish. Made in very small batches, so it is not always in stock.',
 380, '150 g', 0, false, false, '/__l5e/assets-v1/bbe82a5c-3276-4e73-a7a6-78a571ca4d3f/p-bluecheese.jpg',
 array['/__l5e/assets-v1/2372de32-f781-4110-b915-960da9b1120b/p-cheeseboard.jpg'],
 '{"Style":"Blue-veined","Made from":"Cow milk","Storage":"Keep refrigerated, wrapped","Best within":"20 days"}'),
('10000000-0000-0000-0000-000000000005', 'Badam Milk', 'Chilled milk blended with almonds and a touch of saffron.',
 'Whole milk simmered with ground almonds, cardamom and saffron, then chilled. Shake well and serve cold.',
 45, '200 ml', 80, true, true, '/__l5e/assets-v1/ca3ae289-eaae-48f9-8073-2cd3d5dc74f7/p-badam.jpg',
 '{}', '{"Made from":"Whole cow milk, almonds","Storage":"Keep refrigerated","Best within":"3 days"}'),
('10000000-0000-0000-0000-000000000005', 'Fruit Milkshake', 'Thick milkshake made with our milk and seasonal fruit.',
 'Blended to order with whole milk and seasonal fruit. Flavours change with the season.',
 70, '300 ml', 50, true, false, '/__l5e/assets-v1/787762b9-ea9f-4c68-b909-2cce97ee1d99/p-shake.jpg',
 '{}', '{"Made from":"Whole cow milk, seasonal fruit","Storage":"Keep refrigerated","Best within":"1 day"}'),
('10000000-0000-0000-0000-000000000005', 'Strawberry Ice Cream', 'Slow-churned ice cream made with fresh cream and real strawberries.',
 'Churned slowly from our own cream and milk with real strawberries for a dense, creamy scoop.',
 190, '500 ml tub', 25, true, false, '/__l5e/assets-v1/0e492db9-65da-4478-a546-f230bf283920/p-icecream.jpg',
 '{}', '{"Made from":"Fresh cream, milk, strawberries","Storage":"Keep frozen at -18°C","Best within":"60 days"}');
