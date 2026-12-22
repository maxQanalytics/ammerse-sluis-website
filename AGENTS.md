# ammerse-sluis-website

Website about the street Sluis in Groot-Ammers. Plain HTML, no build step, text in Dutch.

- Pages: Home, Nieuws, Uitlenen, Geschiedenis; the menu is repeated in each HTML file, shared styling in `docs/style.css`. News items are short summaries in our own words with a link to the source; `docs/preview.js` shows that source page in a hover window (framed without scripts, so no cookie pop-up). Do not copy photos from news sites.
- History pictures are small; `docs/zoom.js` opens them large on click and closes on the next click.
- Coat of arms: `docs/img/wapen.svg` is design B (black star of Groot-Ammers) from `design/wapen/v0.1.1/`; new designs get a new version folder.
- Design: gold and black from the arms of Groot-Ammers, blue for the top bar (current page = white tab, option A in `design/kop/v0.1.1/`) and links; no yellow bar on the inner pages; colours and fonts at the top of `docs/style.css`, fonts self-hosted in `docs/fonts/` (Zilla Slab, Source Sans 3, both OFL). Page titles stay small, news and lending stay compact. Earlier designs are git tags `design-v*`.
- Run `python3 version.py` before committing: it copies the three newest news items to the homepage and stamps css/js links with a hash so browsers pick up changes.
- The site is `docs/`; GitHub Pages publishes it from `main` on every push.
- This repo is public: never commit names, addresses, contact details or other personal data of residents. Exception: the Uitlenen page shows the street address of an item when the lender has asked for that; still no names or contact details.
- Tags: news items and Uitlenen items carry `data-tags` (comma separated) plus visible tag labels; `docs/filter.js` builds the filter buttons from `data-tags`, and a period dropdown on pages whose items have a `<time datetime>`.
- Images: openly licensed only, with maker and licence credited in the caption of the picture itself (class `credit`); text sources go under the text they belong to, not in the footer. Exception: the Uitlenen page shows no references; makers and licences of those photos must be listed on `docs/bronnen.html`, linked from the footer (the CC licences require it). No Google Maps or Street View images.
- Copy: the street is called "Sluis", never "de Sluis"; lowercase "de sluis" is only for the actual lock in the history texts.
