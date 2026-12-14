# RealmOX Public Website

This repository contains the static RealmOX public website and is intended to be published with GitHub Pages. It contains:

- About / app information
- Data-driven, searchable Exercise Library (`exercises.html` and `exercises.json`)
- Privacy Policy
- Terms & Conditions
- RealmOX Referral Programme Rules (message-only status until cash rewards are formally enabled)
- Help & Support information
- Public account deletion page
- Restricted tournament and task admin (`admin.html`)

## GitHub Pages

The website is maintained in the separate `RealmOX-Website` repository. Publish the repository root from the `main` branch in the repository's Pages settings. Keep the exercise illustrations in `assets/exercises/`; the library loads them by exercise ID.

After GitHub gives you the Pages URL, configure the Cloud Run backend CORS allow-list with that exact origin, for example:

`CORS_ALLOWED_ORIGINS=https://YOUR_GITHUB_USERNAME.github.io`

If the site is hosted under a project path, the browser Origin is still normally the host origin (for example `https://YOUR_GITHUB_USERNAME.github.io`), not the path.

The public deletion page calls the existing RealmOX `/login` and `/delete-account` endpoints. Therefore the website origin must be allowed by the backend CORS configuration.

## Before publishing

1. Confirm the public website URL.
2. Configure `CORS_ALLOWED_ORIGINS` on Cloud Run to include that origin.
3. Test the Delete Account page with a test RealmOX account.
4. Verify account deletion removes the intended Firebase/Firestore/application data.
5. Add the final public Privacy Policy URL to Google Play Console.
6. Add the public Delete Account URL to the Google Play Console Data deletion section.
7. Complete the Play Console Data safety form so it exactly matches the final app and policy disclosures.
8. Confirm the developer/operator name used on the Play listing is represented accurately in the legal pages.
9. Deploy the backend version that includes `/admin/*` before publishing the admin page. Add the website host to Firebase Authentication authorized domains and the exact website origin to production `CORS_ALLOWED_ORIGINS`. Admin access is restricted to `deviluse123@gmail.com` by the backend.
