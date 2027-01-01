# 祈福湖 · Island, jetty and recreation grounds

## Evidence and limits

[The project's aerial tracing](../tools/places.py) defines the island, its beach and the clearings on the north and south shores. [The water polygon in the game export](../data/world.json) sets lake level at 18.31 m in game coordinates and excludes the island. [Photo 1](lake-view.md) guided the two shelters visible from the opposite bank. The ground-level uses of several clearings, current condition of the equipment and finishes remain uncertain.

## Island and north bank

Both graphics settings draw [the same recreation areas](../lake-recreation.js). The [island beach](lake-island.md) follows the water cutout and the elevation grid. A line of damp sand runs below the two new parasols. Two roof shapes mark separate shelters among the trees.

A [circular basin](lake-fountain.md) and a curved path replace the tall tiered fountain and coloured domes previously shown on the northwest bank. From [the northern entrance](../index.html#northbank), turn right in the first clearing towards [the three circular canopies](lake-north.md). The narrow terrace follows the shore with a retaining wall under the lower end of the slope.

## South bank

### 环湖西路 parking and walk

Face east at the [middle bays](../index.html#survey/236/800/85/-10/65/2.5) or look [north to the lookout](../index.html#survey/238/822/55/-7/69/2.25). In Baidu's 2 May 2017 sequence, [the north view](https://map.baidu.com/@12616790.30,2610498.10,19z#panoid=09004800121705021605429999B&panotype=street&heading=90&pitch=-12) shows white and silver cars nose-in and nose-out with white stones marking the divides. [The next camera](https://map.baidu.com/@12616791.15,2610489.58,19z#panoid=09004800121705021605417489B&panotype=street&heading=90&pitch=-12) shows a clipped island, red saloon and empty grass blocks. [Farther south](https://map.baidu.com/@12616790.31,2610475.00,19z#panoid=09004800121705021605392329B&panotype=street&heading=90&pitch=-12) a pedestrian and grey path are visible behind the row.

[Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427186) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227776/427185) place short hardstanding beside the road. Exposure dates remain uncertain. The [24 May 2022 Bilibili flight at 01:25–01:34](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=85) helps identify the villa gardens opposite. Trees hide individual bays. I fitted the Baidu sequence to the WGS84 street edge and park entrances using the local camera positions near z 793, 801 and 814 as approximate guides. The seven spaces, two palm beds, 1.64 m rear walk and its sloping returns are estimates. Current occupancy and the ends of the full row remain unknown.

The [model](../lake-grid.js) shifts four existing parked cars, reuses the grass-block tile and originally added 134 triangles before the old kerb and paving are cut. The [checks](../tests/lake-grid.test.mjs) cover beds, grade, car clearance and pedestrian routing. In desktop Chromium and compact touch WebKit, I walked 248.81 m from (243.4, 762.6) behind the bays, out through the empty space at z 802.75, back to the rear walk, south through the ring junction and up path 718 to (255.2, 792.9), then reversed. The largest change in a 0.27 m step was 3.63 cm at the existing ring approach.

Look [south along the bays](../index.html#survey/237.68/799.9/165/-13/77/2.3). In the same 2017 sequence the [south-facing view](https://map.baidu.com/@12616791.15,2610489.58,19z#panoid=09004800121705021605417489B&panotype=street&heading=180&pitch=-18) shows two staggered dark covers across the centre seam. The [reverse angle](https://map.baidu.com/@12616790.31,2610475.00,19z#panoid=09004800121705021605392329B&panotype=street&heading=340&pitch=-20) shows the west kerb inlet and the pattern on a lid. Positions beside the second palm bed and diameters are estimates. The three surfaces reuse the existing iron and kerb materials. Merging straight sections of the rear path saved twelve triangles against six added. At this view desktop Chrome went from 289 to 290 draws and 1,071,489 to 1,071,485 triangles, mobile WebKit from 144 to 145 and 315,013 to 315,009. Both returned zero WebGL errors. The module grew by 254 bytes gzipped.

### West parking to the north canopies

[Face the island between the silver and red cars](../index.html#survey/237/793/106/-10/82/2.1). The [northern Baidu panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021605429999B&from=PC) and [reverse view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021605417489B&from=PC) show the pale stone turning around the greenery. The [other side of the red car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021605417489B&from=PC) shows dot insets continuing along the open bay. [Farther south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021605392329B&from=PC) the grey path emerges beside a white car. All views are from 2 May 2017.

The model now carries the grass grid under both tapered ends and slopes the stone edging into the planting. The island outlines, 87 mm exposed rim and matching treatment of the second bed are estimates. The two beds use the existing materials and palm locations. The row now totals 198 triangles. The [surface test](../tests/lake-grid.test.mjs) samples either side of each of the 16 edges.

The [continuous playthrough](../tests/lake-grid-drive.cjs) starts at the rear walk, takes the red car onto road 621, stops, exits, crosses the empty space and turns at the garden onto path 718. It reaches the [pool](lake-fountain.md) via the grass between the trees, then follows the [north path](lake-north-trail.md) to the canopies. The [aerial south of the pool](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427186) loses the trail under tree cover. The grass crossing is a tested route in the game. Whether a paved connection exists there remains unknown.

### 环湖西路 and the circular garden

From [the west kerb](../index.html#survey/238/825/92/-5/60/1.65), follow the brick walk between the palms, cross the older path at (251, 824.9) and curve left for the western promenade. The right fork follows the garden down to the south path. The [walk](../lake-ring-walk.js) fills the gap from the road to this junction and carries the same paving through the trees.

Three Baidu panoramas from 2 May 2017 show [the grass-grid parking and palms farther north](https://map.baidu.com/@12616790.31,2610475.0,19z#panoid=09004800121705021605392329B&panotype=street&heading=57&pitch=-8), [globe lamps and low planting](https://map.baidu.com/@12616790.31,2610464.69,19z#panoid=09004800121705021605372109B&panotype=street&heading=90&pitch=-8) and [warm paving with a transverse grey strip](https://map.baidu.com/@12616791.16,2610453.76,19z#panoid=09004800121705021605347539B&panotype=street&heading=90&pitch=-8). [Looking southeast](https://map.baidu.com/@12616791.16,2610453.76,19z#panoid=09004800121705021605347539B&panotype=street&heading=135&pitch=-8) reveals a clipped hedge outside a dark vertical face and a pale level top. This corrects an earlier guess that the diagonal lines inside the circle were planting beds.

The [approach](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427186) and [southern half](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427186) in Esri World Imagery locate the curved path and ring. I compared the [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227776/427186), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427186) and [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227776/427186) Wayback releases. Capture dates remain uncertain.

Projecting the aerial around 113.323° E, 22.9652° N gives a centre near (261, 838), within a metre of the game's existing centre (261.28, 837.42). The Baidu camera positions in local map coordinates appear several metres south of the matching aerial features. The [model](../lake-south.js) anchors the walk to the mapped kerb, path forks and 17.5 m circle. Path widths, lamp positions, the profile of the seven diagonal strips and the 75 cm rise above the centre ground are estimates. The circle's function, current condition and exact extent of the northern parking are unresolved.

#### Crossing the western kerb

On the [90.43 m return walk](../tests/lake-ring-walk.cjs), the east edge of road 621 runs from x 242.166 to 242.158 across the entrance. The paving used to start at x 242.17. A footfall in that narrow gap sampled the high pavement despite the visible kerb cut. Both browsers recorded a 5.81 cm jump on arrival. Moving the western lip to x 242.15 keeps the whole entrance connected to the road. The precise contact height and overlap are model choices.

The [brick surface](../lake-ring-walk.js) now uses shorter panels just after the crest and longer ones on the flatter fork, keeping the transverse strip seen in the 2017 panorama. The approach dropped from 444 to 252 triangles. Sampled deviation from the intended facing above the walk fell from 13.6 mm to under 5.1 mm. Desktop Chromium and touch WebKit completed all 364 steps with a maximum height change of 2.02 cm and no visible lateral drift.

#### Edges of the palm walk

[Look along the north edge](../index.html#survey/239.44/824.99/91/-15/70/1.77). The [close Baidu panel](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021605347539B&from=PC) shows a narrow brown border at the grass, with a darker strip crossing the warm paving. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021605347539B&from=PC) follows that border towards the bend. The [next angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021605372109B&from=PC) distinguishes the pale side path beyond the planting. Widths of 16 cm along the margins and 32 cm across the ramp are estimates. The brick pattern uses the existing paving texture.

Both kerb faces now point into the verges. The [surface test](../tests/lake-ring-walk.test.mjs) checks all 42 side faces against the walk boundary. Only the section between game x = 247 and 256 needs an extra row of points down the middle. This reduces the approach from 252 triangles and 110 floor samples to 220 triangles and 92 samples. A 64-division check of every top triangle kept the maximum error below 5.1 mm. The standalone module grows 224 bytes under Node gzip at level 9.

### Sand court

The [sand clearing](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427187) and [eastern edge](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427188) show a rectangular ochre clearing with a reddish apron and a rounded end on the east. The sand reaches from around x = 340 to 371. A narrower strip connects it to the path on the west. The entrance faces east from the path.

The volleyball lines, post pads and net are estimates. The aerial alone does not establish the use of the clearing. The sagging net and raised ring both stop the bicycle. The promenade rail on the southeast shore moves 4.6 m lakeward beside two projecting terrain ridges and returns to the bank by the red landing.

## The boat landing

The [west tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427189) and [east tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) from Esri World Imagery show the broad diagonal deck, two narrow crosswalks, fingers on both sides and a separate short landing. The image date is unclear. The [coordinate conversion](../lake-pier.js) uses the same projection as the rest of the map. Measure outward from (557, 789) towards the northwest, with positive lateral distances to the northeast.

| Detail | Estimate in game metres |
| --- | --- |
| Raised deck | 5.0 wide, flaring to 6.64, ending at 41.1 |
| Main riding surface | 0.79 above water |
| Crosswalk centres | 16.45 and 36.66 along the deck |
| Finger centres across both walks | −17.80, −12.18, −6.70, 4.40, 9.75, 15.51 |
| Ends of each finger | 4.6 either side of each walk |

Two height samples underneath the deck held grass above water. Lowering them brings water to the end of the flared neck. Five more samples inside the lake, between the deck and the [white railing](../index.html#survey/557.2/786.4/51/-10/65/4.6), carried the lawn up to 14 m past the wall. The [bed adjustment](../lake-pier.js) brings the water back to the stonework and the [level path](../lake-climb.js) stays at its previous height. Adjacent strips of grass now share a common edge around the bends. The coping and square footings at the turns are estimates.

### Walk down to the boats

From the [first break in the rails](../index.html#survey/544.59/778.146/225/-17/60/5.7), turn southwest and walk past the three moorings to the [short landing](../index.html#survey/528.963/793.773/45/-9/66/5.7). Turn around to see the pavilion and the two rows of slips. Follow the crosswalk northeast to reach the other side. The second pair of openings is near the tip of the main deck.

The [13192 tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427190) and [45134 tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227776/427190) put the bright group of boats on the southwest side of the shoreward crossing. The outer row looks empty. [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227776/427190) shows much less activity. All three model boats now use that first crossing. The images establish where the decks meet in plan. The openings, public access, 2.4 m ramp runs and relative heights are game interpretations. Current access and occupancy are unknown.

The [surface calculation](../lake-pier.js) and [plank geometry](../lake-marina.js) use the same ramp profile. Collision segments end at each opening, continue along the pontoon edges and wrap around the short landing. Eight sides per post replace ten. Counting the rails, planks, boats and fittings, the marina falls from 11,092 to 10,468 triangles despite the extra posts.

The [dock circuit](../tests/lake-docks.cjs) covers all four slopes and both ends of the short landing in 282.25 m. The largest height change in a step is 3.38 cm. The [road approach](../tests/lake-plaza-drive.cjs) enters a parked car at the park-side door, turns onto road 5, stops and continues 108.09 m on foot beside the [rounded pool](lake-plaza.md), through the arch and down to the short landing. The largest step is 10.71 cm at the road edge. Both routes passed in desktop Chromium and compact touch WebKit. Moving traffic is paused in the car test.

### Timber at the four ramps

The [landing tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) and [adjoining northern tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427190) show the broad pale jetty and the slender walks branching off it. Plank widths, grain, material and lighting are inferred. See also [the three pedal boats](lake-boats.md).

The boards on those branches now face upward like the fixed deck, with the same grain direction as before. Each of the eight sloping side panels faces out toward the water. The [geometry checks](../tests/lake-recreation.test.mjs) cover the plank normals, both sides of each ramp and the night light channel. The 512 by 256 grain map uses one byte per texel, saving 384 KiB before mipmaps. All 131,072 brightness samples matched the previous map. Colour still comes from individual boards.

The [extended dock circuit](../tests/lake-docks.cjs) now includes the reflecting pool. Desktop Chrome and mobile WebKit covered 339.12 m in 1,307 steps, with a maximum height change of 3.38 cm and no WebGL errors.

### Across the short landing

[Look southwest from the jetty](../index.html#survey/542.787/776.343/207/-10/65/5.907). A triangular patch of grass used to project through the wall towards the nearest moorings. The [terrain correction](../lake-pier.js) lowers one 12 m grid sample behind the wall at (530, 812) and brings two adjacent samples up towards the back of the stonework. Their heights are estimates. The waterline is 18.31 m in game coordinates.

[Wayback 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227776/427190), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427190) and [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227776/427190) show open water between the short landing and the wooded bank. These are edition numbers. The number of occupied berths varies. The trees obscure the jetty in the [first](https://map.baidu.com/@12617203.6,2610492.6,19z#panoid=09004800121705021601101559B&panotype=street&heading=250&pitch=-3) and [next](https://map.baidu.com/@12617207,2610503.5,19z#panoid=09004800121705021601121579B&panotype=street&heading=252&pitch=-3) Baidu views from 2 May 2017. The [Bilibili villa aerial](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=24) does not resolve this shoreline. The three low pedal boats, cleats, lines, deck grain, post caps and lights in [the marina](../lake-marina.js) are illustrative. The hulls extend 24 cm below the water. The two crosswalks and the short landing sit 30 cm lower. Only the narrow fingers beside the boats remain closed to walking.

The [shoreline test](../tests/lake-recreation.test.mjs) checks both faces of the wall. A before and after comparison found identical ground heights at 15,300 points across path 713. In Chromium and touch WebKit the walker crossed the pavilion, reached the end and side rails, followed 713 west and returned to the deck. The largest step was 3.2 cm. This correction adds no geometry or materials.

## Compare the banks

Start [at the west fan](../index.html#westfan), [look across the lake](../index.html#lakelookout) and compare [the island beach](../index.html#islandbeach) and [the twin sails](../index.html#sails). Opposite the [west approach](lake-walk.md), inspect [the plaza](../index.html#lakepool), [the three-arch entrance](../index.html#landingarches), [the return along the pier](../index.html#pierwalk) and [the moorings from above](../index.html#marina). Continue to the [round garden](../index.html#ringgarden), [sand court](../index.html#sandcourt), [northwest basin](../index.html#northbasin) and [north canopies](../index.html#northlanding). These twelve views show the reconstruction. [The original lake view](../index.html#lakeview) follows Photo 1.

From [the plaza](../index.html#lakeplaza), steer along either side of the [pool](lake-plaza.md) and line up with the centre arch. Starting [on the ramp](../index.html#lakepier) puts the bike on that line. Hold W until the rail stops the bike, then S to reverse.

Run `node --test tests/lake*.test.mjs` for geometry, lights and clearances. Run `node tests/lake-pier.cjs` with Playwright and the local server for the ride, rail stops and reverse in both graphics settings. `RIDE_URL` can also point to the standalone file.

## The twin sails walk

[Start beside 环湖南路](../index.html#sailwalk) opposite the end of road 331. Pedal north through the [paired square piers](lake-sail-gate.md). The path passes a crossing beside the sand court, widens into a forecourt under the trees and descends to the rail. [The view from the lake](../index.html#sails) returns to this ride.

The May 2017 Baidu views from [the junction](https://map.baidu.com/@12616951.83,2610407.48,19z#panoid=09004800121705021557401509B&panotype=street&heading=0&pitch=0), [the west](https://map.baidu.com/@12616942.88,2610407.53,19z#panoid=09004800121705021557381989B&panotype=street&heading=34&pitch=0) and [the east](https://map.baidu.com/@12616961.66,2610407.9,19z#panoid=09004800121705021557426629B&panotype=street&heading=326&pitch=0) show an open paved entrance with tall pale columns, broad capitals, two blue bins and palms behind clipped planting. The path continues under the trees. Esri World Imagery shows [the white canopy](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427188) and [the path east of the court](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427188). [Photo 1](lake-view.md) shows the lower stone courses and repeated light piers beneath two uneven peaks.

The [model](../lake-sails.js) keeps both peak positions. The rail and paving rise with the bank behind the masts. This keeps the rear part of the terrace clear of the terrain. The upper deck sits 79 cm above water and meets the walk at z = 807.25. The width under the trees, individual columns, spreaders, flagstones, railing details, grades and evening lighting are estimates. The ride is a game route. The photographs do not establish access rules or present-day conditions.

Run `node --test tests/lake-sails.test.mjs tests/lake-view.test.mjs tests/lake-bank.test.mjs` for the ride line, entrance, water boundary, materials and fit to the photo. In both graphics modes a straight ride reached (384, 799.845) after 64.44 m and stopped at the rail.

On full Chromium at 960 × 540 with a fresh shadow pass, the second view at (236, 800) fell from 4,126,624 to 4,125,700 triangles at 752 calls. The next view from (238, 814) fell by 2,200 at 1,354 calls. The first view varied across loads even after 60 simulation ticks. At (237, 793) it increased by 110,462 triangles with 18 fewer calls, including differences in instance draws. No frame rate gain is assumed.

## Walking map and street handoff

The [map](../map-snapshot.js) reuses surveyed paths 713 and 718 for the east and west banks. The [connecting lines](../tools/pages/lake-links.mjs) follow the existing game surfaces at the [shelter](lake-north-trail.md), [north pool](lake-fountain.md), [gallery](lake-gallery.md), [plaza](lake-plaza.md) and docks. The short landing joins the first floating dock. The narrow mooring fingers remain outside the walking surface.

The sand outline follows the south clearing. The volleyball fittings, the lines of travel around the net, the crossing under the pavilion and the last few metres under the north shelter are inferred. Path widths and start offsets reflect game clearance. The grove path stops at the taper because the connection through the trees to 718 is uncertain.

Run `node --test tests/lake-links.test.mjs` for map movement, search and bookmark checks. With the local source server running, `node tests/lake-links.cjs` checks landings and the HUD after successive jumps in both browser profiles.

### Rotating minimap

The walking map and minimap use the same [north bank](../lake-north-links.js), [south bank](../lake-south-links.js) and [dock](../lake-dock-links.js) lines. At phone scale the paths use wider strokes so the loop around the net, the two pool aisles and the landing remain visible. The water follows the existing rim. These display widths do not change clearance in the game.

The minimap caches nearby strokes in 144 m tiles. Its road search samples alternate cells of the padded road index, including the outer rows and columns. Run `node --test tests/garden-mini.test.mjs tests/mini-paths.test.mjs` to check the paths, layer order and coverage against a full grid scan.

### Finding the pool and jetty on foot

[Start at the reflecting pool](../index.html#lakeplaza). The plaza keeps its landmark name 水池广场. Walk down either side of the pool and the caption changes to 池畔步道 (Poolside walk), matching the [mapped route](../lake-dock-links.js). The two strips extend a metre either side of the walking lines to allow for steering. The strip widths and the changeover at the centre arch are gameplay choices based on the [plaza layout](lake-plaza.md).

The [boat landing bookmark](../index.html#lakepier) still opens at 游船码头. Beyond the wide landing the Chinese caption changes to 栈桥步道 along the fixed jetty. The English map calls this Boat jetty. Descend either ramp for 游船泊位 (Boat slips).

The [arrival check](../tests/lake-links.cjs) searches all 17 named lake walks in both languages and compares their map positions and captions with the street scene. The [dock walk](../tests/lake-docks.cjs) follows both floating walks, comes back under the arch and circles the pool without resetting the player.
