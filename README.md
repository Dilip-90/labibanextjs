# Labiba Fashion — Storefront

A trilingual fashion storefront built with the Next.js App Router. Catalogue
browsing, filtering, search, wishlist, cart, coupons and checkout all work
end to end; state lives in `localStorage`, so no backend is required to run or
demonstrate the site.

**This is a frontend demonstration.** No payment gateway is connected and no
payment credentials are collected anywhere.

## Stack

- **Next.js 16.5** (App Router, React 19, server components, Turbopack)
- **TypeScript 5.9**, strict
- **Tailwind CSS 3** with a token layer sampled from the brand logo
- **React Context + `useReducer`** for cart, wishlist and recently viewed
- **Motion** (`motion/react`) for reveals, drawers and transitions
- **Lucide React** for icons

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /en
npm run build
npm start
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
```

Node 20.9 or newer.

## Languages and currencies

The locale is part of the URL, so every page is prerendered once per language
and there is no flash of the wrong language or text direction on load.

| Locale | Path | Direction | Default currency |
| --- | --- | --- | --- |
| English | `/en` | ltr | SAR |
| العربية | `/ar` | **rtl** | SAR |
| বাংলা | `/bn` | ltr | BDT |

A bare path such as `/shop` redirects to `/en/shop`. The language and currency
switchers sit in the header on desktop and inside the slide-out menu on mobile.

Prices are stored once, in BDT, and converted at display time. The chosen
currency persists in `localStorage` and syncs across tabs. Rates live in
[src/i18n/currency.ts](src/i18n/currency.ts) — replace them with live rates if
the site ever needs real ones.

Right-to-left support is structural, not bolted on: layout uses logical
properties (`start-*`/`end-*`, `ps-*`/`pe-*`), directional icons carry
`.flip-rtl`, and Arabic and Bengali opt out of the uppercasing and letter
spacing applied to Latin labels — spacing breaks Arabic joining and Bengali
conjuncts.

Each language has its own font pair, and only the active locale's fonts are
loaded.

## Pages

| Page | Route |
| --- | --- |
| Home | `/[locale]` |
| Shop / all products | `/[locale]/shop` |
| Product details | `/[locale]/product/[slug]` |
| Category | `/[locale]/category/[slug]` |
| Sub-category | `/[locale]/category/[slug]/[subcategory]` |
| Wishlist | `/[locale]/wishlist` |
| Shopping cart | `/[locale]/cart` |
| Checkout | `/[locale]/checkout` |
| Order confirmation | `/[locale]/order-confirmation/[orderId]` |
| About us | `/[locale]/about` |
| Contact us | `/[locale]/contact` |
| Sign in / register | `/[locale]/login` |
| Forgot password | `/[locale]/forgot-password` |
| My account | `/[locale]/account` |
| My orders | `/[locale]/account/orders` |
| Profile and addresses | `/[locale]/account/profile` |
| Change password | `/[locale]/account/password` |
| FAQ | `/[locale]/faq` |
| Privacy policy | `/[locale]/privacy-policy` |
| Terms and conditions | `/[locale]/terms-conditions` |
| Return and exchange policy | `/[locale]/return-exchange-policy` |
| Shipping and delivery policy | `/[locale]/shipping-delivery-policy` |

167 pages are prerendered at build time. Shop and order confirmation render on
demand because they read query parameters and browser storage.

## Project layout

```
src/
  app/[locale]/          Routes. The root layout lives here — there is no app/layout.tsx.
  components/
    layout/              Header, mobile menu, search overlay, cart drawer, footer, switchers
    product/             Cards, grid, filters, sorting, gallery, detail, quick view, tabs
    home/                Hero, category showcase, product rails, promotional banner
    cart/ checkout/ contact/
    account/             Sign in, register, dashboard, orders, addresses, passwords
    legal/ faq/          Policy documents and the FAQ accordion
    ui/                  Buttons, fields, modal, primitives, reveals, logo
  context/               Cart, wishlist and recently-viewed store; demo account session
  data/                  Catalogue, categories, navigation, coupons, countries, policies, FAQ
  i18n/                  Locale config, currency, dictionaries, provider
  lib/services/          Product queries, order logic, storage access
  types/                 Domain model
```

## Catalogue

28 products across two categories (20 women's, 8 men's) and seven
sub-categories, defined in [src/data/products.ts](src/data/products.ts). Every
name, description, fabric, fit, care note, colour and category label exists in
all three languages. Shared phrase banks keep the colour, fabric, fit and care
translations in one place rather than repeated per product.

Nothing is random: stock levels come from a seeded hash and dates from a fixed
base date, so the prerendered output is identical on every build. Six variants
are deliberately out of stock to exercise the sold-out states.

No product data is hardcoded in any component or page — everything reads
through [src/lib/services/products.ts](src/lib/services/products.ts).

### Images

All imagery is local, under `public/images/`. Women's products map each
colourway to one of the seven supplied photographs. **The men's range has no
photography yet** and renders `placeholder-product.png`; drop real menswear
images into `public/images/` and point the `PHOTO` map at them to finish that
range.

## State and storage

Cart, wishlist and recently viewed persist in `localStorage` under versioned
keys. Every read goes through [src/lib/services/storage.ts](src/lib/services/storage.ts),
which returns a fallback when storage is unavailable, so server rendering is
safe. Stored cart lines are re-validated against the catalogue on load:
missing products and out-of-stock variants are dropped and quantities clamped.

Counters in the header stay hidden until hydration, and currency and the
signed-in session are read through `useSyncExternalStore`, so the first client
render always matches the server's output.

## Customer accounts

**The accounts area is a front-end demonstration, not authentication.** There is
no server, so [src/lib/services/accounts.ts](src/lib/services/accounts.ts) keeps
a registry in `localStorage`: anyone with the browser's developer tools can read
or rewrite it, and the records are gone when the browser data is cleared. Nothing
in it should be treated as a credential store.

Passwords are never kept in plain text — they are hashed with SHA-256 through
the Web Crypto API. That still falls short of real authentication, which needs a
server, a salted hash and a session the browser cannot forge. `crypto.subtle` is
only available in a secure context, so over plain `http://` on a non-local host
the sign-in, registration and password screens report that the feature is
unavailable rather than quietly weakening.

Sign in from the header's account icon, or at `/[locale]/login`. Once signed in:

- The checkout form is pre-filled from the profile and its default address
- Orders record the account that placed them and appear under **My Orders**
- Order progress is worked out from how long ago the order was placed, so it
  advances through placed → confirmed → packed → shipped → delivered without any
  stored state (express runs at double pace)

Replacing this with real accounts means swapping the calls in
[src/context/AuthProvider.tsx](src/context/AuthProvider.tsx) for API requests;
the screens take their data entirely from that provider.

## Policy pages and FAQ

The four policy pages — privacy, terms, returns and exchanges, shipping and
delivery — are **placeholders awaiting copy from the admin area**. Their headings
and intros are translated so each page reads correctly in every language, but the
body paragraphs are lorem ipsum, identical in all three languages so the
placeholder status is obvious.

To publish real wording, replace the `body` arrays in
[src/data/legal.ts](src/data/legal.ts) with the copy the admin supplies for each
language, and bump `UPDATED_AT`. Nothing else changes: the routes, metadata,
navigation entries and the sidebar of related policies are all driven by `slug`
and `title`.

The FAQ in [src/data/faq.ts](src/data/faq.ts) is **not** a placeholder — its
fifteen answers, grouped into orders, delivery, returns, products and account,
describe how this storefront actually behaves, in all three languages.

## Checkout

Address, delivery (standard 120 / express 250, standard free over 3,000) and
coupons all calculate client-side. Four codes are accepted: `LABIBA10`,
`WELCOME15`, `FLAT500` and `FREESHIP`. Orders are written to `localStorage`
with the currency and language they were placed in, then shown on the
confirmation page and, for a signed-in customer, under **My Orders**.

Card payment is listed as a demonstration option and is labelled as such in
all three languages. No card details are requested.

## Type, colour and shape

The scale is set in [tailwind.config.ts](tailwind.config.ts) and the shared
component classes in [src/app/globals.css](src/app/globals.css). Nothing in a
page should re-specify them.

- Body copy is 16px at ink-600; the smallest text in the interface is 12px, and
  only labels and badges use it
- Buttons, navigation links and tabs are semibold at 13–13.5px, on 44–58px
  controls, and letter-spacing was tightened from 0.22em to 0.16em — wide
  tracking at small sizes was the main thing making labels hard to read
- Every text and background pairing clears WCAG AA (4.5:1). The two that did not
  were the gold eyebrow on ivory (3.66:1, now gold-700 at 5.51:1) and muted
  ink-300 captions on white (2.46:1, now ink-400 at 4.21:1 for decorative use
  and ink-500 at 7.11:1 for anything that has to be read)
- Cards, panels, media wells, dropdowns and dialogs all sit at a 6px radius
  (`rounded-card`); buttons, fields, badges and chips at 4px. Full-bleed bands
  such as the hero stay square, since a radius there reads as a mistake
- Hover lift and image zoom are inside `@media (hover: hover) and (pointer:
  fine)`, so a tapped card on a phone does not stay stuck mid-animation
- Headings step from light to normal weight below display sizes, where the light
  weight looked washed out

## Header and footer

One bar: the brand mark on the leading edge, the navigation centred, and the
utilities — language, currency, search, account, wishlist and bag — on the
trailing edge. The three grid tracks are `1fr auto 1fr`, so the navigation sits
at the centre of the header rather than the centre of the space left over.

The full bar appears at **`xl` (1280px), not `lg`**. Measured against the label
face, six items plus two switchers and four icons need about 1020px in English,
1050px in Bengali and 1060px in Arabic: the Arabic row does not fit a 1024px
viewport at all, and the others clear it by single digits. At `xl` the worst case
has 138px of slack. Below `xl` the navigation and the switchers move into the
slide-out menu together, so nothing is unreachable at any width, and the bar
becomes mark / icon row / menu button. The account icon drops below 400px, where
the row would crowd the mark; the menu carries the same link.

The footer is two fields as well: a warm cream one (`#FFF8F0`, the `cream`
token) carrying the brand block and four link columns, and a dark bar beneath it
for the centred copyright. Keeping the body light means footer copy is read at
the same contrast as the rest of the page rather than as pale text on black.

The link columns stack on a phone, pair up from `sm`, run as a row of four
beneath the brand block from `lg`, and join it on one line at `xl`. The
separating rules only appear at `xl`, where the row is guaranteed to be a single
line; at narrower widths they would cut across a wrapped row.

Social links are brand marks rather than text. lucide-react dropped its brand
icons, so the three paths are drawn in
[src/components/ui/SocialIcon.tsx](src/components/ui/SocialIcon.tsx) rather than
pulling in another icon package; `SocialName` lives with the other domain types
so the site data does not have to import from a component.

Cream and the page's ivory are within 1% of each other in luminance, so the
footer takes a hairline gold top border; without it the field would not read as
its own.

### A note on opacity suffixes

Tailwind's opacity scale runs in steps of five. A colour written with any other
suffix — `text-ivory/88`, `bg-gold-400/12` — generates **no CSS at all**, and the
element silently falls back to whatever colour it inherits. That is what made
the hero subtitle and the footer tagline unreadable: both resolved to dark body
copy on a dark field. The logic suite now scans the source for off-scale
suffixes, because nothing else catches it: the build succeeds and the class
simply is not there.

## Accessibility and responsiveness

- Mobile-first throughout; every grid collapses to one or two columns, filters
  become a drawer, and navigation a slide-out menu
- Interactive controls are at least 44px on touch screens
- Form fields are 16px at every width, so iOS Safari never zooms on focus
- Skip link, focus-visible rings, labelled icon buttons, `aria-*` on all
  custom controls; form hints and errors carry ids that the control points at
  through `aria-describedby`
- `prefers-reduced-motion` is respected
- Pinch zoom is not blocked
