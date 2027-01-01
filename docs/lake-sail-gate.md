# The park entrance opposite 倚湖湾 6座

[Look north across 环湖南路](../index.html#survey/384/870.6/0/-5/67/2.45) from the [road 331 junction](yihu-pair.md). The two paved approaches meet at the roadside. Follow the pink paving between the pairs of square piers, pass the opening to the sand court and continue to the [twin sails](lake-recreation.md#the-twin-sails-walk). The three globe lamps also show from the [eastern approach](../index.html#survey/393.5/870/314/-5/61/2.34).

## What changed with the closer views

Baidu photographed this section on 2 May 2017. At overview resolution the vertical stone insets resembled separate round shafts. The [western angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021557381989B&from=PC) reveals two faces on a single square pier. The [eastern angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800121705021557426629B&from=PC) shows the second lamp on the east pier, the low connecting plinth and [both wheeled bins](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021557426629B&from=PC). The [centre view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) puts them outside the gate on its eastern edge. Only the large 2 on the west lawn notice is clear.

The [24 May 2022 flight at 01:00](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=60) and neighbouring frames at 00:59–01:03 show the small white roof against the tree line below the towers. The [sand court](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427187) and [path to its east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227777/427188) locate the walk in the estate. Tree crowns conceal the threshold and details of the inner junction. The Wayback number is a release identifier.

The BD-09 Mercator cameras project to about (376.15, 876.48), (384.39, 876.52) and (393.43, 876.13). The mapped street meets 331 at (384, 870.2), about six metres north. The gate follows that junction. The 6.66 m pier spacing across the opening, 3 m separation front to back, lamp height, tile courses, hedge height, bin colours and night lighting are estimates.

## Fountain bearings and walking gaps

The [tiered fountain](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021557401509B&from=PC) reappears from the [west](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021557381989B&from=PC) and [east](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021557426629B&from=PC). The bowl falls near horizontal tile coordinates 8.21, 8.98 and 7.60 respectively in the 16-column panorama. Comparing the three lines of sight and allowing for the street offset places the bowl roughly around (387, 840), with several metres of uncertainty. The pavement meets the cross path between z 840 and 843. The direct route needs clearance at x 383.35, 384 and 384.65, with 60 cm clearance to fixed objects. The eastern branch runs from x 387.04 to 396.

## Checks and cost

A generated bench previously occupied the threshold. The seeded mahjong table and stools now sit on the lawn west of the gate, away from the path. This is a game placement. Its discovery ID and collection radius remain unchanged.

[Checks](../tests/lake-sails.test.mjs) cover the four piers, shared bases, bins, table and the whole walk to the rail. Chromium and touch WebKit walked 161.6 m from road 331 at (384, 881) to (384, 800.2) and back, with no drift and a maximum single step of 6.05 cm. The entrance uses 1,340 triangles including the hedges, down from 1,620. It reuses the existing stone, paving, foliage and lamp materials.

The [fountain placement and dimensions](lake-sail-fountain.md) keep both approaches open. An additional 203.6 m check on desktop and touch WebKit started on 331, went to the rail and back, and took the side branch in each direction.

## Lantern cages and drain at the eastern pier

Look up at the dark ribs below the lamp's equator in the [west view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021557381989B&from=PC), then check the two brackets in the [east view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800121705021557426629B&from=PC). The [centre view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) shows a wheel on the right and a small rectangular grate beside it. The [lower east panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021557426629B&from=PC) puts both lids against the connecting wall. The reconstruction estimates four straps per lamp, a 38 × 40 cm drain and eight bars. The clearer wheel informed the orientation of both bins. Their current locations are unconfirmed.

The [gate](../lake-sail-gate.js) now uses continuous bands for the lantern glass and frame. Removing concealed cylinder ends saves 96 triangles. The flush drain adds 20. Including all boxes, cylinders and mesh faces, the gate alone went from 1,224 to 1,148 triangles. The module grew by 596 bytes under gzip. The [tests](../tests/lake-sails.test.mjs) keep the deck budget separate and verify the drain height and gap to the wheels. Desktop Chromium and touch WebKit both walked 185.44 m from road 331 to the rail via the east branch and back. The largest single change in height was 6.05 cm.

At 960 × 540, full Chromium drew the east approach in 1,777 calls, up from 1,775. The first comparison saved 152 triangles. A repeat after other lake edits saved 356 against the same baseline. These counts include the surrounding neighbourhood and shadows.

## West inlet on the brick crossing

[Look towards the western pier](../index.html#survey/382/869/350/-26/62/2.34). In the [lower western panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021557381989B&from=PC) a rectangular grate sits within the bricks along the gutter. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800121705021557381989B&from=PC) shows the bins across the entrance and the [central camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021557401509B&from=PC) confirms the raised threshold. These 2 May 2017 views distinguish the west inlet from the smaller grate on the paving beside the bins. The 85 × 55 cm opening and offset from the pier are estimates.

A single face uses the existing kerb shader for the slots. The gate now uses 1,150 source triangles. In the linked view, the rendered count rose by six triangles at unchanged draw counts of 1,856 on desktop and 803 on mobile. Chromium and touch WebKit both walked 163.70 m from road 331 over the inlet, through the gate to the rail and back. The highest step was 6.67 cm.

## Number 2 on the west lawn

[Face the hedge from 环湖南路](../index.html#survey/376.58/866.26/17/-5/55/1.56). The [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557381989B&from=PC) from 2 May 2017 shows a single pole, thin pale border, dark green panel and a large 2. The [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021557401509B&from=PC) looks back past the pier. The palm crosses to the other side of the sign in this view. This places the sign closer to the road than the palm. The model reuses the nearest palm within the hedge.

The bearings are about 6° and −43° relative to the centre of the panorama, from tile positions 8.26 and 6.08. They intersect near (377, 869) before the local street correction described above. The [panel](../lake-sails.js) sits at (377, 862.52). Its dimensions of 53 × 41 cm and height are estimates. The small print is schematic. The images do not establish a current route or stop name.

The [walk test](../tests/lake-sail-notice.cjs) follows the sidewalk west, returns to the opening and walks through to the deck. Both desktop Chromium and compact WebKit covered 77.48 m without drifting, with a maximum step of 4.43 cm and no WebGL errors. In the linked view the notice adds 74 triangles with no extra draw calls. The compact view faces 10° at −4° pitch.

## Bin profiles beside the eastern pier

[Face the bins from the kerb](../index.html#survey/387.42/865.13/20/-23/52/1.59). The [centre photograph](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) shows the lid rising above a projecting rim and the wheel beside the drain. The [east angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021557426629B&from=PC) separates the two tapered bodies. The model estimates the flare, bevel and 8.2 cm wheel radius. It repeats the visible wheel on the hidden side of each bin.

The [geometry test](../tests/lake-sail-gate.test.mjs) checks the lid widths, wheel contact and winding. The two bins use 208 vertices and 136 triangles, down from 288 and 144. The gate now totals 1,142 triangles. Its minified module grew by 308 bytes under gzip -9, with no new assets. Both Chromium and mobile WebKit walked east from the sailwalk start to (388.7, 864.28), returned to the opening and went north to (384, 801) and back. The 135.96 m round trip had no drift or WebGL errors and a maximum height change of 4.44 cm.
