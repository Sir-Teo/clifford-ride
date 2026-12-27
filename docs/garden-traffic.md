# The turn into 绿怡花园十八街

In [the panorama](../index.html#pan18), compare the supplied 6-34395.mov with these three moments. The same vehicles and posts are visible from [the balcony](../index.html#terrace). The source clip and photographs stay outside the game.

* **Opening.** The white saloon has a smoked light bar that dips towards the registration recess, a curved hatch seam and paired oval exhaust outlets. The two traffic discs stand on a green pole. The arrow has a long stem and notches under the head. The small badge shapes on the saloon are estimates. The lettering and exact variant are uncertain.
* **6.4 seconds.** The G9 has a broad satin rear pillar, bright split spokes, a narrow strip over the side glass and a much darker sill insert. The [car model](../garden-4x4.js) adds sidewall ribs, window trim and recessed rear lamp rings. The refreshed [street panoramas](../tex/garden-street.webp) sample the lane at the three parked SUV positions, with the sky and moving traffic excluded. Their apparent height on the side glass and the dust colour on the tyres are estimates.
* **8.62 seconds.** The blue panel above the roof reads 绿怡花园十八街. The game spaces the seven characters independently and retains the earlier pinyin transcription. The second pair of discs turns roughly seven degrees toward the corner to fit its apparent width. Both pairs have rolled edges and rounded uprights. The near scooter has a drilled front brake disc and a hat with narrow woven bands. The fold, fairing and wheel hardware are interpretations.

## Last three seconds of the turn

From the [corner](../index.html#suvturn), the chrome pillar, rear hub and upper rear lamp move across the phone frame at different speeds. For this pass the G9 moved 3.7 cm east and about 9 cm towards the lane centre. The wheels follow the same tyre contact planes used for parking. The broader post moved towards the tail, the recesses behind the spokes are darker and the slim black band continues between the lights. The [westbound start](../index.html#turn18) looks down the lane from the same corner as the recording.

The [projection check](../tests/garden-cars.test.mjs) samples those three features at nine hand-marked positions across frames 167, 185, 204 and 245. At 720 × 1280 the mean distance between measured and projected points fell from 34.5 pixels in the earlier layout to 31.8 pixels. The largest distance fell from 67.9 to 47.1 pixels. These marks informed the fit. The hub is still high late in the turn and the first glimpse of the rear lamp comes later than in the video. The independent 53 marks on the road furniture still use the original pan.

[Street reflections](../garden-cars.js) now account for the distance from the middle of the vehicle to each point on the glass, painted body and trim. The shader traces a reflected ray to an approximate box around the parking space and samples the local panorama in that direction. Pale sky shows through gaps in the tree canopy. The window and the polished pillar use different tints. The box and individual highlights are estimates. All three street panoramas and the view from the sliding window were captured in the game.

## Looking out through the rail

The supplied 1280 × 720 balcony photograph shows a small two-wheeler between the gate and the SUV. The game uses a pair of parked scooters with a rear carrier on the nearer one. The second scooter, carrier shape and their exact orientation are less certain where trees obscure the scene. The service lane retains a grey vehicle beyond the white car. Its position, paint and the gap to the QX80 are estimated from the photograph and the existing [verge measurements](luyi-verge.md). In the 1280 × 720 terrace view, the no-entry disc projects near (804, 268) above the blue street panel. The camera is fixed by the tiled piers and the railing. The row of cars remains about 35–45 pixels farther right and 20–25 pixels higher than in the photograph. Moving the vehicles laterally to match this one view would put them in the 5.5 m travel lane. They keep their positions in all views.

The four main views of No. 2 use independent estimates of daylight. In the wide view looking out through the railing the car and the front tyre catch the sun while the near hedge is shaded. The paving darkens beneath the canopy at the gate. Wider hanging leaves on the tree by the white saloon extend towards the sign over the roadway, sharing the same geometry in the timed turn.

The saloon and the G9 use [fictional plate designs](plates.md) from the existing fleet sheet. Both ends of the G9 use the same green tile. If the detailed fleet is unavailable the panels retain their plain colours. No registration was transcribed from the footage.

Run `node --test tests/garden-{traffic,lane,cars,4x4}.test.mjs tests/luyi-verge.test.mjs` to check the wheel contacts, scooter and carrier clearance, plate orientation, sign projections and separation of parked vehicles.
