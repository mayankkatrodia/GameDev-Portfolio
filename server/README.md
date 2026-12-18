# Quote form: direct sending

`quote.gs` runs in Google Apps Script. It checks the captcha, emails a 6-digit code to the visitor, then emails the request to you and a copy to them, all from your Gmail. Until it is switched on, the form opens the visitor's email app.

## 1. Captcha (Cloudflare, free)

1. Sign in at https://dash.cloudflare.com and open **Turnstile**, then **Add widget**.
2. Hostnames: `mayankkatrodia.github.io` and `localhost`. Mode: **Managed**.
3. Keep the page open. You need the **site key** (public) and the **secret key** (private).

## 2. Sending script (your Google account)

1. Open https://script.google.com, choose **New project**, and replace the code with all of `quote.gs`.
2. **Project Settings**, **Script Properties**: add `TURNSTILE_SECRET` with the secret key. Never put it in this project or in a chat.
3. Back in the editor, choose the `setup` function and press **Run**. Google asks for permission to send email as you and to contact Cloudflare. A test email should arrive.
4. **Deploy**, **New deployment**, type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the web app URL.

## 3. Switch it on

In `solutions/quote.html`, fill in both values on the form. Both are safe to publish:

    data-endpoint="https://script.google.com/macros/s/.../exec" data-sitekey="0x..."

Send yourself a test request before publishing.

## Good to know

- Free Gmail sends 100 emails a day. One request uses three, so about 30 requests.
- After changing `quote.gs`, use **Deploy**, **Manage deployments**, **Edit**, **New version**. The URL stays the same.
- To switch it off, empty `data-endpoint`.
- Tests: `node --test server/quote.test.cjs`
