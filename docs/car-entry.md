# Switching cars in Qifu

Start in [海晴居](../index.html#bike/-622.4/251.64/1.57) and walk east to the grass parking grid. Click or tap a car, or face it and press **F** or **Get in**. Pull out, stop, get out and walk north along the same row to try another. The first stays where you left it. Changes last until you reload the game.

## What changes hands

* [Selection](../car-access.js) reads one cell of the existing 8 m collision grid and the small traffic pool. The interaction radius is 3.9 m from the car centre. Proximity to the body and the direction the walker faces help choose between neighbours. A wall or a different floor can rule out a car. A direct click or tap checks the shape of each candidate and picks the first reachable body along the camera ray. This only runs when the pointer is released without a drag. Empty space never triggers **Drive**. The last car has an 8 m return range. Entering and exiting check both ends of the route for barriers, including fences beyond the midpoint grid cell.
* A parked car leaves the obstacle cells and every render distance band, including the overhead view. A moving car transfers its current position, heading and speed. The traffic slot respawns away from the player. The entry camera looks for a clear rear angle when a tree is behind the bay.
* The [player model](../player-car.js) reuses the body geometry, paint and original plate calculation. All eight standard and ten locally modelled bodies roll their wheels and steer the front pair. On the local models, [the wheel shader](../wheels.js) reads two vertex offsets per moving finish. The brake calipers turn with the steering and stay fixed as the rims spin. The driver and parked body share geometry. The separate lamp finishes respond to the controls. Fitted covers and the silver hatchback’s extra parked window trim disappear when the car leaves. The [covered pickup](cuiyi-seventeen.md#covered-pickup) keeps its cargo canopy. Buses and scooters have separate controllers. The 63 display cars on the inaccessible warehouse roof are outside pedestrian reach.
* [Driving](../player-drive.js) allows a short manoeuvre around the starting bay before returning to the road limits. Buildings, vehicle collisions, water and walls still apply. On switching, the previous car becomes a parked obstacle and can be selected again. **Drive from here** on the map gives you the starter car away from other vehicles.

## Parking corrections

The [钟福广场 undercroft](zhongfu-deck.md) uses the actual columns, stairs and west building for contact. The old market boundary enclosed 50 ground-level spaces. At 福怡路 the mast hedge ends clear of the last painted bay. Five doubled-up cars at intersecting rows have been removed without reshuffling makes or paint. Ten full-detail benches or bin pairs occupied parts of parking spaces. They now stay out of those spaces. A tree at the western bend and a parked car on the 福华路 service side moved less than a metre for clearance.

The [January 2021 福华路 panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261342316465A&from=PC) and adjacent tiles show an aisle behind cars facing the palms. The [angled bays and fence return](../fuhua-crossing.js) estimate the fit between the island and the service lane. The [turn test](../tests/fuhua-junction.test.mjs) checks the route out.

## Driving from the kerb

The driver now recognises service streets at least 3.45 m wide, including short links between them. This adds 399 eligible segments totalling 68.45 km across the loaded map. Of these, the [estate index](estate-survey.md) places 186 segments totalling 44.47 km wholly inside Qifu. These figures sum mapped centrelines. Only selected driving manoeuvres have been tested. Ramps and cycleways remain excluded. AI cars and buses keep their original routing.

The [departure check](../tests/parking-exits.cjs) stages the walker beside each car, pauses passing traffic and applies the ordinary driver controls on a dry surface. Each recovered car stays where it stops. The May 2017 photos in the linked notes informed the changes. Exact bay positions, planting and lamp setbacks are estimates.

| Starting point | Manoeuvre | Road |
| --- | --- | --- |
| [祈福大道 island](avenue-approach.md#reversing-out-of-the-eastern-bays) | Reverse past the lamp and boxed scooter, then steer north. | 8 |
| [天湖居 silver saloon](horizon-fence.md#driving-out-between-2座-and-3座) | Reverse, pull left and straighten up. Continue south past the old 22 m manoeuvring limit. | 241 |
| [倚湖湾 8座](yihu-east.md#pulling-out-east-of-8座) | Turn left clear of the planter. | 19 |
| [Two west-facing bays](yihu-shops.md#parking-at-the-west-end) | Pull out the silver car first, then the white car. Parking the white car in front of the silver one blocks its turn. | 19 |

## Cost and verification

The app and shared module together grew from 3,104,783 to 3,106,839 bytes gzipped. World data stayed at 841,318 bytes gzipped. No new models or textures are downloaded. Standard cars left after a switch share parked geometry in batches of 16. A walk without car changes allocates none of these batches. When the visible rows stay the same, moving to the next selection bucket skips the transform, paint and plate uploads.

The departure check also creates one parked car of each standard model in a separate scene, using the loaded fleet. Counts below cover those eight bodies alone, before shadows. The distant pass reuses the same 40-triangle mesh as ordinary parking. In compact mode four triangles per close body restore the two number plates omitted from its reduced index buffer.

| Profile | Close draws | Close triangles | Distant or overhead draws | Distant or overhead triangles |
| --- | ---: | ---: | ---: | ---: |
| Desktop full | 8 | 56,126 | 1 | 320 |
| Touch compact | 8 | 15,720 | 1 | 320 |

On a constant-width road, the distance to the lane edge bounds how far each body probe can move before needing another road lookup. The [repeatable cornering test](../tests/car-access.test.mjs) compared 106 calls to 995 on the direct path with identical final car state. Variable-width segments keep direct checks. Stationary vehicles reuse their wheel support heights. See [street rendering measurements](render-submissions.md#wall-tests-for-large-street-views) for the separate visibility improvement.

### Selecting specific cars and drawing traffic

The [traffic renderer](../instance-view.js) packs the rows visible to either the camera or the shadow map before trimming the end of each draw. The original rows still record each moving vehicle’s paint, plate, steering and braking. Picking a car works even when its draw order changes. Body geometry and textures remain shared. This iteration added 1,302 bytes to the compressed app and shared module combined, from 3,109,223 to 3,110,525 bytes. Compressed world data stayed at 841,318 bytes.

The [render comparison](../tests/traffic-range.cjs) holds traffic and the camera still for each of six street views. These are total submitted triangles across the six frames, including shadows. The baseline uses the previous end trimming.

| Browser profile | Previous | Packed | Reduction |
| --- | ---: | ---: | ---: |
| Chromium full | 24,137,776 | 23,896,851 | 1.0% |
| WebKit compact, touch | 5,027,739 | 4,828,211 | 4.0% |

The [road lookup](../navigation.js) keeps projections in scalars and skips distance calculations for segments whose axis distance already rules them out. A browser check sampled 95,026 positions at 2.67 m intervals with seeded lateral offsets. Both walking and driving matched the previous road identity and all returned fields. Median times over five two-pass runs after two warmups were 253 to 174 ns walking and 227 to 175 ns driving in Chromium. WebKit measured 279 to 137 ns and 247 to 147 ns respectively. These are lookup timings on the development computer. They do not measure phone frame rates.

### Repeating the checks

With Playwright and a local source server, set `RIDE_URL` and `CHROMIUM_PATH`. Run these from the repository root.

* `QUALITY=full node tests/traffic-range.cjs` and `WEBKIT=1 node tests/traffic-range.cjs` compare full traffic, end trimming and packed traffic.
* `RANGE=rest QUALITY=full node tests/traffic-range.cjs` and `WEBKIT=1 RANGE=rest node tests/traffic-range.cjs` compare the stationary camera with a fresh visibility calculation at nine locations each. Reuse skipped 2,551 static range selections across the full views and 1,275 across compact. All 18 comparisons matched pixel values, triangles and draw counts. These counts measure CPU work saved. Frame rate was not measured. A changed camera, projection, clipping distance or set of blocking walls triggers a new selection. Shadows, moving objects and doorway views have separate checks.
* `node tests/car-bays.cjs` checks both profiles. In each, 8,491 cars had a selectable approach, a safe exit and at least 0.7 m of sampled straight clearance in one direction with traffic paused. The [estate departure checks](estate-coverage.md#deeper-courts-and-driveway-connections) follow all 5,740 starts inside Qifu to a lane. Complete routes outside the estate remain unverified.
* `node tests/parking-exits.cjs` drives the five departures and compares near, far and overhead batches on both profiles.
* `node tests/local-wheels.cjs` renders one front wheel on each of the ten local models at rest, moving, reversed back to its starting angle and steered. Both browser profiles recovered the original image after reversing.
* `node tests/car-entry.cjs` and `WEBKIT=1 node tests/car-entry.cjs` exercise mouse, keyboard and touch, including direct selection of a parked car and a moving car. Each walked between two cars, pulled out 5 m, checked an approaching car stopped 6 m away, returned to the first car, then took over a moving car at 2.28 m/s. Traffic was staged on the same street.
* `QUALITY=full node tests/driving.cjs` and `WEBKIT=1 node tests/driving.cjs` check driving, Gate 5, walking into 105 and returning to reverse out.

## Leaving the parking space

The [driver](../player-drive.js) uses the same levelled parking ground as the parked cars at 天湖居, the club lot and 倚云居. On taking a car, its [stored matrix](../car-access.js) supplies the height, pitch and roll already fitted to the road mesh. The residual correction fades smoothly as the centre moves half a car length from the bay. Reversing a short distance within that footprint retains the fit. A vehicle left elsewhere after a switch uses its new matrix. The fleet check compares all 8,491 accessible initial poses to the original matrices, including the steep northern spaces at 天湖居 where the previous roll difference reached 33.72°.

The west service aisle at 钟福广场 accepts the same tyre probes in either direction as the approach to 424. This keeps collisions with the parapet, shop walls, water and parked cars in effect. The short manoeuvring allowance is still available at other parking spaces.

Run `node tests/horizon-departure.cjs` and `node tests/hospital-departure.cjs`, then repeat with `WEBKIT=1`. Both `node tests/zhongfu-drive.cjs` and `node tests/lake-garden-bay.cjs` exercise both profiles in one run. All four support `SHOTS` pointing to an existing folder. See [route coverage](estate-coverage.md#from-a-parked-car-to-the-road) for results and remaining gaps.

### Traffic checks during steering

Other vehicles hold their poses while one frame of player movement is integrated. The maximum reach for that frame includes the current speed, acceleration and rotation around the rear axle. A short candidate list now replaces the full traffic scan at each 120 Hz substep. The [comparison test](../tests/player-drive.test.mjs) checks forwards, reverse, turns, and a bus appearing in the path.

The [driver benchmark](../tools/estate-traffic.cjs) uses a flat unobstructed street and repeats the same 18,000 movement updates with 30 vehicles on desktop or 14 in the touch profile. It alternates the prior driver at `d37c6ba` and the current driver, discards four warmups and reports the median of nine runs. At a 30 Hz input cadence, time fell from 11.1 to 6.4 ms in Chromium and 5 to 4 ms in WebKit. Travel distances matched at 20, 30 and 60 Hz between versions. The benchmark excludes rendering, terrain sampling cost and live traffic simulation. The combined app and shared module grew by 2,584 bytes to 3,115,570 bytes gzipped across the four areas. World data stayed at 841,318 bytes gzipped.

### Parking and night driving

[Start beside the SUV on 学院路](../index.html#bike/237.09/-349.4/3.144). Face it and press **F** or tap **Get in**. Reverse briefly with a little right steering. Brake and steer left, then move forward and straighten out. The third-person camera pulls closer as the SUV passes the tree. The school frontage and both directions of travel are in the [学院路 check](../tests/xueyuan-departure.cjs). [绿怡南路](../tests/cqu-departures.cjs) and [倚湖路](../tests/yihu-parking.cjs) add 40 more departures. Run the school test with and without `WEBKIT=1`. The latter two scripts run both profiles.

Previously a car near a grid boundary could have a bumper in an adjacent cell which contained no record of the car. Cars now occupy every cell in reach of the door action, with extra space for long vehicles and the widest driving probe. A tap tests each candidate once. Circular contact probes follow the corners of the rotated body. This exposed an obstruction on the hospital route. The driver now [keeps right past the angled row](hospital-601.md#past-the-angled-bays-on-600). The full-fleet check still tests entry, 70 cm of straight clearance in at least one direction and a place to stand upon exit. It pauses passing traffic and restores each car between trials.

The [selection benchmark](../tools/estate-selection.cjs) replays four positions around each accessible parked vehicle with reachability held open and traffic excluded. All 33,964 selections matched revision `0a86f01` on each profile. The table gives median time for the complete batch over nine alternating measurements after four warmups. Adjacent untouched grid cells share immutable insertion records until queried. The record counts concern only this obstacle grid before its first lookup.

| Profile | Previous time | Current time | Previous records | Current records |
| --- | ---: | ---: | ---: | ---: |
| Chromium full | 8.9 ms | 4.4 ms | 37,862 | 35,696 |
| Touch WebKit compact | 9 ms | 5 ms | 37,488 | 35,423 |

Headlights reuse the intersection result while a beam stays in the same cell. The [two-lens test](../tests/traffic-lighting.test.mjs) uses the 7座 bays and a test wall. It reduced intersection checks from 24 to 7 with the same two beam lengths. Neither benchmark measures overall frame rate. The app and shared module together grew by 1,041 bytes to 3,116,611 bytes gzipped, including all four streets. World data remained at 841,318 bytes gzipped.

## Switching vehicles on the same street

Taking or replacing a car marks the parked rows for reselection. While the player remains within the current 14 m update radius, the game keeps the original centre for trees, lamps, covers and the vehicle layers. A change of view or a move across the boundary still refreshes the whole scene.

The [refresh test](../tests/parked-refresh.cjs) compares the selected instance indices in every layer against a forced rebuild. Both profiles gave identical selections. Taking the test car refreshed 18 of 42 layers in Chromium and 20 of 40 in compact WebKit. An unchanged second frame refreshed zero. Moving across the boundary refreshed all layers and showed the previous car parked in the street.

## Roadside planting while driving

Each 4 m grass patch fits inside one 24 m road lookup cell. [Ground cover](../ground-cover.js) filters the cell once, allowing for the patch diagonal, the widest 福怡路 planting strip and leaf piles. The game submits only the occupied part of the colour and transform buffers on subsequent updates.

[The comparison](../tools/estate-cover.cjs) runs the old generator from revision `8ae1c91` on the same terrain as the new one. It matched all four arrays in 1,347 patches per profile. For eight views the requested update ranges totalled 3,707,584 bytes in full quality and 244,112 bytes in compact quality. Whole buffers would have totalled 18,240,000 and 1,520,000 bytes respectively. These are calculated upload sizes after initial allocation. GPU driver behaviour and frame rate will vary by device.

## Driving collision cost and passing cars

If **Get in** is still on screen just after the passing car leaves reach and there is no other reachable vehicle, the player stays on foot. The [switch test](../tests/car-entry.cjs) checks that timing window and then takes a moving car with its speed intact. **Drive from here** is the quick start.

Each car checks its centre and both ends. The [clearance code](../drive-clearance.js) remembers the nearest static obstacle distance for each probe. A short move can reuse that distance if the remaining gap exceeds the probe radius and both spatial cells are unchanged. Switching vehicles invalidates all three results. Buses and moving cars still get live checks. A 1.16 m margin keeps walls in range across cell boundaries for the widest body.

[Replaying the same 211,920 probes](../tools/estate-clearance.cjs) gave the same 16,511 contacts with direct and cached checks in each profile. Median batch time over seven alternating warm trials fell from 9.1 to 4.6 ms in Chromium and from 9 to 6 ms in compact WebKit. This measures static collision work with the bus check included. It does not measure frame rate.

Across the [west row](avenue-eight.md), [southern arm](south-avenue.md), [northbound median](northbound-bays.md), [山泉居](shan-west.md) and [福怡路](fuyi-court.md) changes, app plus shared JavaScript grew from 3,118,497 to 3,122,657 bytes gzipped versus `2c65777`. World data stayed at 841,318 bytes gzipped. No new model or image downloads.

| Daytime camera | Full draws before → after | Full triangles before → after | Compact draws before → after | Compact triangles before → after |
| --- | ---: | ---: | ---: | ---: |
| [二街](../index.html#survey/-1189.8/13.5/270/-5/80/2.37) | 466 → 467 | 2,519,218 → 2,504,834 | 182 → 183 | 388,928 → 383,836 |
| [Northbound bays](../index.html#survey/-125/403.5/287/-9/65/1.8) | 939 → 939 | 5,388,963 → 5,294,382 | 354 → 354 | 1,006,297 → 989,627 |
| [Southern mast](../index.html#survey/-152/188/164/12/66/1.73) | 746 → 746 | 5,793,937 → 5,643,653 | 204 → 208 | 398,210 → 400,061 |

The comparison uses the same seed, 1440 × 880 desktop and 390 × 844 compact views. During a compact shadow refresh at the mast the count rose from 811,703 to 820,742 triangles. These views include the ground cover cutouts on the new paving.

## Cost of the Get in prompt

The street HUD needs a yes or no answer. It now stops at the first reachable car and reuses the parked result while the walker turns in place. Moving the walker, changing floors, taking a parked car or leaving a car in the grid invalidates the parked result. Passing traffic can change the label even when the walker is still. A press or tap always checks the current position, facing direction or ray and seat path again. At rest the steering rack advances once per frame, including with the brake held.

[Start at the circle](../index.html#bike/-188.24/53.38/-0.977) to try the middle car. Run [the prompt comparison](../tools/car-prompt.cjs) with the same local server settings as the driving checks. It compares both answers at a point beside each of 8,554 models, including probes on the ground below elevated parking. Both profiles agreed everywhere.

| Median milliseconds per 100,000 checks | Full selection | Prompt |
| --- | ---: | ---: |
| Chromium, standing by the circle | 25 | 1.2 |
| Chromium, cycling through positions | 55.5 | 35.6 |
| Touch WebKit, standing by the circle | 17 | 1 |
| Touch WebKit, cycling through positions | 31 | 20 |

These local timings cover only the lookup. Each case uses seven samples after two warm-ups with alternating order, fixed traffic and a paused animation loop. Timing varies with machine load.

### Grass and leaves along a drive

The [ground cover renderer](../ground-cover.js) checks each group of plants against the camera using its actual positions. Leaves piled along a kerb can extend beyond the four-metre cell that generated them. The bounds include the largest tilted leaf and the wind displacement of the grass tips. The same distance order and capacity limits still decide which plants belong to a street. These plants receive shadows and never cast them.

Turning or opening the lens appends newly revealed groups. Until the next two-metre refresh the game retains the groups already drawn. This costs a few extra triangles during a turn and avoids repeatedly uploading a long row of plants as one edge of the view changes. A first version that repacked every frame increased full-profile upload requests on the west drive from 173,646 rows to 248,266. Appending brought that figure down to 119,644.

Run `node tests/cover-motion.cjs` with the local server to compare 700 camera positions per profile, including a west drive, turn, tilt, pause and park approach. The [trace](../tests/cover-motion.cjs) counts requested matrix and colour rows and the corresponding grass and leaf triangles. It assumes each frame consumes its pending ranges. It does not measure frame rate.

| Profile | Original rows | New rows | Original triangles | New triangles |
| --- | ---: | ---: | ---: | ---: |
| Chromium full | 622,817 | 429,550 | 225,958,456 | 144,449,504 |
| WebKit compact | 27,780 | 13,384 | 11,114,056 | 4,583,760 |

For the pixel comparison, run `RANGE=cover QUALITY=full node tests/traffic-range.cjs` and `WEBKIT=1 RANGE=cover node tests/traffic-range.cjs`. Each camera starts with a narrow lens and widens without moving the player. All 13 views per profile matched the uncropped planting pass pixel for pixel, including the [福怡路 crossing](fuyi-school.md), [迎风中街](breeze-plate.md) and [倚云居](yiyun-street.md). Across the 13 frames the full renderer submitted 785,764 fewer triangles and compact submitted 49,168 fewer. The [canal lamps](club-canal-lights.md), crossing, sign and rendering changes together added 1,341 bytes to the gzip-compressed app and shared chunk. Compressed world data remained at 841,318 bytes.

## Reopening a pickup

[Stand by the red car](../index.html#bike/-1115/651.55/0) on the hillside and press **F** or tap **Get in**. The address changes to [its original bay](../index.html#drive/-1115.000/648.400/3.14159). Reload there to drive the same car in the same direction. The short [Drive link](../index.html#drive) still starts on 学院路.

A driving bookmark records the pickup point. It does not save progress along a drive. Only a reachable parked car within 2 mm of the rounded coordinates qualifies. A passing car, a car moved during the session or an empty bay can reopen on a nearby clear lane with the starter car. Reloading resets traffic and parking.

[The fleet check](../tests/car-bays.cjs) formats and parses each link, then enters through the driver with starter substitution disabled. Both full Chromium and compact touch WebKit matched all 8,491 ground cars with traffic paused. The 63 warehouse roof models were out of reach. [The street check](../tests/street-return.cjs) reloads the hillside link in the browser, exits into the aerial view, returns beside the car and visits two more streets in the same scene. The [Haiqing east drive](haiqing-place.md) is a second place to try switching cars.

### Offline size

For the same ride, the [standalone build](../tools/standalone.py) dropped from 42,965,755 to 33,280,983 bytes (22.5%). It inflates the selected map and models on demand. Images and sound keep their original formats. The [packaging tests](../tests/test_standalone.py) compare every decoded asset against its source. The hosted app and shared chunk together grew by 1,450 bytes gzipped over e543863. Compressed world data stayed at 841,318 bytes. The street and pickup changes reuse the existing scene and add no meshes or textures.

## Picking the visible car

At [the 海晴居 parking row](../index.html#bike/-622.4/251.64/1.57), walk to a door, press **F** or tap **Get in**, drive forward, stop and press **F** again. Walk to the second bay to switch. The first car stays where you left it. Returning to it restores its model, paint and plate. Buses, three static maintenance and shuttle carts and the 63 cars on the inaccessible warehouse roof remain scenery or transit.

A fitted cover can extend beyond the painted body. A click or touch now tests the nearer surface of the cover and body before considering the next bay. The [picking test](../tests/car-access.test.mjs) uses the actual roof triangles, four covers, exposed doors and a second vehicle behind the fabric. The sheet comes off on pickup. In a narrow gap on a phone, the walker fades sooner to leave the door visible.

The [chase camera](../player-drive.js) checks either side of the initial sightline for low branches when entering. If all open angles are leafy, the landscape view starts closer to the rear quarter and eases back as the car moves or the player turns the view. A narrow phone keeps the longer arm to fit the rear bumper. The extra probes run on entry only. [The driving check](../tests/car-entry.cjs) walks to two different cars, stops, swaps and returns, then intercepts a moving car on the same street.

## Distant trees on a drive

Run `node tests/canopy-drive.cjs` with the local source server. An off-scene reference repacks trees at each band change before testing camera visibility. The game waits for the camera and reuses unchanged rows if both bands fully contain the tile. Both paths include the same wall checks. The test compares every visible tree matrix and colour at 41 samples along 138.67 m of 学院路. It measures CPU work on the tree buffers with GL draws disabled.

| Profile | Rows packed before visibility checks and during culling | Rows packed with deferred update | Reduction |
| --- | ---: | ---: | ---: |
| Full Chromium | 502,018 | 110,384 | 78.0% |
| Compact touch WebKit | 241,444 | 31,554 | 86.9% |

Run `RANGE=screens node tests/traffic-range.cjs` and repeat with `WEBKIT=1` for rendered comparisons. Across ten poses per browser, skipping instances hidden by solid walls gave identical pixel values to rendering them. Full Chromium skipped 995,967 triangles and 218 draws across the ten views. Compact WebKit skipped 45,652 triangles and 57 draws. These totals include the existing instance checks as well as the new distant foliage checks. Savings vary with the street and view direction.

### Reusing tree rows within a tile

The next local pass keeps the source index of each packed tree. When the camera turns or the driver crosses a band boundary, unchanged rows stay in the same buffer. A shorter selection can simply lower the instance count. Changes before a pending upload are combined so briefly hiding a tile never loses an earlier edit. An 8-bit subcell number replaces each 16-bit mask. With the row index, a tile of up to 255 trees uses the same typed-array space as before, and tiles of 256 to 65,535 trees use one extra byte per tree.

On the same route, the [comparison](../tests/canopy-drive.cjs) forced the reference to rewrite every selected row. The visible matrices and colours matched at all 41 samples per profile. In compact WebKit, the row ranges marked for update fell from 31,554 to 20,675 (34.5%). Full Chromium went from 110,384 to 68,401 (38.0%). These counts measure requested ranges before batching. They do not measure GPU transfer time or frame rate.

### Shadow draws at street level

The [instance renderer](../instance-view.js) shares one buffer between the camera and the sun. Rows that only cast a shadow come last, so any such row keeps the entire shadow draw. Otherwise the shadow pass stops at the last sphere intersecting the light's view. On phones the scan waits until the shadow map actually refreshes. This preserves the order of visible vehicles and their picking data.

Run `QUALITY=full RANGE=casters node tests/traffic-range.cjs` and `WEBKIT=1 RANGE=casters node tests/traffic-range.cjs`. The reference draws the same shared rows without shortening the shadow pass. All pixels matched in ten views per browser. Across the ten views the full profile saved 80,917 of about 50.6 million submitted triangles and 16 draws. The compact profile saved 1,656 of about 10.7 million triangles, all in the high view. The nine lower phone views showed no triangle savings. [The frustum check](../tests/street-frame.test.mjs) separately compares both passes to Three.js while turning through 48 headings.

### Walking up to a car

The walker first compares squared distances with the radius through the bumper corners. Only nearby vehicles need a rotation into local coordinates. Walls, trees and lamps use the same early rejection before calculating the distance needed to slide along them. The [corner test](../tests/traffic.test.mjs) turns a bus and a car so the corner reaches beyond the vehicle's half-length.

For the comparison with 6bd39a8, each browser ran the two slide functions in the same scene with the same traffic poses. The sample covered ten positions per ground bay, including the centre, doors, a bumper and points outside the body. All 84,910 returned coordinate pairs matched exactly on each profile.

| Profile | Active traffic | Sine and cosine calls before | After | Distance calls using Math.hypot before | After |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium desktop | 30 | 5,549,936 | 131,030 | 813,885 | 66,423 |
| Touch WebKit | 14 | 2,832,816 | 130,760 | 761,342 | 66,446 |

These are operation counts for contact resolution. Frame rate also depends on rendering, traffic and device speed.
