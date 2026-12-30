# Forward Futures of Fresno

One-page static website for **Forward Futures of Fresno**, intended for <https://forward-futures.org>.

Plain HTML, CSS and a little vanilla JavaScript. No build step, no frameworks.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page: hero, mission, who we are / who we invite, strategic focus, when / where / how, the FORWARD Method, and the Join section. |
| `styles.css` | All styling (mobile-first, responsive, focus styles, reduced-motion support). |
| `main.js` | Mobile menu and the "Share your interest" button link. |
| `config.js` | **The only place to set the Google Form link (`FORM_URL`).** |
| `favicon.svg` | Site icon. |
| `assets/og-image.png` | 1200×630 social preview image. |
| `assets/video/` | Self-hosted vision video (1080p and 720p MP4), poster images and English captions. |
| `.replit` | Replit run command and static deployment settings. |

## Adding the Google Form

Open `config.js` and replace the placeholder with the Google Form link
(in Google Forms: **Send → link**; a `forms.gle` short link also works):

```js
window.FF_CONFIG = {
  FORM_URL: "https://docs.google.com/forms/d/e/XXXX/viewform"
};
```

The "Share your interest" button in the Join section then opens that link in a new tab
(`target="_blank" rel="noopener"`). While `FORM_URL` still contains the placeholder
text `FORM_URL` (or is not an `https://` link), the button opens an email to
ndegiorgio94@gmail.com instead, so it never looks broken. The hero button
"Join the founding conversation" scrolls to the Join section.

## Run locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Host on Replit

1. Import this repository into a new Replit project (or upload the files).
2. Press **Run** to preview; `.replit` serves the folder on port 8080.
3. **Deploy** with a Static Deployment (`.replit` sets `deploymentTarget = "static"`, `publicDir = "."`).
4. In the deployment's settings, add the custom domain `forward-futures.org` (and `www.forward-futures.org` if wanted). Replit shows the DNS records to add.
5. In Amazon Route 53, open the hosted zone for `forward-futures.org` and create the records Replit lists (typically an `A` record for the apex and a `TXT` verification record; follow exactly what Replit shows). DNS can take a while to propagate, after which Replit issues HTTPS automatically.
