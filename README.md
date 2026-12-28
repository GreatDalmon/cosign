# Cosign
## Run locally
    pip install -r requirements.txt
    export DEBUG=1 PAYSTACK_SECRET_KEY=sk_test_xxx
    python manage.py migrate && python manage.py createsuperuser && python manage.py runserver
## Deploy on Vercel
1. Create a hosted Postgres database (Neon or Supabase; use the pooled connection string).
2. Push this folder to GitHub and import it in Vercel.
3. Set env vars: SECRET_KEY (long random), DATABASE_URL, PAYSTACK_SECRET_KEY, ALLOWED_HOSTS (only if using your own domain, plus your .vercel.app host).
   For password reset: EMAIL_HOST, EMAIL_HOST_USER, EMAIL_HOST_PASSWORD.
4. From your computer, with DATABASE_URL set and DEBUG=1: `python manage.py migrate` and `createsuperuser`.
5. In Paystack, set the webhook URL to https://YOUR-SITE/paystack/webhook/
Approve designers in /admin/ under Profiles.
