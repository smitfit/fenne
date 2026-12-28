create table profiles (id uuid primary key references auth.users on delete cascade, username text not null, xp int not null default 0, coins int not null default 0);
create table exercises (id int generated always as identity primary key, name text unique not null, category text not null, description text not null, stars int not null check (stars between 1 and 10), minutes int not null, xp int not null, coins int not null);
create table completions (id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade, exercise_id int not null references exercises, done_on date not null default current_date, unique (user_id, exercise_id, done_on));
create table claims (user_id uuid references auth.users on delete cascade, kind text, period date, primary key (user_id, kind, period));

-- De app mag alleen lezen; XP en coins wijzigen uitsluitend via de functies hieronder.
alter table profiles enable row level security;
alter table exercises enable row level security;
alter table completions enable row level security;
alter table claims enable row level security;
create policy own_profile on profiles for select using (id = auth.uid());
create policy read_ex on exercises for select to authenticated using (true);
create policy own_done on completions for select using (user_id = auth.uid());

create function new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, username) values (new.id, coalesce(nullif(new.raw_user_meta_data->>'username', ''), 'Speler'));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

create function my_profile() returns table (username text, xp int, coins int, total bigint) language sql security definer set search_path = public as $$
  select username, xp, coins, (select count(*) from completions where user_id = auth.uid()) from profiles where id = auth.uid() $$;

create function complete_exercise(p_exercise int) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into completions (user_id, exercise_id) values (auth.uid(), p_exercise) on conflict do nothing;
  if not found then raise exception 'Deze oefening heb je vandaag al afgerond.'; end if;
  update profiles p set xp = p.xp + e.xp, coins = p.coins + e.coins from exercises e where e.id = p_exercise and p.id = auth.uid();
end $$;

create function my_challenges() returns table (kind text, title text, progress bigint, target int, xp int, coins int, claimed boolean) language sql security definer set search_path = public as $$
  select v.kind, v.title,
    (select count(*) from completions c where c.user_id = auth.uid() and c.done_on >= v.since),
    v.target, v.xp, v.coins,
    exists (select 1 from claims k where k.user_id = auth.uid() and k.kind = v.kind and k.period = v.since)
  from (values ('dag', 'Voltooi 3 oefeningen vandaag', current_date, 3, 50, 20),
               ('week', 'Voltooi 15 oefeningen deze week', date_trunc('week', current_date)::date, 15, 300, 120))
    as v(kind, title, since, target, xp, coins) $$;

create function claim_challenge(p_kind text) returns void language plpgsql security definer set search_path = public as $$
declare ch record; since date;
begin
  select * into ch from my_challenges() m where m.kind = p_kind;
  if ch is null or ch.progress < ch.target then raise exception 'Uitdaging nog niet voltooid.'; end if;
  since := case p_kind when 'dag' then current_date else date_trunc('week', current_date)::date end;
  insert into claims values (auth.uid(), p_kind, since);
  update profiles set xp = profiles.xp + ch.xp, coins = profiles.coins + ch.coins where id = auth.uid();
end $$;

create function leaderboard() returns table (pos bigint, username text, xp int, me boolean) language sql security definer set search_path = public as $$
  select r.pos, r.username, r.xp, r.id = auth.uid()
  from (select id, profiles.username, profiles.xp, rank() over (order by profiles.xp desc) as pos from profiles) r
  where r.pos <= 100 or r.id = auth.uid() order by r.pos $$;

revoke execute on function my_profile(), complete_exercise(int), my_challenges(), claim_challenge(text), leaderboard() from public, anon;
grant execute on function my_profile(), complete_exercise(int), my_challenges(), claim_challenge(text), leaderboard() to authenticated;

insert into exercises (name, category, description, stars, minutes, xp, coins)
select n, cat, d, s, m, s * 10 + m, s * 3 from (values
('Voetzool rollen','Balcontrole','Rol de bal met je zool van links naar rechts. 3 x 45 seconden.',1,5),
('Hooghouden wisselvoet','Balcontrole','Houd de bal hoog en wissel bij elke tik van voet.',4,10),
('Aanname uit de lucht','Balcontrole','Gooi de bal omhoog en leg hem in één aanraking stil.',3,8),
('Slalom binnenkant-buitenkant','Dribbelen','Zet 6 pionnen op 1 meter en slalom met één voet.',3,10),
('Schaarbeweging','Dribbelen','Maak een schaar voor de pion en versnel erlangs.',5,10),
('Muurpass','Passen','Pass tegen een muur van 5 meter, 50 keer per voet.',2,10),
('Lange bal op doelvak','Passen','Speel vanaf 25 meter in een vak van 3 bij 3 meter.',7,15),
('Plaatsen in de hoeken','Schieten','Schiet 20 ballen vanaf 16 meter in de onderhoeken.',5,15),
('Volley na opgooi','Schieten','Gooi op en raak de bal vol voor hij stuitert.',7,10),
('Sprints 10-20-30','Snelheid','Sprint elke afstand 4 keer en wandel terug.',4,12),
('Intervalloop','Conditie','10 keer 1 minuut snel en 1 minuut rustig.',5,20),
('Squats en lunges','Kracht','3 rondes van 15 squats en 10 lunges per been.',3,12),
('Cruyff-draai','Techniek','Schijnpass, haal de bal achter je standbeen en draai weg.',4,8),
('Vallen en vangen','Keepers','Vanuit hurkzit opzij duiken en de bal klemmen, 10 per kant.',5,12),
('Zijwaarts dekken','Verdediging','Schuif laag mee met een aanvaller zonder je voeten te kruisen.',4,10),
('Scannen voor de aanname','Middenveld','Kijk over je schouder en noem een kleur voor je aanneemt.',6,12),
('Draaien en afronden','Aanval','Sta met je rug naar het doel, draai weg en schiet binnen 2 seconden.',6,12)
) as t(n, cat, d, s, m);
