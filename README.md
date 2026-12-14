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
    layout/              Header, header search, mobile menu, cart drawer, footer, switchers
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

Three rows:

1. **Utilities** — language, currency and the account link, on a dark bar at the
   trailing edge.
2. **Mark, search, shortcuts** — the brand mark, a full-width search bar, then
   the phone block, wishlist and bag.
3. **Main menu** — Home, Shop, About and Contact, centred.

Splitting the bar in three is what made the search field possible: a single row
could not hold a full-width field, six links and eight controls in Arabic, which
is why the old one-bar layout only became complete at `xl`. With four links in
the menu row the desktop layout now resolves at **`lg` (1024px)**.

The rows shrink on scroll but are never collapsed or clipped. Rows 1 and 2 both
open menus that hang below them, and a collapsing height would cut those off —
this is the same mistake that once stopped the language and currency dropdowns
opening at all.

Below `lg`, rows 1 and 3 move into the slide-out menu and the search bar takes a
line of its own under the mark, so nothing is unreachable at any width.

### Where the ranges live

The main menu row carries only Home, Shop, About and Contact. Women and Men are
not there: a flat row cannot show their subcategories. They live in two places
that can — the search bar's scope menu
([HeaderSearch.tsx](src/components/layout/HeaderSearch.tsx)) and the slide-out
menu — and [src/data/navigation.ts](src/data/navigation.ts) composes
`mobileNav` from `primaryNav` and `categoryNav` so the slide-out stays in step
with both without a second hand-written list.

Choosing a scope and searching lands on `/shop` with `q`, `category` and
`subcategory`, which the shop page reads and validates against the real slugs,
so a scoped search is a genuine filtered result and an unknown slug falls back
to the whole catalogue rather than an empty grid.

The bar also offers matching products as you type, from two characters up. That
is the one thing the old full-screen search overlay did that the bar would
otherwise have lost; the overlay has been removed.

The footer is two fields as well: a warm cream one (`#FFF8F0`, the `cream`
token) and a dark bar beneath it for the centred copyright. Keeping the body
light means footer copy is read at the same contrast as the rest of the page
rather than as pale text on black.

The newsletter is the footer's own top band rather than a section above it, so
the cream field reads as one closing block.

Beneath it are four columns — the brand, two link lists and the contact
details. **No list shows more than six rows**; the rest sit behind "View more",
which opens them in place rather than sending the visitor to a page that may
not hold them, and renders nothing until asked for, so a collapsed column costs
a screen reader nothing. The shop column drops the category rows for Women and
Men, which its own links already name.

The brand blurb is `footer.tagline`, capped at whole lines by `.clamp-lines`,
with an ellipsis if there is more.

A half-line cap was tried first and cannot be made to look right. Cutting at
two and a half lines slices the third line's letters through the middle, and
no amount of fading stops sliced letters reading as text colliding with the
heading below — which is exactly how it was reported. Clamping to whole lines
ends the text on its own baseline, so the block is a clean rectangle. There
are three lines, `Follow us` sits 36px under them, and at the widths the brand
column actually takes the whole sentence fits.

The brand column is the widest of the four. At `lg` four columns would leave
each about 210px, where only a few words would show, so the row pairs up until
`xl`.

Opening hours are on the contact page, not in the footer.

### The floating WhatsApp button

Fixed to the trailing edge — the right in English and Bengali, the left in
Arabic — at `z-40`, so it sits under the cart drawer and any modal and never
covers a dialog. The safe-area inset keeps it clear of the home indicator on a
phone, and what it sits over is checked by sampling its whole footprint at the
bottom of the page: nothing readable is underneath it at any width.

Its green is WhatsApp's darker brand green, `#128C7E`, not the bright
`#25D366`. A white glyph on the bright green measures 1.98:1, under the 3:1 a
meaningful icon needs; on this one it measures 4.14:1, and the button is still
recognisably WhatsApp. `site.whatsapp` feeds both the button and the footer
row, so the shop never offers two WhatsApp numbers.

WhatsApp is not among the social links: it is a way of reaching the shop, not
of following it, so it sits with the other contact routes under "Get in touch".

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

### A note on arbitrary `calc()`

The same class of silent failure. CSS requires whitespace around `+` and `-`
inside `calc()`. Tailwind inserts it around a `+` on its own, but never around a
`-`, because it cannot tell a minus from a negative value — so
`w-[calc(25%-1rem)]` produces no rule and the element keeps whatever width it
had. The spaces have to be written as underscores: `w-[calc(25%_-_1rem)]`. The
logic suite scans for the unspaced form, for the same reason it scans for
off-scale opacity: the build succeeds either way.

## Full-width layout

`.container-lx` is a gutter, not a centred column: every section runs the full
width of the window. Prose is still held to a readable measure by the
`max-w-*` caps on the blocks that carry it — the legal pages, the hero copy,
the about page — rather than by the container, so removing the old 1360px cap
widened the layouts without stretching any body copy.

## Banner

The banner is a two-column grid from `lg`: the category column, then the
artwork.

A row in that column carries a plus and opens a mega menu **only when it
actually has subcategories**, which is why the list is built from the
catalogue rather than written out — Women and Men get a panel, New In, On Sale,
Best Sellers and All Products are plain links. The panel opens on hover, on
keyboard focus, and on a tap of the plus, because a touch screen has no hover
and the ranges would otherwise be unreachable from here.

### The artwork

The banner images are built from the project's own photography rather than
stock pictures, by `scripts/build-banners.js`. Each one is a heavily blurred
cover crop of a product photograph — its colour, none of its detail, so
headline type stays readable over it — with the unmirrored garment composited
to one side behind a feathered edge.

Two things shaped the crop. The source photographs carry a retail tag block
down their left side (brand board, style number, "Premium Collection"
rosette), which reads as a marketplace listing at banner scale, so only the
right of each frame is taken. And the garment is never mirrored, because that
would reverse the text baked into the photograph. Since the headline sits on
the opposite side to the garment, and that side swaps between LTR and RTL,
each slide is built twice: `banner-1-ltr.jpg` and `banner-1-rtl.jpg`.

The veil over the artwork was set by measurement, not by eye. The first
version ran at 11.4:1 under the headline — far darker than it needed to be,
and dark enough to hide the garment. It now measures 7.8:1 at its worst point
in English and 10.4:1 in Arabic, still above AAA.

## Product cards

No star ratings. On hover — or on keyboard focus, or always on a touch screen,
where there is no hover to reveal anything with — three buttons appear on the
picture and an add-to-bag bar rises across its foot.

Every style is sold in several sizes and colours, so adding straight from the
card would be guessing at the order. Where exactly one of each is in stock the
piece goes into the bag; otherwise the quick view opens on the choice. The bar
never does nothing.

## Home page

In order: hero, the two ranges, **Top categories this month**, **Featured
products**, **Special offers**, the promotional banner, new arrivals, best
sellers, and **Join the newsletter**. Fields alternate light and tinted so no
two neighbouring sections share a background.

Every section is handed its products by
[src/app/\[locale\]/page.tsx](src/app/[locale]/page.tsx); none of them reads
the catalogue for itself, and all four product grids reuse `ProductCard`.

**Top categories this month** is a tile per subcategory, with the product count
underneath. The icon for each is presentation rather than catalogue data, so the
map lives with the component and an unmapped slug falls back to a neutral tag.

**Featured products** is tabbed by subcategory, and is given the whole catalogue
with the promoted styles first, so each tab has real stock behind it. A tab
holding fewer than four styles would leave empty cells in a four-column grid, so
the row is a centred flex layout sized to the same rhythm instead.

**Special offers** carries a countdown. Two things have to be true at once: the
deadline must never fall into the past, because a dead clock makes a shop look
abandoned, and the first client render must match the server's. So the deadline
rolls — always midnight UTC on the coming Monday, the same instant for every
visitor — and the remaining time is published through `useSyncExternalStore`
with a server snapshot of `null`, which both the server and the first client
render show as dashes. See
[src/lib/countdown.ts](src/lib/countdown.ts).

**Join the newsletter** sits on the footer's cream field so the two read as one
closing block. Nothing is sent anywhere: the form validates the address,
confirms, and says so in as many words rather than implying a subscription that
does not exist.

### Reduced motion

The stylesheet shortens CSS transitions under `prefers-reduced-motion`, but the
reveal animations are driven by motion/react in JavaScript, where that rule does
not reach. Reading the media query during the first client render would change
the inline styles motion writes and report a hydration mismatch, so the
preference is published through `useSyncExternalStore` with a server snapshot of
`false` ([src/lib/reducedMotion.ts](src/lib/reducedMotion.ts)). The first client
render therefore matches the server, and the subscription immediately settles
each element on its final position instead of animating it there. Under reduced
motion the travel is dropped and only a short fade is left.

## The map

The contact page carries a Google Maps frame, from
`https://www.google.com/maps?q=LAT,LNG&z=17&output=embed` — the frame Google
serves without an API key. `hl` follows the active locale, so the labels are
in the reader's language, and the frame has a `title`, because an untitled
iframe is an unlabelled landmark. The link beside it opens the plain map URL,
for anyone who would rather have directions.

> The pin is at 24.642135, 46.7148212 — central Riyadh. `site.address` and
> `site.phone` still describe a Dhaka address and a Bangladeshi number, so the
> written address and the map do not currently agree.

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
