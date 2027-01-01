# Put the trips behind an email sign-in (Cloudflare)

Not yet tried on a real Cloudflare account. Menu names may differ a little.

## Before you start
- On your phone, open each trip you care about and download the trip log
  (Info → Your trip log). Saved marks and notes don't move to a new address.

## 1. Create the site
1. Make a free account at https://dash.cloudflare.com.
2. Go to **Workers & Pages → Create → Pages → Connect to Git**. (If the screen
   only offers Workers, look for the "Pages" link.)
3. Let Cloudflare access GitHub and pick `travel-field-guide`.
4. Use these settings, then **Save and Deploy**:
   - Production branch: `main`
   - Framework preset: None
   - Build command: `sh scripts/build_site.sh`
   - Build output directory: `dist`

Until step 2 is finished, the new address is open to anyone who has it.

## 2. Add the sign-in
1. In the new project: **Settings → General → Enable access policy**. This only
   covers preview addresses so far.
2. Open that policy (it takes you to **Zero Trust → Access → Applications**),
   edit the application, and under its public hostname **delete the `*` in the
   subdomain field**. Save. Rename the application if it complains.
3. Go back to the Pages project and **enable the access policy again**. You
   should now have two applications: the live site and the previews.
4. In both, set the **Allow** policy to **Include → Emails** and list each
   person's address.
5. Under login methods, make sure **One-time PIN** is on.
6. Set **Session duration** to the longest option (1 month).

Cloudflare's notes: https://developers.cloudflare.com/pages/platform/known-issues/

## 3. Check it
- In a private window, open `https://<project>.pages.dev`. You should get an
  email prompt, not the trips. Try one trip address too.
- An address not on your list should get no code.
- On your phone: sign in, wait for "All trips are saved", install, then turn on
  airplane mode and open a trip.

## 4. Close the public copies (only after step 3 works)
- `travel-field-guide`: **Settings → General → Change visibility → Private**.
  On a free GitHub plan this also turns off its GitHub Pages site.
- `Europe-2026`: same, or **Settings → Pages → Unpublish** first.
- Remove the old installed app and install from the new address.

## Good to know
- Everyone on the list sees every trip. Limiting a trip to certain people needs
  your own domain name, with one Access application per trip folder.
- Removing someone doesn't erase copies already saved on their phone.
- The free plan covers up to 50 people.
- Publishing works as before: a push to `main` updates the site.
