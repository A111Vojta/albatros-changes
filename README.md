# ALBATROS World Archive

The bilingual ALBATROS Minecraft information portal and historical archive. It builds to static files for GitHub Pages.

## Develop locally

Use Node.js 24 and run `npm ci`, `npm test`, and `npm run dev`. Open the URL printed by Vite. Run `npm run build` for the production bundle. The [deployment guide](DEPLOY.md) covers the GitHub Pages base path and workflow.

## Maintain the archive

Edit the structured JSON files under `data/`. Each public record has a permanent `id`, a `createdDate`, an `updatedDate`, a `recordedDate`, an `eventDate` (or `null` if uncertain), a `status`, verification metadata, and source references. Use ISO dates in `YYYY-MM-DD` format. Enter Czech and English text as `{ "cs": "...", "en": "..." }`. Enter names and original declarations verbatim. Reference only material appropriate for the public archive.

| File | Records |
| --- | --- |
| `nations.json` | Nations, settlements, political entities and map colors. Use `official`, `declared` or `provisional` for statehood. Set `population`, optional `members`, `claim`, `president` and `capital` when documented. Use `current`, `dissolved` or `historical` for record status. Set `disputed` separately. Preserve the ID on renaming and add prior names to `formerNames`. |
| `diplomacy.json` | Directed relations. Use `from` and `to` with nation IDs, or a `mutual` record for reciprocal recognition. |
| `conflicts.json` | Wars and territorial disputes. Add participants, dates, causes, evidence and outcomes as documented. |
| `timeline.json` | Dated events. Categories are `server`, `political`, `diplomacy`, `conflicts`, `technology` and `community`. |
| `maps.json` | Map snapshots. Put each image under `public/maps/`, and use a relative `image` such as `maps/map-002.webp`. Add a new record and asset for each snapshot. Use `shownClaims` for the related nation IDs whose boundaries are visible in that snapshot. |
| `sources.json` | Source labels in both languages, keyed by stable source ID. |
| `interface.json` | Website labels as `[English, Czech]` pairs. |

Set `related` to an array of existing record IDs and `sources` to an array of source IDs. A record referencing a nation appears automatically on that nation's profile. Missing information should use `null` or an empty array. Choose the most accurate `verification` value, such as `documented`, `declaration`, `claim`, `offer`, `allegation`, `interpretation` or `unverified`. Run the tests after adding records or assets. Connection details and the launch timestamp are in `src/config.ts`.

## Schedule server events

Add upcoming events to `data/events.json` with a permanent `id`, a `startsAt` ISO 8601 timestamp that includes the UTC offset, and Czech and English titles and descriptions. An optional portrait image can be added under `public/events/` and referenced by its relative `image` path. The Events page displays dates in Prague time and updates countdowns locally. When the scheduled time passes, the entry stays visible as a schedule record.

## Set the war alert

Edit `public/war-status.json` and push to `main`. Set `level` to a number from 5 (calm) to 1 (war underway), enter the change time in `updatedAt` as ISO 8601 with a time zone, and write the reason in Czech and English. Set `conflictId` to a record ID from `data/conflicts.json` or leave it `null`.

Open pages check for an update every 30 seconds while visible, once GitHub Pages publishes the file. The alert animates on a level change and plays a brief cue when site sounds are on. Sound starts after the visitor's first click and covers button and link clicks as well as alert changes. The bottom-left speaker button mutes sounds across the site and remembers the preference. The initial alert level loads quietly.

## Emergency operating mode

Set `operatingMode` in `site-state.mjs` to `CODE_RED` and push to `main` to deploy the emergency page. Edit the emergency copy in `emergency.html`. After the incident is resolved, manually set `operatingMode` to `NORMAL` and deploy again.
