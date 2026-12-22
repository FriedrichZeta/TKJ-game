# NetQuest: Network Technician Academy

A phone-first game that teaches computer networking through short hands-on missions, in English and Indonesian. It runs entirely in the browser: no server, no account, no network calls.

**Built so far (Stages 0 and 1):** the app shell, progress saving with export/import codes, three game engines (quiz, sorting, ordering), and two full levels: L01 workplace safety and L15 OSI and TCP/IP. The other 52 levels and 7 bosses show as Coming soon and don't block progress.

## Run it

```sh
npm install
npm run dev      # development server
npm test         # game rules, content checks, full playthrough of every level
npm run build    # writes dist/index.html
```

`dist/index.html` is the whole game in one file. Share that file, or host it anywhere static. It opens offline in a browser.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content/catalog.json` | Titles, engines, and domains of all levels |
| `src/content/world*.json` | Full level content: cards, stage configs, questions |
| `src/content/frameworks.json` | Domain codes and curriculum mappings |
| `src/i18n/*.json` | Interface text, one file per language |
| `src/engines/` | Game engines, chosen by code (`QZ`, `DD`, `SQ`) |
| `src/store/progress.js` | Scoring, unlocking, save format |
| `src/art/` | All illustrations, drawn in SVG |

## Add a level

1. Add the level, its stage configs, and at least 10 questions to its world's JSON file. For a new world, also list the file in `src/content/registry.js`.
2. Add any new card illustration to `src/art/cardArt.jsx`.
3. Run `npm test`. It fails on missing translations, missing explanations, bad answer keys, unknown codes, or a level that can't be finished.

## Scoring

3 stars need 95%, or 80% without hints. 2 stars need 80%, 1 star needs 60%. Only the best result per level counts toward XP, and each hint costs 10 XP (3 per level).
