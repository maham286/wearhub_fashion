# WearHub Studio: what was added

Run: `cd client && npm install && npm run dev`  
Tests: `npm test` (15 tests for every AI module, no extra packages)  
Admin login: `admin@wearhub.com / admin123`  Customer: `demo@wearhub.com / demo123`

Everything runs in the browser on top of `src/data/store.js`. No API keys, no internet needed (apart from Google Fonts).
Photos are analysed on the device and never uploaded.

## Customer modules

| Module | Route | Model / method (code in `src/ai/`) |
|---|---|---|
| Colour match | `/studio/colour` | `skinTone.js`: skin segmentation (YCbCr + RGB rules), outlier rejection in CIELAB, undertone from CIELAB hue angle, depth from Individual Typology Angle, 4-season palette, products ranked by CIE94 distance |
| Size and fabric | `/studio/size` | `sizeAdvisor.js`: height/weight regression to estimate measurements, nearest-prototype classifier with softmax probabilities over size charts, kids lookup, fabric-metre calculator for unstitched suits, body-shape classifier, parametric SVG fit preview |
| Snap and match | `/studio/snap` | `imageDescriptor.js`: centre-weighted CIELAB k-means palette + RGB histogram + gradient texture histogram, chamfer palette distance |
| WearBot | chat button, all pages | `wearbot.js`: Naive Bayes intent classifier, Roman Urdu normaliser, entity extraction (budget, colour, occasion, order id, body size), TF-IDF + colour-distance product search |
| Complete the look | product page | `outfit.js`: colour harmony (neutral, analogous, complementary...) between garment roles |
| Reviews | product page | `sentiment.js`: Naive Bayes sentiment (English + Roman Urdu, negation, mixed reviews, aspect detection) |
| Wishlist | `/wishlist` | heart on every card and product page, merged into the account on login |

## Admin module: `/admin/insights`

- Sales forecast (`forecast.js`): seasonal-naive, moving average, damped Holt, Holt-Winters; best model chosen by 7-day hold-out; interval band.
- Stock-out risk: exponentially weighted sales rate -> days left -> reorder quantity.
- Customer segments (`segmentation.js`): RFM + k-means (k-means++, 10 restarts), clusters named from behaviour.
- Customer voice: sentiment split, aspects (quality, fit, delivery, price, colour), standout words.

## Demo data

`store.js` adds 22 demo customers, ~125 orders over 75 days and ~70 reviews once (flag `wh_demo_history_v1`) so the admin charts are not empty.
Set `DEMO_HISTORY = false` in `store.js` to disable. Demo users have `demo: true`.

## Fixed in the existing project

- 9 files contained unresolved git merge conflict markers (`<<<<<<< HEAD`), so the app could not compile. Resolved in favour of the self-contained `store.js` version.
- `ProductDetailsPage`, `ShopPage`, `CartContext`, `AuthContext` had leftovers from the other branch. Cleaned.
- Placing an order bounced the customer to `/cart` instead of the success page.
- Sidebar links such as "Stitched", "Western" and `/women/unstitched` matched no products.
- Shop now has search and sorting; `/orders` redirects to `/account`.

## Honest limits

- Colour match depends on lighting. It reports a confidence and rejects photos without a face, but it is not a medical or dermatological tool.
- Size and sentiment models use small built-in reference data (standard size charts, 78 labelled reviews), not real customer data. Improve them by adding rows to `sizeAdvisor.js` / `sentiment.js` as real orders come in.
- Snap and match compares colour, tone and texture, not garment shape.
- The product photos are model/lifestyle shots, so a photo-overlay virtual try-on is not possible with this catalogue. The fit preview is a measurement-based figure instead.
- `server-php/` is unchanged and is not used by the current frontend.
- Footer links `/contact`, `/about`, `/privacy`, `/returns` have no pages yet.
