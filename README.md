# National Pour Club

**Live site: https://ericenergy.github.io/National-player-club/**

National Pour Club turns bartenders into collectible trading cards: photo on
the front, their two signature pours as attacks, and the club emblem on every
back. A bartender who works two bars gets a different card at each one, so the
chase follows the person. The club sells packs to bars; how each bar promotes
them is up to the bar.

This repository is the club's static website. No database, no build step, no
external dependencies — plain HTML, CSS, and JavaScript, deployed with GitHub
Pages via GitHub Actions (`.github/workflows/pages.yml`).

## Pages

| Page | Path | Purpose |
| --- | --- | --- |
| Home | `index.html` | Landing page: what the club is and how it works |
| Participating Bars | `bars.html` | Bars currently selling packs, logos orbiting the club emblem |
| Photo Release | `release.html` | Bartender photo & likeness release with signature pad |
| Create Your Cards | `builder.html` | Roster-based card builder with live front/back preview |

The top-left **NATIONAL POUR CLUB** brand links home from every page.

## How it works

### Photo release (`release.html`)

One form per bartender, per bar. The bartender fills in the release form
(full name, bar, role, contact), reads the plain-language contract, approves
it with a typed printed name and checkbox, and can optionally draw a
signature. One button — **Download & email my signed copy** — downloads a
signed-copy PDF (info, full contract, approval timestamp, contract version,
drawn signature if added) and opens an email to the club. The bartender
attaches the downloaded PDF before sending; browsers cannot attach files to
email automatically.

Compensation is not the club's concern: any arrangement between a bartender
and their bar (free packs, a cut, anything else) is a separate agreement
between them.

### Card builder (`builder.html`)

The bar builds its whole staff roster in one place — name, bar, role,
Est. year, card number, rarity, two signature drinks, and a photo per
bartender — with a live front/back card preview. Downloading produces one
roster JSON file with every card and photo (base64) inside it; loading that
file back rebuilds the roster exactly, which is how reorders work. The order
is emailed to the club with the roster file attached. Nothing is uploaded to
a server and no account is needed.

### Order limits

- **1–14 bartenders per order** (printer maximum designs per run; larger
  staffs split into a second roster/order).
- **Minimum print run of 25 cards per bartender.**

These limits live in `js/config.js` (`maxBartendersPerOrder`,
`minCardsPerBartender`) and are enforced in the builder.

### Participating bars (`bars.html`)

Bar logos orbit the club emblem. Adding a bar is one entry in the
`PARTICIPATING_BARS` array in `js/bars.js` (name, city, logo path under
`assets/`, optional link) plus uploading the logo image. Logos are presented
square with rounded corners, matching how bar logos usually arrive.

## Project structure

```
index.html          Landing page
bars.html           Participating Bars
release.html        Photo & likeness release
builder.html        Card roster builder
css/styles.css      All site styles
js/config.js        Club email, contract version, order limits
js/main.js          Shared helpers (email compose, downloads, nav)
js/bars.js          Participating bars data + orbit rendering
js/release.js       Release form, signature pad, PDF + email flow
js/pdf.js           Hand-rolled PDF writer for the signed release copy
js/builder.js       Roster builder, card preview, roster JSON in/out
assets/             Site images (logo, bar logos)
uploads/            Staff photos for cards (see uploads/README.txt)
robots.txt          Search crawler rules
sitemap.xml         Page list for search engines
```

## Configuration

`js/config.js` holds the values most likely to change:

- `clubEmail` — where releases and orders are emailed
  (currently `nationalpourclub@gmail.com`).
- `contractVersion` — stamped into every signed release PDF; bump it whenever
  the contract wording changes.
- `maxBartendersPerOrder` / `minCardsPerBartender` — print order limits.

## SEO / indexing

Each page carries a unique title and meta description, canonical URL, robots
directive, Open Graph and Twitter card tags, and a single `<h1>`. `robots.txt`
and `sitemap.xml` are in place. Canonical/OG/sitemap URLs currently use the
GitHub Pages base (`https://ericenergy.github.io/National-player-club/`);
when a custom domain is bought, swap that base everywhere (each page head has
a comment marking it) and submit the sitemap in Google Search Console.

## Still being finalized

The ordering process is not locked yet. Open items, to revisit before taking
real orders:

- **Minimum order on the club's side** — the 25-cards-per-bartender print
  minimum is set, but the minimum total order a bar must place still needs
  deciding.
- **Printer choice** — comparing printers for trading-card stock, rounded
  corners, and multi-design runs (including whether overseas/China printing
  makes sense on cost, quality, and turnaround).
- **Pack assembly** — what it costs to have cards collated/sealed into packs
  versus doing it in-house, and who handles randomization and rare/chase
  insertion.
- **Custom domain** — purchase, DNS, and the SEO base-URL swap above.

## Notes

- Binary images (logos, staff photos) are uploaded to the repo directly;
  everything else is plain text and deploys on push to `main`.
- The release contract is a plain-language model contract; get a Tennessee
  attorney's review before scaling beyond the first bar.
