# أمانة الخير لصيانة السيارات — Amana Al Khair Car Workshop

Static bilingual (AR/EN) website for the workshop in Sinayiat Al Thuqba, Al Khobar.
Plain HTML/CSS/JS — no build step, no framework, no dependencies.

```
index.html          all markup + Arabic copy (English lives in data-en="" attributes)
assets/styles.css   all styling
assets/app.js       language toggle, open/closed status, nav, scroll reveal
```

## Things to swap out — everything marked [PLACEHOLDER]

| What | Where | Notes |
|---|---|---|
| **Gallery photos (6)** | `index.html` → `<section id="gallery">` | Each tile is a grey placeholder with a visible `[PLACEHOLDER]` chip. Swap instructions are in an HTML comment right above the gallery grid. |
| **"+15 years"** | `index.html` → `<section id="why">`, first tile | Invented figure. Replace `+15` with the real number of years. |

Everything else (name, address, phone, hours, rating, payment methods, TikTok) is real
data as supplied.

### Swapping a gallery photo

Replace the placeholder spans inside a `<figure class="shot">` with an `<img>`:

```html
<figure class="shot reveal">
  <img src="assets/img/bay-1.jpg" alt="ساحة الإصلاح الرئيسية" loading="lazy" width="1200" height="900">
  <figcaption data-en="Main repair bay">ساحة الإصلاح الرئيسية</figcaption>
</figure>
```

Recommended: 1200×900 (4:3), JPG or WebP, under ~250 KB each. Put files in `assets/img/`.

## Editing text

Arabic is the text inside the element; English is the `data-en` attribute on the same
element. Change both when you edit a line:

```html
<h3 data-en="Wheel Alignment">زبط الزوايا</h3>
```

Arabic is the default language; the choice is remembered in `localStorage`.

## Opening hours

Defined once in `assets/app.js` → `SCHEDULE` (minutes from midnight, `0` = Sunday):

```js
5: [900, 1230]   // Friday 3:00 PM – 8:30 PM
```

If you change these, also update the table rows in `index.html` and the
`openingHoursSpecification` block in the JSON-LD at the top of `index.html`.
Status is always computed in `Asia/Riyadh` time, whatever timezone the visitor is in.

## Contact points

Phone / WhatsApp `+966 56 243 4403` appears in: the JSON-LD block, the header call
button, the hero buttons, the contact cards, the footer, and the floating WhatsApp
button. The WhatsApp greeting text lives in `WA_TEXT` in `assets/app.js`.

## Running locally

```sh
python3 -m http.server 8000     # then open http://localhost:8000
```

## Deploying

Any static host. Currently published with GitHub Pages from the `main` branch root.
