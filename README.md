# AI Tactical Explainer

Explore interactive, simulated match scenarios for cricket, football, basketball, badminton and kabaddi. The first sport selection opens fullscreen when the browser permits it. Use the top navigation to switch sports or select the logo to return to the sport picker.

## Run locally

Requires Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use `npm run typecheck` to check TypeScript and `npm run build` to generate the static site in `out/`.

## Explore a match

Watch the live stream on another screen and use the companion to understand player positioning. Each illustrative scenario shows **Positioning → Possible strategy → Possible outcome**. Use the playback controls to pause, replay, or step through setups. Select **Before** or **After** to compare a change, or select a marker to open its player card.

**Match tools** contains evidence, match context, history, players, and manual tactics. Cricket also offers optional **Video examples**. The requested YouTube Short needs internet access and plays independently of the field changes. The offline synced clips use scripted deliveries to demonstrate how a possible outcome could play out. The **AI** button hides analysis at any time.

Cricket opens on a bouncer setup against Marsh. Step from ball 17.1 to 17.2 to see the field change, a possible delivery, and any relevant batting cue. The pace-dismissal sample is illustrative and covers all delivery lengths. In football, **Substitution: 30-minute impact** shows the reshaped team at 55′, an illustrative scoring estimate, and the simulated possession and touch share at 85′.

The three replay videos ship as local MP4 files. To regenerate them, run `node scripts/render-cricket-replays.cjs <path-to-ffmpeg>` with FFmpeg installed.

## Design references and artwork

The workspace follows [Apple’s guidance on glanceable updates](https://developer.apple.com/design/human-interface-guidelines/live-activities) and [Nielsen Norman Group’s progressive disclosure guidance](https://www.nngroup.com/articles/progressive-disclosure/). [WCAG 2.2](https://www.w3.org/TR/WCAG22/) informed control sizing and focus visibility.

The bundled hero image, `public/stadium-at-dusk.webp`, was generated with the built-in ImageGen tool.

> Photorealistic sports editorial cover photograph, panoramic landscape composition for the hero of a premium sports tactics website. Aerial drone photography at blue hour in an unbranded oval cricket stadium, view from high above one end tilted only slightly so the oval green striped grounds and central khaki rectangular wicket are clearly recognizable. The oval field occupies the right two-thirds, gently angled, with distant photoreal stadium seating and isolated floodlights, midnight ink-blue surroundings. Cinematic restrained sports broadcast editorial photography, crisp realistic lawn stripes, a few tiny distant figures at most, realistic architectural detail. Left side falls into darker navy shadow with little visual detail to support white text overlaid later. Main turf in emerald green, warm muted wicket, white floodlights, restrained light bloom. Full bleed no borders. No text, lettering, logos, brands, advertisements, diagrams, numbers, watermarks, or UI. Wide landscape canvas.

The scenarios feature real athletes. Match events, lineups, scores and player statistics are illustrative. Scenario data is under `src/data/`. Each analyzer under `src/analysis/` maps the selected scenario action to its predefined frame and derives a comparison from the player positions or team shape. The application runs in the browser using local data and requires no API keys, environment variables or backend.

## Roster references

- Cricket uses the [2026 T20 World Cup squads](https://www.icc-cricket.com/tournaments/mens-t20-world-cup-2026/news/final-squads-for-icc-men-s-t20-world-cup-2026-confirmed).
- Football uses the [2026 World Cup squads](https://www.fifa.com/en/articles/fifa-world-cup-2026-squads-confirmed).
- Basketball uses 2026–27 roster snapshots for the [Lakers](https://pdfroster.nba.com/los-angeles-lakers/) and [Warriors](https://www.nba.com/warriors/news/warriors-announce-2026-27-opening-night-roster-20261019).
- Badminton uses the 2026 [women’s doubles rankings](https://badmintonapi.com/rankings/womens-doubles/2026-10-05) and [women’s singles World Championship finalists](https://www.ajupress.com/view/20260825090070962).
- Kabaddi uses the [PKL Season 12 squad list](https://www.prokabaddi.com/news/pro-kabaddi-league-season-12-squad-list-pkl-2025-teams-players).
