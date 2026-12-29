# Switching cars in Qifu

Start in [海晴居](../index.html#bike/-622.4/251.64/1.57) and walk east to the grass parking grid. Face a car and press **F** or tap **Get in**. Pull out, stop, get out and walk north along the same row to try another. The first stays where you left it. Changes last until you reload the game.

## What changes hands

* [Selection](../car-access.js) reads four corners of the existing 8 m collision grid and the small traffic pool. The interaction radius is 3.9 m from the car centre. Proximity to the body and the direction the walker faces help choose between neighbours. A wall or a different floor can rule out a car. The last car still has the older 8 m return shortcut when no closer car qualifies.
* A parked car leaves the obstacle cells and every render distance band, including the overhead view. A moving car transfers its current position, heading and speed. The traffic slot respawns away from the player. The entry camera looks for a clear rear angle when a tree is behind the bay.
* The [player model](../player-car.js) reuses the body geometry, paint and original plate calculation. The eight standard bodies have rolling wheels. Nine locally modelled vehicle types have merged wheels that stay fixed relative to the body. Their separate lamp finishes respond to the controls. Fitted covers are left off once the car is driven. Buses and scooters have separate controllers. The 63 display cars on the inaccessible warehouse roof are outside pedestrian reach.
* [Driving](../player-drive.js) allows a short manoeuvre around the starting bay before returning to the road limits. Buildings, vehicle collisions, water and walls still apply. On switching, the previous car becomes a parked obstacle and can be selected again. The starter car remains available via **Drive** away from other vehicles.

## Parking corrections

The [钟福广场 undercroft](zhongfu-deck.md) uses the actual columns, stairs and west building for contact. The old market boundary enclosed 50 ground-level spaces. At 福怡路 the mast hedge ends clear of the last painted bay. Five doubled-up cars at intersecting rows have been removed without reshuffling makes or paint. Ten full-detail benches or bin pairs occupied parts of parking spaces. They now stay out of those spaces. A tree at the western bend and a parked car on the 福华路 service side moved less than a metre for clearance.

The [January 2021 福华路 panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261342316465A&from=PC) and adjacent tiles show an aisle behind cars facing the palms. The [angled bays and fence return](../fuhua-crossing.js) estimate the fit between the island and the service lane. The [turn test](../tests/fuhua-junction.test.mjs) checks the route out.

## Cost and verification

The app and shared module together grew from 3,100,125 to 3,104,783 bytes gzipped. World data stayed at 841,318 bytes gzipped. No new models or textures are downloaded. Standard cars left after a switch share parked geometry in batches of 16. A walk without car changes allocates none of these batches.

On a constant-width road, the distance to the lane edge bounds how far each body probe can move before needing another road lookup. The [repeatable cornering test](../tests/car-access.test.mjs) compared 106 calls to 995 on the direct path with identical final car state. Variable-width segments keep direct checks. Stationary vehicles reuse their wheel support heights. See [street rendering measurements](render-submissions.md#wall-tests-for-large-street-views) for the separate visibility improvement.

With Playwright and a local source server, set `RIDE_URL` and `CHROMIUM_PATH`. Run these from the repository root.

* `node tests/car-bays.cjs` checks both profiles. In each, 8,490 cars had a selectable approach, a safe exit and at least 0.5 m of straight movement in one direction with traffic paused. Five had less than 0.7 m and need manoeuvring. A complete route from each bay to the road network remains unverified.
* `node tests/car-entry.cjs` and `WEBKIT=1 node tests/car-entry.cjs` exercise keyboard and touch. Each walked between two cars, pulled out 5 m, checked an approaching car stopped 6 m away, returned to the first car, then took over a moving car at 2.28 m/s. Traffic was staged on the same street.
* `QUALITY=full node tests/driving.cjs` and `WEBKIT=1 node tests/driving.cjs` check driving, Gate 5, walking into 105 and returning to reverse out.
