# PlayerMaker (versie 0.1, basis)

Werkt: registreren, inloggen, uitloggen, herstelmail, 17 oefeningen, XP, coins, levels, rangen, dag- en weekuitdaging, wereldwijde top 100.

Nog niet: 250 oefeningen, schema's, kalender, grafieken, badges, winkel, avatar, vrienden, evenementen, AI-trainer, meldingen, offline, light mode, Engels, account verwijderen, wachtwoord wijzigen in de app.

## Installeren
1. Maak een project op supabase.com en voer `supabase/schema.sql` uit in de SQL Editor.
2. Kopieer `.env.example` naar `.env` en vul de project-URL en anon key in (nooit de service_role key).
3. `npm install`, daarna `npx expo install --fix` en `npm start`.

## APK bouwen
1. `npm install -g eas-cli` en `eas login`
2. `eas init`
3. `eas env:create --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value <url>`
4. Hetzelfde voor `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
5. `eas build -p android --profile preview` geeft een downloadlink voor de APK.
