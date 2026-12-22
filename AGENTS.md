# ammerse-sluis-website

Website about the street Sluis in Groot-Ammers. Plain HTML, no build step, text in Dutch.

- Pages: Home, Nieuws, Uitlenen, Geschiedenis; the menu is repeated in each HTML file, shared styling in `docs/style.css`. News items are short summaries in our own words with a link to the source; `docs/preview.js` shows that source page in a hover window (framed without scripts, so no cookie pop-up). Do not copy photos from news sites.
- History pictures are small; `docs/zoom.js` opens them (and the Uitlenen photos) large on click and closes on the next click.
- Coat of arms: `docs/img/wapen.svg` is design B (black star of Groot-Ammers) from `design/wapen/v0.1.1/`; new designs get a new version folder.
- Design: gold and black from the arms of Groot-Ammers, blue for the top bar (current page = white tab, option A in `design/kop/v0.1.1/`) and links; no yellow bar on the inner pages; colours and fonts at the top of `docs/style.css`, fonts self-hosted in `docs/fonts/` (Zilla Slab, Source Sans 3, both OFL). Page titles stay small, news and lending stay compact. Earlier designs are git tags `design-v*`.
- Run `python3 version.py` before committing: it copies the three newest news items to the homepage and stamps css/js links with a hash so browsers pick up changes.
- Links between pages have no `.html` (`href="uitlenen"`); GitHub Pages finds the file. For local viewing with working links use a server that adds `.html`.
- The site is `docs/`; GitHub Pages publishes it from `main` on every push, at https://ammersesluis.nl/ (`docs/CNAME`; DNS at TransIP: four GitHub A records and a `www` CNAME to maxqanalytics.github.io).
- This repo is public: never commit names, addresses, contact details or other personal data of residents. Exception: the Uitlenen page shows the street address of an item when the lender has asked for that; still no names or contact details.
- Tags: news items and Uitlenen items carry `data-tags` (comma separated) plus visible tag labels; `docs/filter.js` builds the filter buttons from `data-tags`, and a period dropdown on pages whose items have a `<time datetime>`.
- Images: openly licensed only, no Google Maps or Street View images. Exceptions, chosen by the owner: the product photos of the fire basket (Esschert Design) and the Voldt charger on Uitlenen, which are not openly licensed. The pages themselves show no picture or text sources; list every source (maker, licence, link) in the section of that page on `docs/bronnen.html`, which the footer of each page links to (`bronnen#home`, ...). The CC licences require this credit. News is not listed there: each news item already links to its article.
- Copy: the street is called "Sluis", never "de Sluis"; lowercase "de sluis" is only for the actual lock in the history texts.
