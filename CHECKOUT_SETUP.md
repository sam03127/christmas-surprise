# GREY FX secure checkout

The checkout code is deployed to the separate `christmas-surprise-staging` Render service. The production Render service and GitHub Pages site remain unchanged. The staging service does not accept payments until its provider, database, sender, and storefront settings are configured. Keep `REQUIRE_PAID_ACCESS=false` until every protected project is built and the payment flow has passed test-mode checks.

## Render environment

Set these in the Render service dashboard. Never put secrets in source control or share them in chat.

| Variable | Value |
| --- | --- |
| `MONGO_URL` | Existing MongoDB connection string |
| `RAZORPAY_KEY_ID` | Razorpay test key ID first; replace with the live key ID only at launch |
| `RAZORPAY_KEY_SECRET` | Matching Razorpay API key secret |
| `RAZORPAY_WEBHOOK_SECRET` | A strong, unique webhook secret configured on the Razorpay webhook |
| `ACCESS_BASE_URL` | Staging: `https://christmas-surprise-staging.onrender.com`; production at cutover: `https://christmas-surprise.onrender.com` |
| `STOREFRONT_ORIGIN` | Exact origin serving the staging portfolio branch, e.g. `http://localhost:4173` (origin only; no path). Do not use the live Pages origin for staging. |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | Dedicated Gmail sender address |
| `SMTP_PASS` | That Gmail account's App Password |
| `MAIL_FROM` | The same Gmail address as `SMTP_USER` |
| `VITE_SUPABASE_URL` | Existing Supabase project URL used by Christmas 3 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Existing Supabase publishable/anon key used by Christmas 3 |
| `VITE_BASE_PATH` | `/projects/christmas-1/` |
| `VITE_PUBLIC_SITE_URL` | Staging: `https://christmas-surprise-staging.onrender.com/projects/christmas-3`; production at cutover: `https://christmas-surprise.onrender.com/projects/christmas-3` |
| `REQUIRE_PAID_ACCESS` | `false` while staging; switch to `true` only at cutover |

Use a dedicated Gmail account with 2-Step Verification and an App Password. Google describes App Passwords as less secure and recommends stronger integrations where possible; use this only for low-volume transactional delivery. Do not use the account's normal password.

The portfolio's `checkout-staging` branch points to the staging API, but it is not the live GitHub Pages site. Serve that branch on a separate staging origin for checkout tests, then set `STOREFRONT_ORIGIN` to that exact origin. Do not send customers to the staging storefront.

## Razorpay dashboard

1. Use Test Mode and create an API key pair. Keep the key secret only in Render.
2. Register `https://christmas-surprise-staging.onrender.com/checkout/webhooks/razorpay` for staging. Use `https://christmas-surprise.onrender.com/checkout/webhooks/razorpay` only for production at cutover.
3. Subscribe to the `payment.captured` event and set the webhook secret to the value stored as `RAZORPAY_WEBHOOK_SECRET`.
4. Enable UPI in the payment methods for the account. Checkout requests only UPI instruments; supported UPI apps are shown by Razorpay on mobile, and desktop users can scan its QR code.
5. Ensure automatic capture is enabled. The backend only delivers access after Razorpay reports a captured payment for the exact server-created ₹299 order.

## Staging checks

1. Keep the existing public project URLs, production Render service, GitHub Pages settings, and repository visibility unchanged. Serve the portfolio's `checkout-staging` branch from a separate staging origin.
2. Confirm `https://christmas-surprise-staging.onrender.com/health` is healthy and check that all three protected project folders contain a built `index.html`. The order endpoint deliberately rejects a project that is not staged.
3. Use Razorpay Test Mode and the staging webhook URL to make a test payment for each project using a test email. Confirm the captured-payment webhook is accepted and a private access email arrives.
4. Open each emailed link in a private browser window. Confirm the correct project loads, direct project URLs without the access cookie return `403`, and the access cookie is `Secure`, `HttpOnly`, and `SameSite=Lax`.
5. Test failed/cancelled payments and invalid webhook signatures. No access email or project access should be granted.
6. Only after all checks pass, make the source repositories private, disable their old Pages deployments, deploy/verify the protected replacements, and set `REQUIRE_PAID_ACCESS=true`. Do not switch to live Razorpay keys until the production webhook and email settings are ready.

Christmas 3 needs its existing Supabase URL and publishable key at build time. Keep its Supabase functions configured; these values are public client configuration, not service-role secrets. The API key/secret for Razorpay and the Gmail App Password must remain server-side.
