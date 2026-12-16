# Hidden Clay – Handmade Ceramics in Aarhus

Exam project, Multimedia Design, 1st semester, Business Academy Aarhus (December 2026).

A responsive website about three places in Aarhus where you can **buy**, **paint** and **make** ceramics:

- **Lertøj** – a shop run by the ceramicists who make the pieces (`lertoj.html`)
- **Creative Space** – a café where you paint a ready cup or plate (`creative-space.html`)
- **UKH** – an open ceramics workshop in Ungdomskulturhuset (`ukh.html`)

## Pages

| Page | What is on it |
| --- | --- |
| `index.html` | The three places, map with routes, "What's on this week" calendar, film, partners |
| `lertoj.html`, `creative-space.html`, `ukh.html` | Overview, How it works, Price, Visit info, Reviews (tabs) + the place's own button |

## JavaScript features

- `js/lang.js` – English / Danish switch (EN/DA) and Danish texts, loaded first
- `js/menu.js` – burger menu on phones, opening and closing windows, carousel dots, the film's play button
- `js/tabs.js` – tabs on the place pages, today's opening hours in bold
- `js/map.js` – map with the three places (Leaflet), route window with Google Maps / Apple Maps / OpenStreetMap
- `js/events.js` – week calendar with event windows; past events are marked as ended
- `js/booking.js` – "Book a table" at Creative Space in 5 steps: guests → day → time → details → confirmation (a concept: nothing is sent)

## Folder structure

```
hidden-clay/
├── index.html · lertoj.html · creative-space.html · ukh.html
├── css/       style.css (own code) · leaflet.css (library)
├── js/        lang.js · menu.js · tabs.js · map.js · events.js · booking.js · leaflet.js (library)
├── images/    places/ · partners/ · icons/ · favicon.ico
├── video/     hidden-clay-film.mp4 (my own film from the visits)
└── README.md
```

## Built with

HTML5, CSS3 and plain JavaScript. Fonts: Geist and Inter (Google Fonts). Icons: Lucide (ISC licence).
Map: Leaflet 1.9.4, tiles © Esri, HERE, Garmin, © OpenStreetMap contributors.

Design: Figma. Prices, opening hours and contacts were checked on the places' own websites in December 2026.

