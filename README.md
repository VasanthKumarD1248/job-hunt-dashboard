# Job search dashboard

A small, private dashboard for tracking job applications and the pool of jobs behind them: found, related, worth applying, picked for the day, saved for later.

- `index.html` is a static page served by GitHub Pages. It contains **no data**.
- Data lives in Supabase. The tables have row-level security turned on and no public policies, so the public anon key can't read them.
- The page reads through the `jobs-dashboard` edge function, which needs a private access key. Only a SHA-256 hash of that key is stored in the database.
- A local automation pushes updates with a separate write key.

## Try it

Open the page with `?demo` to see it with made-up jobs. The demo needs no key and never calls the data service.

## Use it

Open the page, enter the access key once, and the browser remembers it. **Lock** forgets it.
