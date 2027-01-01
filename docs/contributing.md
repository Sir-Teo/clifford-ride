# Developing Clifford Ride

[Documentation](README.md) · [Run locally](../README.md#run-locally) · [Project instructions](../AGENTS.md)

Run commands from the repository root. The browser loads the source modules directly during development. Keep the static server running for browser tests.

## Check a change

The Pages workflow uses Node.js 24. Run the unit suites without a server.

```sh
node --test tests/*.test.mjs
python3 -B -m unittest discover -s tests -p 'test_*.py'
```

For browser tests, install Playwright locally. Set `RIDE_URL` explicitly because individual test scripts can have different fallback ports.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
export RIDE_URL=http://127.0.0.1:8791/
QUALITY=full node tests/driving.cjs
WEBKIT=1 QUALITY=compact node tests/driving.cjs
QUALITY=full node tests/campus-walk.cjs
WEBKIT=1 QUALITY=compact node tests/campus-walk.cjs
```

The driving test follows the Gate 5 route. The campus walk checks the paths and room entrances. WebKit uses touch controls. To use a local Chromium executable, set `CHROMIUM_PATH`.

| Check | Command |
| --- | --- |
| Search, routing and session recovery | `WEBKIT=1 RIDE_CHECK=1 node tests/explorer.cjs` |
| Playback without WebGL | `node tests/map-ride.cjs` |
| Draw calls and triangles with drawing suppressed | `node tests/render-submissions.cjs` |

### School rendering costs

Run `node tools/school-cost.mjs` to compare both graphics profiles, or pass specific directory names and room numbers with `node tools/school-cost.mjs well shelves 104 105`. The CSV counts each selected model once. Geometry bytes include indices and vertex attributes, including the separately reported UV bytes. Canvas pixels cover the base level of the room artwork. Shared galleries, light volumes, mipmaps and the outdoor world are outside these totals. Use the browser walk to check what the renderer actually draws from a particular doorway.

## Build and publish

The Pages job reports estimated gzip bytes for each starting view. Run `node tools/pages/size.mjs build-meta.json` after the workflow’s esbuild command to compare locally. Each row includes shared JavaScript once. The estimates exclude HTML, map data, textures, models and audio. The campus walk checks when the browser actually requests the school bundle.

The Pages build stores the 3D survey in `world.bin`. Elevations use differences between neighbouring slopes. Road and building coordinates restart at each path. Compact devices also receive `compact.json`, which reuses survey outlines and repeated roof shapes. Decode these outlines before `W.setData` adjusts the world. Browsers without streaming decompression load `data/world.json` instead. The separate street map keeps its own JSON snapshot. The build round-trips each representation before publishing.

The Pages packer also prints the compressed model file sizes. It stores differences between successive triangle indices and animation frames, then checks every decoded byte against the source models. Serve these binary files as ordinary bytes. The browser handles gzip inside the game. Compact mode loads the walker with the walk and idle clips. Full mode shares the original pack with the crowd. Source runs and browsers without `DecompressionStream` use the original model files.

To check the packaged game on a local server, point `RIDE_URL` at the built site and run `PACKED_MODELS=1 QUALITY=full node tests/campus-walk.cjs` and `PACKED_MODELS=1 WEBKIT=1 node tests/campus-walk.cjs`. The checks count each model request, wait for the detailed walker and verify both mesh levels for all 13 people in full mode.

[Build the offline file](../README.md#run-locally) in `dist/`. Run `RIDE_HTML=dist/clifford-offline.html node tests/manual.cjs` to test it with networking disabled.

Open the file in a modern browser with WebGL 2 and [import map support](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap). The offline game streams compressed map and model data when needed. For browsers without `DecompressionStream`, add `--uncompressed` to the build command. For day and night previews of the available starts and views, build the [offline comparison gallery](street-review.md#offline-comparison-gallery). The standalone file uses system fonts. Saved discoveries in the hosted game will stay with the original site. Storage for local files depends on the browser. Managed browsers may block local HTML files.

For static hosting, include the root HTML and JS files plus `lib/`, `data/`, `models/`, `tex/` and `media/ride-*.mp3`. Keep the model credits and licences. The 3D walk requires WebGL 2. GitHub Pages bundles the two interactive entry points with esbuild during deployment. Each visit loads one bundle for the selected mode. See the [Pages workflow](../.github/workflows/pages.yml) for the exact package and test commands. After a push to main, verify that the published page references the pushed commit in its bundle URLs.

## Update assets

After replacing a source texture, run `node tools/compact-textures.cjs` with sharp 0.35.5 installed and commit the small JPEGs. These match the texture sizes used on compact devices.

After changing building outlines or roof heights, run `node tools/compact-map.mjs` and commit the updated `data/compact.json`. Use `node tools/compact-map.mjs --check` to compare it with the full model. With Playwright and a local server running, `node tests/device.cjs` checks a phone-sized ride, rotation, night rain and graphics recovery in Chromium. Use `WEBKIT=1 node tests/device.cjs` for walking in WebKit.

## Capture a camera angle

[The capture tool](../tools/ride-footage.cjs) follows all nineteen camera takes at 24 frames per second. With the local server running and Playwright installed, run the following commands to check the view along 18th Street and record a new pass. Set `CHROMIUM_PATH` to an installed browser if needed. The optional frame index starts at zero within a shot.

```sh
node tools/ride-footage.cjs street /tmp/ride-proof 151
node tools/ride-footage.cjs street /tmp/ride-take
ffmpeg -framerate 24 -i /tmp/ride-take/street-%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 17 /tmp/street.mp4
```

Use `garden` for the slower ride to No. 2, `ninth` for 九街, `haojing` for 豪景西路 and `kornville` and `pearl` for the two 康怡雅园 shots. Use `haiqing` and `watermark` for 海晴居, `yueming` for 月明轩, `shanquan` and `arch` for 山泉居, `hujing` for 湖景居 and `fulin` for 福临十一街. The seven tour shots in order are `gate`, `hospital`, `bridge`, `school`, `street`, `lake` and `night`. The tool records clean game frames for editing. Titles and sound are separate. Traffic, pedestrians, shadows and level of detail can differ between recordings.

## Compare routes

Run `node tools/ride_atlas.mjs rides.html` to explore all 380 routes offline without WebGL. The HTML and CSV include distances, terrain profiles or elevation summaries, and turns. See [the ride tests](route-planner.md) for movement and street coverage.

Run `node tools/route_audit.mjs ride-routes.html` to compare any two starts before and after the junction repair. Open the generated HTML in a browser.

## Code layout

### Movement and rendering

- `navigation.js` handles road queries and parking clearance. `follower.js` selects turns for traffic.
- `third-person.js` and `foot-avatar.js` control the player and camera. `school-door.js` connects the courtyard, both elementary classrooms and the International Building. `school-teaching-walk.js` connects the Upper Elementary foyer and the Secondary staircase to their classrooms. `school-reading.js` places the two side halls and four open rooms in the same building. `school-entries.js` and `school-inside.js` handle the other thresholds.
- `start-map.js` is the opening and `pause-menu.js` the menu. Both use `map-pane.js` to move around the drawing in `estate-map.js`, `start-places.js` for the place list and `portraits.js` for the resident cards. `drive-hud.js` draws the small map from a cached picture and fades the names. `touch-pad.js` reads fingers and gamepads. `waypoint.js` keeps the route to a destination.
- `map-menu.js` handles the Places menu in the aerial view. `controls.js` holds the input shared by keyboard, touch and gamepad. `ride-starts.js` stores street bookmarks.
- `route-graph.js` and `routing.js` calculate routes for the separate WebGL-free map. `plan-ui.js` and `ride-charts.js` show the route and elevation.
- `static-range.js` reduces offscreen geometry in street and shadow draws. `metro.js` validates station placement.
- `distance.js` groups distant trees for visibility checks. `loading.js` handles asset timeouts.

### Scene and assets

- `index.html`, `app.js`: page, controls, walking, traffic, lighting
- `architecture.js` and `terrace-doors.js` handle the hospital plan, tower profiles, roof supports and door placement.
- `world.js`: ground, streets, buildings, water. `models.js`: trees, cars, buses, grass and legacy assets
- `life.js`: people on foot, electric scooters
- `assets.js`, `models/`: loads the detailed cars, scooters and people
- `finds.js`: things to find: made-up street scenes, moments, real places, and every named street with its measurements. Progress stays in the browser
- `fittings.js`: window surrounds, security grilles, air conditioners, number plates (made-up numbers)
- `landmarks.js`: main gate, schools, hospital, hotel, Clifford Wonderland, metro exits, lake, front yards, crossings, benches
- `post.js`: camera look: soft shading in corners, haze, glow, film colour

### Data preparation

- `data/junctions.js` restores shared OpenStreetMap nodes to the matching export. Regenerate with `tools/junctions.py` after a map update.
- `tools/people.json` is the source for the avatar packs. Run `python3 tools/pack_people.py` after editing it.
- `data/world.json`: the map, made by `tools/prep.py osm.json dem_dir out.json`
- `tools/places.py`: the lake, both schools and the real widths of estate roads, traced off aerial pictures
- `tools/layout.py`: houses, schools and sports grounds missing from the map, and corrections to it
