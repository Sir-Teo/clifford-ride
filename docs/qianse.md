# 千色园 · The garden west of 绿怡花园

[Look down at the plaza](https://teozeng.dev/clifford-ride/#qianse). The long garden separates 绿怡东路 on the west from the narrow lane along 绿怡花园 on the east. The round paving lies just south of the axis of 绿怡花园十二街. In the [map export](../data/world.json) these are area 135 and roads 580, 626 and 633. The 千色园 place label marks the park near the plaza.

Choose **Qianse Garden** at the start to [ride to the tortoise and rabbit](../index.html#parkride). The photographer confirmed that the figures are in 千色园. The [street views and measured bearings](park-walk.md#locating-the-court-on-绿怡东路) put them in the northern grove by 绿怡十七街. The path to the plaza includes an estimated connection under the trees. The [brick walk](../index.html#brickride) has its own start.

## Locating the centre

Compare the western arc and the group of trees that conceals the eastern edge in three Esri World Imagery Wayback releases. [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427184) shows the centre most clearly. [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427184) shows the fan of paving to the north. [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427184) confirms the dark crescent and narrow outer walk.

At zoom 19, tile column 427184 and row 227761, the centre falls near pixel (73, 145) from the top left in release 13192. With the [export projection](../tools/prep.py) that is approximately (120, −257) metres. Each pixel covers about 0.27 m. The central ring measures roughly 21 pixels across and the main court roughly 70 pixels. Registration varies between releases by several pixels.

The [plaza](../qianse.js) follows the ground slope. Its central inlay, ring courses and outer walks share edges in the existing paving mesh. The two sides of the [west entrance](../qianse-court.js) are visible from [the north](https://map.baidu.com/@12616638.93,2611635.66,19z#panoid=09004800011705030938327369B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) and [the south](https://map.baidu.com/@12616639.78,2611627.75,19z#panoid=09004800011705030938313789B&panotype=street&heading=83&pitch=0&l=19&tn=B_NORMAL_MAP) in the May 2017 Baidu survey. These images resolve the dark western strip into an open arcade with seven round columns, a rain-stained curved parapet, palm clusters and contrasting waste bins. Five tiers of seats curve behind the centre inlay. The small landscape is a new illustration based on the colours and large shapes visible in the distance. The depth of the arc, number of risers, foliage positions and column profiles are estimates. Compare the [game view through the pillars](../index.html#survey/98.7/-259.3/89/0/54/2.42).

The [grove](../qianse-grove.js) leaves the western crescent and stone centre open. The tree heights, hedge profile, warm stone colours, central pattern and shape under the canopy are estimates. The [historical facilities guide](https://holiday.lifeabc.com/joo/index.php?Itemid=24&id=11&lang=zh&option=com_content&view=article) describes attractions throughout 千色園 but gives no reliable present-day positions for them.

Run `node --test tests/qianse*.test.mjs` to check registration, clearances, terrain fit and triangle orientation.

## 绿怡东路

The [west wall](../qianse-edge.js) follows road 580. Two recesses interrupt the tiled face, one with [a five-globe lamp and striped crossing](https://map.baidu.com/@12616639.7,2611803.38,19z#panoid=09004800011705030938597409B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) and another with [two scooters and a bin](https://map.baidu.com/@12616639.73,2611753.63,19z#panoid=09004800011705030938519199B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP). The [pale shelter](https://map.baidu.com/@12616639.72,2611715.3,19z#panoid=09004800011705030938453669B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) stands behind a continuous tiled wall. Reach the photographed animals via the opening south of the [north gate](luyi-gate.md). The [lattice entrance](https://map.baidu.com/@12616640.69,2611531.09,19z#panoid=09004800011705030938157569B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) has a circular seat around a tree, opening out between beds. The wall height, level changes and spacing of light clusters are estimates from May 2017.

The three [pitched garden shelters](qianse-frames.md) follow the ribs, dark gables and projecting roofs above the wall. The main path passes east of the two longer ones and the southern shelter stands inside the brick loop.

Compare the game views of the [scooter bay](../index.html#survey/98.7/-368/91/-2/65/2.42) and [lattice](../index.html#survey/98.7/-162/90/0/64/2.42).

The [southern play terrace](../index.html#survey/107.65/45.25/84/4/62/2.32) has a low stone seat under a tall cream arch, with a smaller green arch on either side. A yellow bin stands at the foot of the stair to the north. The [three camera views and position estimates](qianse-slide.md) document the slide, climbing frame, landing and planted edge. The exact stair count, upper return and the rocker spring are inferred.

Opposite 绿怡三街, a zebra leads through the wall to the [rock cascade](qianse-cascade.md). A narrow stair climbs beside the curved rail to a landing above eight broad tiled courses. The 2017 photographs show the stones and screen from three angles. The step count and back of the raised garden are estimates.

## Mushroom roofs beside the arcade

The 3 May 2017 Baidu survey shows pale, round walls with red roofs and cream spots on **both** sides of the seven-column entrance. Both sit on raised ground behind a band of square tiles over rounded fieldstones. Compare the [view south from the booth](https://map.baidu.com/@12616639.77,2611648.87,19z#panoid=09004800011705030938349269B&panotype=street&heading=164&pitch=6&l=19&tn=B_NORMAL_MAP) with the [view north over the arcade](https://map.baidu.com/@12616640.64,2611620.71,19z#panoid=09004800011705030938301969B&panotype=street&heading=32&pitch=6&l=19&tn=B_NORMAL_MAP). The [opposite angle](https://map.baidu.com/@12616640.64,2611612.04,19z#panoid=09004800011705030938288039B&panotype=street&heading=68&pitch=4&l=19&tn=B_NORMAL_MAP) shows the bicycle and the upper lip of the southern wall.

- The south roof is the small spotted disc near the bottom of [Esri Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427184). The game places its centre at (112.33, −239.03). The view through the palms resolves a square window and taller dark opening.
- The north roof is obscured from above. The views from the court and farther south put it behind the stepped north wall. The estimated centre (114.78, −276.44) leaves the fan of paving and the garden walk clear. Intersecting the sightlines to the partly hidden roof can put it several metres farther east, on the walk itself. The exact setback is uncertain.
- The cream booth has two front panes, a side door and a small red light. [This close view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030938349269B&from=PC) shows its lower panels. A red and white parasol and scooter stand between the booth and the parcel lockers. These and the [red bicycle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030938288039B&from=PC) represent that survey date. Their continued presence is unknown.

The [model](../qianse-mushrooms.js) estimates the roof diameters at 5.38 and 5.58 m, with raised decks about 4 m above the street. The rear returns, openings away from the cameras, masonry pattern, spot arrangement and planting are inferred. The wider paving meets the existing footway at each recess. The road, crossing, route and inner court remain unchanged. Compare the game views of the [booth and parasol](../index.html#survey/97.3/-271.85/107/1/69/2.32) and [two roofs](../index.html#survey/98.1/-237.78/68/5/68/2.32).

## Northern zebra and signpost

Northbound on 绿怡东路, the [May 2017 view from the parked van](https://map.baidu.com/@12616638.77,2611909.92,19z#panoid=09004800011705030939154839B&panotype=street&heading=61&pitch=-2&l=19&tn=B_NORMAL_MAP) shows the 20 km/h disc above a crossed horn and the blue adult and child. A second [view from the south](https://map.baidu.com/@12616638.78,2611898.81,19z#panoid=09004800011705030939135939B&panotype=street&heading=27&pitch=0&l=19&tn=B_NORMAL_MAP) shows their position relative to the crossing, the houses opposite and the distant gate. The model places the shared green post at (105.21, −515.94). Three discs about 66 cm wide face approaching traffic. Heights and angle are estimated.

On the park side opposite path 575, the zebra at 613.79 m reaches a [pink-tiled recess](https://map.baidu.com/@12616638.77,2611916.61,19z#panoid=09004800011705030939167949B&panotype=street&heading=83&pitch=-6&l=19&tn=B_NORMAL_MAP). The [wall and plaque](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030939167949B&from=PC) close the back. Two short returns meet the hedge wall. Small bands on the green plaque stand in for text that is too small to resolve. The dark cover and navy bin follow the views from each side. Their exact shapes and the 7.14 × 1.55 m recess are estimates. The [five-globe lamp](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030939206369B&from=PC) is farther north, beside the playground.

Inspect the game’s [three discs](../index.html#survey/102.79/-512.4/28/3/63/1.75) and [rear wall](../index.html#survey/104.7/-520.9/81/-12/70/1.72). The [recess tests](../tests/qianse-recess.test.mjs) check clearance across the crossing, on the footway and inside the recess. The surfaces remain inside 祈福新邨, more than 380 m from the boundary and south of the internal barrier.

## Daytime garden walks

[Look across the inlay](../index.html#survey/109.5/-258.3/84/-6/72/1.75). Two residents follow adjacent rings on the flat stone court at a shared angular speed. The [shop passage](qianse-mart.md#a-passage-into-the-garden) has a separate visitor who turns within the paved opening. The [May 2017 view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030938397699B&from=PC) shows a person in the gap beside the tiled wall. The court pair, pace, clothing, schedule and paths are illustrative. No real person is modelled.

[Route checks](../tests/qianse-people.test.mjs) cover both turns and the pair's 96 cm spacing. The [player walk](../tests/qianse-people.cjs) covers 75.76 m from the street through the passage to the court. The same walker completed it in Chromium and touch WebKit. The close view above added two calls in each profile, with 2,298 extra triangles on compact and 4,432 on full. All three residents share the existing animated models.

## Walking map and entrances

The [walking map](../qianse-paths.js) follows the garden side of [绿怡东路](luyi-east-parking.md) from the play terraces to the northern gate. The line is sampled from the existing pavement in half-metre steps at build time. Only the bends and ends are stored. Small deviations beside the lamps, gatepost and railing ends allow for the player's landing clearance. The garden uses the street pavement between disconnected entrances. There is no assumed shortcut through the planted sections.

The [animal court and brick walk](park-walk.md) continue past the [mart passage](qianse-mart.md) into the north fan of the round plaza. The west approach threads the gap between the third and fourth columns from the north. The ring follows the 7.55 m stone course. Farther south, the paths reach the [woodland seat](qianse-rest.md), [rock garden stairs](qianse-cascade.md), [slide](qianse-slide.md) and [sun arch](qianse-sun.md).

These are routes through the model. The clear widths, search stops, stair markings and connections obscured by trees are estimates. The map uses a single symbol for a group of steps. The 3D walk retains each individual tread. The east pavement shares the road line at minimap scale.

Run `node --test tests/qianse-paths.test.mjs tests/garden-mini.test.mjs` for the map and `node tests/qianse-paths.cjs` against the local source server for the desktop and mobile clearance, landing and location checks.

The [street views](luyi-east-parking.md) and [garden frames](qianse-frames.md) inform three entrances. The pink tile alcove and four-step recess end at their rear walls. The lattice gate opens onto a loop with a short link between the two tree seats. Reach the three shelters from the inner garden walk. The clear widths and short grass approaches from the [animal trail](park-walk.md) to the two small spotted roofs are inferred.

The plan marks all four spotted roofs at their model positions. At the two larger roofs by the round plaza, the striped parasol and red bicycle stops face street-level landmarks from below the retaining walls. These are viewing points. The routes do not climb onto the terraces.

### Bicycle at the southern wall

The [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030938288039B&from=PC) and [next camera looking back](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030938301969B&from=PC) show a bright front rim, a red rear rim, a low curved silver frame, a red basket and a long rear mudguard. The lean, spoke count, grip bends, basket wires and pedal positions are estimates. The wheels use continuous strips in the existing close-range metal batch.

The [booth and scooter bay](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030938349269B&from=PC) and bicycle view both show warm fan paving against straight grey pavement slabs. The model estimates the fan spacing and color mix. Both recesses share a strip of the existing fieldstone texture. The walking surface and parked vehicles follow the paving height, 18 mm above the street pavement to prevent overlapping surfaces.
