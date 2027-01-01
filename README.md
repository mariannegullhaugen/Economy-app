# Min økonomi

En privat utgiftsdagbok som kan legges på Hjem-skjermen på iPhone. Den virker uten nett.

- `docs/` er hele appen. Det er denne mappen som skal publiseres (GitHub Pages: gren `main`, mappe `/docs`).
- Tallene lagres bare på enheten (IndexedDB, se `docs/lager.js`). De sendes ikke noe sted og skal aldri legges i dette repoet, som er åpent for alle.
- Oppdateringer lastes i bakgrunnen når appen åpnes, og vises neste gang. Nye filer i appen må inn i listen i `docs/sw.js`.
- Test: `node test/app.test.cjs` (krever Playwright).

Skriftene Figtree og Unbounded følger med under SIL Open Font License, se `docs/fonter/LISENS.txt`.
