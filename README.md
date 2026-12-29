# EPTECH website versions

Preview site for the EPTECH (ep-techsolutions.com) website redesign, hosted on GitHub Pages.

**Live:** https://anuragic2026.github.io/eptech-website/

## How versions work

- Every version lives in its own folder: `v1/`, `v2/`, `v3/` and so on.
- A saved version is never edited again. Changes go into a new folder.
- V1, V2 and V3 are frozen until the end of the project. V4 has been frozen since 24 Dec 2026. All new work goes into V5.
- The root `index.html` lists every version, newest first, with a preview image from `previews/`.

| Version | Date | What it is | Link |
|---|---|---|---|
| V5 | 29 Dec 2026 | EPTECH colours site-wide, IDNO Market Entry and Advisory Services pages, drawn illustrations | `/v5/` |
| V4 | 14 Dec 2026 | V3 with the new top menu | `/v4/` |
| V3 | 29 Nov 2026 | Full five-page site | `/v3/` |
| V2 | 28 Oct 2026 | Homepage with reworked sections | `/v2/` |
| V1 | 28 Oct 2026 | First homepage concept | `/v1/` |

### Adding a new version

1. Copy the latest folder, for example `v3/` to `v4/`, and make the changes in `v4/`.
2. Change the badge text at the bottom of each page in the new folder (for example `V3 · All versions` to `V4 · All versions`).
3. Add a card for it at the top of `index.html`, move the "Latest" tag to it, update the "Open the latest" button and add a preview image to `previews/`.
4. Add a row to the table above.

## Notes

- Plain HTML, CSS and JavaScript. No build step.
- All links inside a version are relative, so each version works from its own folder.
- Links to pages that are not part of the redesign go to the live site, ep-techsolutions.com.
- Every page has `noindex, nofollow`, so this preview copy stays out of search results.
- V3's contact form is not connected yet. Submitting it shows a placeholder message.

## Run it locally

From this folder:

```bash
python3 -m http.server 5678
```

Then open http://localhost:5678.
