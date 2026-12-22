# ammerse-sluis-website

Website about the street Sluis in Groot-Ammers. Plain HTML, no build step, text in Dutch.

- Pages: Home, Nieuws, Uitlenen, Geschiedenis; the menu is repeated in each HTML file, shared styling in `docs/style.css`. News items are short summaries in our own words with a link to the source; `docs/preview.js` shows that source page in a hover window (framed without scripts, so no cookie pop-up). Do not copy photos from news sites.
- Coat of arms: `docs/img/wapen.svg` is design B (black star of Groot-Ammers) from `design/wapen/v0.1.1/`; new designs get a new version folder.
- Run `python3 version.py` before committing: it stamps css/js links with a hash so browsers pick up changes.
- The site is `docs/`; GitHub Pages publishes it from `main` on every push.
- This repo is public: never commit names, addresses, contact details or other personal data of residents. The Uitlenen page shows items without address or contact details.
- Tags: news items and Uitlenen items carry `data-tags` (comma separated) plus visible tag labels; `docs/filter.js` builds the filter buttons from `data-tags`, and a period dropdown on pages whose items have a `<time datetime>`.
- Images: openly licensed only, with maker and licence credited in the page footer. No Google Maps or Street View images.
