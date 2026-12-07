-- Apply only in the approved target environment. Invoker rights preserve existing RLS.
create or replace function public.save_product_gallery(target_product bigint, image_urls text[], replace_gallery boolean)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  first_order integer;
begin
  if not exists (select 1 from public.admin_users where user_id = auth.uid()) then
    raise exception 'Administrator required' using errcode = '42501';
  end if;
  if image_urls is null or replace_gallery is null or exists (
    select 1 from unnest(image_urls) u where u is null or u !~ '^https://images\.savermarketshop\.com/uploads/[0-9a-f]{64}\.(jpg|png|webp)$'
  ) then raise exception 'Invalid gallery'; end if;
  perform 1 from public.products where id = target_product for update;
  if not found then raise exception 'Unknown product'; end if;
  if replace_gallery then
    delete from public.product_images where product_id = target_product;
  end if;
  select coalesce(max(sort_order),0) into first_order from public.product_images where product_id = target_product;
  insert into public.product_images(product_id, image_url, storage_path, sort_order)
    select target_product, u, substring(u from length('https://images.savermarketshop.com/')+1), first_order + n
    from unnest(image_urls) with ordinality as files(u,n);
end;
$$;
revoke all on function public.save_product_gallery(bigint,text[],boolean) from public, anon;
grant execute on function public.save_product_gallery(bigint,text[],boolean) to authenticated;
