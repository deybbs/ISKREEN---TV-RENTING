# Run ISKREEN on GitHub Pages with Supabase

GitHub Pages only hosts files, so the accounts, TVs and bookings are stored in a free
**Supabase** database instead. Every visitor (any phone or computer) shares the same data.

## 1. Create the Supabase project (free)

1. Go to <https://supabase.com> → **Start your project** → sign in (GitHub account is easiest).
2. **New project**
   - Name: `iskreen`
   - Database password: click **Generate** (you won't need it for ISKREEN, but save it)
   - Region: **Southeast Asia (Singapore)**
3. Wait about 2 minutes until the project is ready.

## 2. Create the ISKREEN database

1. Left menu → **SQL Editor** → **New query**.
2. Open `supabase/iskreen.sql` from this project, copy **everything**, paste it in, click **Run**.
3. It should say **Success. No rows returned**.
   (Running it again later is safe — it keeps your data.)

## 3. Connect the website

1. Left menu → **Project Settings** → **API** (or the **Connect** button at the top).
2. Copy the **Project URL** (`https://xxxx.supabase.co`) and the **anon / public** key.
3. Put them at the top of `script.js`:

   ```js
   const SUPABASE_URL = "https://xxxx.supabase.co";
   const SUPABASE_ANON_KEY = "eyJhbGciOi...";
   ```

   The anon key is designed to be public. It can only call the ISKREEN function, which
   checks the login and every rule; the tables themselves are private.
4. Commit and push. GitHub Pages redeploys in about a minute.

## 4. First login

- Admin: `admin` / `admin123` — you'll be asked to choose a new password (8+ characters).
- Sample users: `juan`, `maria`, `carlos` / `1234`. Remove them in **Users** when you go live.

## Notes

- Free Supabase projects **pause after 7 days without visits**. Open the Supabase dashboard
  and click **Restore** if that happens (data is kept).
- Back up: Supabase → **Database** → **Backups**, or SQL Editor → run
  `select * from iskreen.rentals;` and download the results.
- To see the data: **Table Editor** → change the schema dropdown from `public` to `iskreen`.
- The laptop version (`start-iskreen.bat` + MySQL) still works when the two keys are empty,
  but it has its own separate data.
