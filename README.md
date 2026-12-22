# NetQuest: Network Technician Academy

A phone-first game that teaches computer networking through short hands-on missions, in English and Indonesian. It runs entirely in the browser: no server, no account, no network calls.

**Built so far (Stages 0 to 2):** the app shell, progress saving with export/import codes, five game engines (quiz, sorting, ordering, cable crimping, calculations), and six full levels: L01 workplace safety, L08 number systems, L15 OSI and TCP/IP, L18 crimping, L20 IPv4 addresses, and L27 subnetting. The other 48 levels and 7 bosses show as Coming soon and don't block progress.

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
| `src/engines/` | Game engines, chosen by code (`QZ`, `DD`, `SQ`, `CR`, `CA`) |
| `src/generators/` | Number and subnet problems with new values on every play |
| `src/net/ipv4.js` | IPv4 arithmetic behind the subnet problems |
| `src/store/progress.js` | Scoring, unlocking, save format |
| `src/art/` | All illustrations, drawn in SVG |

## Add a level

1. Add the level, its stage configs, and at least 10 questions to its world's JSON file. For a new world, also list the file in `src/content/registry.js`.
2. Add any new card illustration to a `src/art/cards*.jsx` file and list it in `cardArt.jsx`.
3. Run `npm test`. It fails on missing translations, missing explanations, bad answer keys, unknown codes, or a level that can't be finished.

## Look and feel

Everything sits on one of two surfaces, set in `src/index.css`. A **scene** (`.scene`, the page default) is deep navy and holds pictures: the campus, Mira, results. A **sheet** (`.sheet`) is white and holds whatever the player reads or answers. Both define the same color names, so `text-mute` or `bg-panel` picks the right shade from where it sits.

- Orange is only for the next step: the main button of a screen.
- Green is correct, red is wrong, yellow is a hint, and each also has an icon or a word.
- Mission screens keep their buttons in `ActionBar`, at the bottom edge of the sheet.

## Generated problems

A `CA` stage lists its rounds as `{"generator": "subnet", "params": {"prefix": [25, 27]}}`. A quiz question can do the same with `"type": "generated"`. Each generator returns the question, the answer, the worked steps, and a hint. `tests/generators.test.js` checks 20 subnets worked out by hand and compares random ones with a second, separate calculation.

## Scoring

3 stars need 95%, or 80% without hints. 2 stars need 80%, 1 star needs 60%. Only the best result per level counts toward XP, and each hint costs 10 XP (3 per level).
