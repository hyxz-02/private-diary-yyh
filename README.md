# Private Diary-yyh

This is a static, mobile-first private photo wall. It uses every image and video in the project folder, with generated poster images under `assets/video-posters/` so videos load as elegant cards before playback.

## Preview locally

From this folder, run:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173` on the same computer. The configured password is intentionally not recorded in this document.

## Before publishing

1. Update `ACCESS_PASSWORD` at the top of `app.js` to the chosen password.
2. Deploy the folder as a static website.
3. For real privacy, turn on the hosting provider's server-side/password protection too. A password implemented only in browser JavaScript is a convenience gate, not a robust security boundary for private media.
