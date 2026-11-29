# ALBATROS

A single-page launch site for the ALBATROS Minecraft server. The countdown switches to the join screen at midnight on 29 November 2026 in Prague.

## Run locally

Install Node.js 24 LTS. Open a terminal in this folder and run:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, normally [localhost:5173](http://localhost:5173/).

| Development URL | Preview |
| --- | --- |
| [/?preview=countdown](http://localhost:5173/?preview=countdown) | Seven-hour countdown |
| [/?preview=online](http://localhost:5173/?preview=online) | Join screen with copyable address, map and server rules |
| [/?preview=transition](http://localhost:5173/?preview=transition) | Eight-second countdown and launch reveal |
| [/?preview=countdown&panorama=static](http://localhost:5173/?preview=countdown&panorama=static) | Static banner fallback |
| [/?preview=countdown#rules](http://localhost:5173/?preview=countdown#rules) | Dedicated server rules view |

These parameters are available in the development server. The production build uses the configured launch time.

## Emergency operating mode

Set `operatingMode` in `site-state.mjs` to `CODE_RED` and push to `main` to publish the emergency page. It takes precedence over the launch clock and all preview parameters. Update the emergency Czech copy in `emergency.html`.

After the incident is resolved, manually change `operatingMode` to `NORMAL` and push to `main` to restore the regular site.


## Change content and build

- Edit the launch instant, version and links in `src/config.ts`.
- Edit Czech and English interface strings, server rules and metadata in `src/locales.ts`. The default Czech copy is also present in `index.html`.
- Replace the six optimized faces in `public/panorama/` in Minecraft order. The renderer preserves the orientation and 85° projection from the approved panorama preview.
- The original albatross photo is in `public/albatross.webp`. The supplied mountain banner is in `public/banner.webp` and serves as the fallback background and social image.
- `public/clock-tick.wav` contains one edited click with its natural decay. Use **Enable sound** to hear each tick and the separate `public/launch-sound.mp3` cue at zero.

```sh
npm test
npm run build
npm run preview
```

The production output is `dist/`. The join screen is scheduled and remains usable regardless of the Minecraft server's current state. The map button appears after launch and opens the map in a new tab. Map access depends on Tailscale permissions and the Minecraft server being up.

See [DEPLOY.md](DEPLOY.md) for GitHub Pages setup.
