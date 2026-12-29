# Photographs and street evidence

The [Bilibili comparison guide](school-bilibili.md) pairs 20 exterior views and 43 indoor cameras with timestamps. Start [looking through the Gate 1 gable](https://teozeng.dev/clifford-ride/#flag2018) or [over the International atrium](https://teozeng.dev/clifford-ride/#school/well/1).

On the 3D map, open **Places → Photo views**. The gallery has 12 photo views and 208 landmark views in 16 groups. Select a view, switch between morning, dusk and night with **T**, or try rain with **R**. **Walk nearby** starts you on foot on the [west shore walk](../index.html#lakewalk), in 千色园 or on the nearest suitable street. **Aerial view** returns to the overview. Compact and full modes use the same coordinates. The 2D map has no photo cameras.

In **Clifford School on Bilibili**, open the [International Building ascent](../index.html#rise2019). Press **Play** or drag the slider through the six-second climb. Use the same controls in the [graduation plaza](../index.html#plaza2019) for a 16-second turn. The [low view of the lettering](../index.html#grad2019) looks north from (293.25, −301), 31 cm above the model ground. **Walk nearby** starts you facing north toward the entrance.

The nine distinct photographs and the 8.73-second clip below guided the geometry, lighting and camera angles. The game renders these scenes from the world model. The original media and the external reference images stay outside the repository.

| Reference | Open in the local game | What the image establishes |
| --- | --- | --- |
| 1 | [Lake and towers](../index.html#lakeview) | The curved row of gold panels, red-roofed landing, tent peaks and reflections constrain the [view across 祈福湖](lake-view.md). The west lawn camera is an estimate. |
| 2 | [Hedge walk](../index.html#hedgewalk) | A narrow uphill path, parking and several heights of planting. The [placement on 绿怡十七街](hedge-walk.md) is illustrative. |
| 3 | [Laundry balconies](../index.html#laundry) | Shirts under a stained lintel, condensers, a pale parapet and distant towers. The [courtyard and skyline](laundry-view.md) are an estimated match. |
| 4, 5 | [Tortoise and rabbit](../index.html#tortoise) and [brick path](../index.html#brickwalk) | [Street views from both directions](park-walk.md) locate the pair in northern 千色园. The brick path position and the route under the trees remain estimates. Each view now has its own ride start. |
| 6 | [18th Street panorama](../index.html#pan18) | The existing [timed camera turn](garden-lane.md#the-18th-street-panorama) follows the saloon, paired traffic signs, inspection covers and parked SUV. The new lighting and planting follow this same scene. |
| 7–9 | [Balcony](../index.html#garden), [gate](../index.html#no2) and [courtyard](../index.html#portico) | The [18th Street reconstruction](garden-lane.md) uses the gate and globe lights, dark window reflections, tiled parapets, door couplets and late sunlight on the opposite towers. |
| Additional photo | [Terrace](../index.html#terrace) | The tile caps, top rail, gate crest and no-entry sign constrain the wide [view back out](garden-traffic.md). The portrait sent with this photo repeats angle 9. |

## Compare one place at a time

Follow the [private review instructions](garden-lane.md#the-18th-street-panorama), adding `--places "$PHOTO_FOLDER"` to the `tools/pan-review.py` command. Set `PHOTO_FOLDER` to the directory with the first upload, retaining the names `1-Photo-1.jpg` through `5-Photo-5.jpg`, `7-Photo-7.jpg` and `8-Photo-8.jpg`. The courtyard and terrace arguments supply the remaining two photos. In `dist/18th-street/index.html`, choose a place with the arrows or menu. Drag across a still, select either side, or step through the turn at 29 frames per second. **Open view in game** takes you to the same viewpoint in the local game. The browser’s Back control restores that place. If you [generate the day and night gallery](street-review.md#offline-comparison-gallery) first, each review also links to the same stop there.

The gate view fits the paired globe lights and upper cornice. The filmed turn keeps its own camera track, so the speed limit sign remains visible there. The portrait balcony framing uses the [roadside lamp](school-sports.md) and gate crest. Screens wider than the portrait retain the wider balcony framing. Daylight settings for the stills fade out in rain and give way to the shared evening and night lighting.

## Checking the wider area

- The [Bilibili aerial at 1m15s](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=75) and [later views around 2m40s](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=160) give context for the school, the roofs behind the trees and the mall skyline. Storyboard previews were available. Small objects and exact dimensions cannot be read from those previews.
- The [district photograph](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) and [Bilibili preview at 21s](https://www.bilibili.com/video/BV18R4y1A7tP/?t=21) informed the [silver sculpture and reflecting pool](wonderland-basin.md). Inspect it at [the plaza](../index.html#silverpool).
- The [学院路 panorama](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP) and [福怡路 panorama](https://map.baidu.com/#panoid=09004800122212280901068496P&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) show winter light and pavement seams. See [road finishes](road-wear.md), [the hospital median](fuyi.md) and [the gate approach](gate-approach.md) for photographs from several years. Baidu may require its own viewer to navigate to a panorama ID.

The [solar calculation](../morning-light.js) uses Panyu latitude and longitude and interprets the ID timestamps as 28 December 2022, 08:20 and 09:01 China Standard Time. These approximate morning directions apply at the school and Fuyi ride starts. The game clock does not drive a historical sun simulation. Light through gaps in the canopy uses screen depth, so occluders outside the view do not contribute. The west lawn and hedge walk use a bright cloudy sky. Direction and cloud cover at the other photographs are visual estimates.

Close vehicles use the three existing [18th Street parking-bay panoramas](garden-lane.md) for a band of reflected trees and walls in the glazing and paint. This approximates the surroundings elsewhere. The [reflection shader](../street-probe.js) keeps the sky from the current hour and weather. The street layer fades out between 24 and 56 m. The compact fallback fleet uses its simpler material.

## Verification

Run `node --test tests/*.test.mjs` and `node tools/compact-map.mjs --check`. Serve the project locally on port 8791 and set `CHROMIUM_PATH` to a Chromium executable with Playwright available. Run `node tests/photo-views.cjs` and `RIDE_QUALITY=full node tests/photo-views.cjs`. Set `RIDE_PROOF` to an existing directory to save the rendered frames. The browser checks visit all twelve camera angles, walk past both figures, and return to the map. The separate device check covers graphics recovery and the mobile canvas budget.

For a single-file local build, create `dist` and run `python3 -B tools/standalone.py dist/clifford-offline.html`. The generated file and browser proof frames in `dist/views` stay outside Git. To repeat the full-detail file check, create the views directory and run `RIDE_URL="file://$PWD/dist/clifford-offline.html" RIDE_QUALITY=full RIDE_PROOF="$PWD/dist/views" node tests/photo-views.cjs`.
