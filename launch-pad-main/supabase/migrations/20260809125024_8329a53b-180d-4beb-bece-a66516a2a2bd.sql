grant select, insert, update, delete on public.tryon_profiles to authenticated;
grant all on public.tryon_profiles to service_role;

grant select, insert, delete on public.tryon_results to authenticated;
grant select, insert on public.tryon_results to anon;
grant all on public.tryon_results to service_role;
