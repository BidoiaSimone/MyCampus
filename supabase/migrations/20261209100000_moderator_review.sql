-- MyCampus: la schermata "To review" dei moderatori
-- Approvare un evento = pubblicarlo (policy "I moderatori modificano gli eventi", già c'è).
-- Approvare un luogo = verificarlo di persona con verify_place (già c'è, con i quattro occhi).
-- Rifiutare = cancellare: per i luoghi non verificati i moderatori potevano già farlo,
-- per gli eventi solo gli admin. Ora anche i moderatori, ma solo le proposte non pubblicate:
-- un evento già pubblico lo toglie ancora solo un admin.

drop policy "Gli admin cancellano gli eventi" on public.events;
create policy "Gli admin cancellano gli eventi, i moderatori le proposte" on public.events
  for delete to authenticated
  using ((select private.is_admin()) or ((select private.is_moderator()) and not is_published));

-- Nella revisione il moderatore vede chi ha proposto un evento o inserito un luogo.
-- I profili restano di sola lettura: si modifica solo il proprio, il ruolo solo con set_user_role.
create policy "I moderatori leggono i profili" on public.profiles
  for select to authenticated
  using ((select private.is_moderator()));
