# 绿怡东路 · 千色园旁的便利店

Look east from 绿怡东路 just north of the side road between 十一街 and 十二街. The [store](../qianse-mart.js) is on the west side of the park. The figure court lies farther into the trees. The commercial frontage and the wooded path have separate entrances.

On 3 May 2017, Baidu captured the [north approach](https://map.baidu.com/@12616640.60,2611679.09,19z#panoid=09004800011705030938397699B&panotype=street&heading=106&pitch=0&l=19&tn=B_NORMAL_MAP) and the [south approach](https://map.baidu.com/@12616640.60,2611666.36,19z#panoid=09004800011705030938377389B&panotype=street&heading=54&pitch=0&l=19&tn=B_NORMAL_MAP). Both show a pale tiled single-storey shop with a red hipped roof, an open door near the north corner, dark glazing and a blue stripe. The sign reads 便利店 and PRIME MART. The small coloured marks at the top of the sign are indistinct.

The [five globes, blue bin, two children's machines and orange lockers](../qianse-stoop.js) appear from different angles in these views. The model estimates the frontage at 7.56 m, fits the steps to the existing pavement, and sets the parked scooters just off the kerb. The shelf stock, bodywork and positions of the smaller fittings are interpretations. The two street views do not establish the current tenant or the condition of the site today.

The store uses the same geometry in both graphics modes. The tests in [qianse-mart.test.mjs](../tests/qianse-mart.test.mjs) check the collision boundaries, window and parcel door counts, globe lighting and space between the scooter row and the travel lane.

## A passage into the garden

[Look east between the wall and the shop](../index.html#survey/103.55/-292.72/90/-5/67/1.66). Walk past the side windows to meet the brick path and turn right towards the plaza. On the way back, stop beside the blue bin and [look over the planter](../index.html#survey/106.8/-292.68/28/3/62/1.7). At the shop, approach from the street to climb the two tiled treads and reach the red mat. The entrance gives a view of the shelves. The interior stays closed.

Three Baidu positions from 3 May 2017 show the turn. [From farther north](https://map.baidu.com/@12616640,2611691.68,19z#panoid=09004800011705030938417419B&panotype=street&heading=140), pale uprights and dark slats rise above the tiled garden wall. [The next position](https://map.baidu.com/@12616640.60,2611679.09,19z#panoid=09004800011705030938397699B&panotype=street&heading=102) shows the gap, tan paving and a person beside the shop. [The reverse view](https://map.baidu.com/@12616640.60,2611666.36,19z#panoid=09004800011705030938377389B&panotype=street&heading=43) separates the shop landing from the lower walk. The coordinates in the links use Baidu's projection. I aligned the model to the game kerb, shop corners and north wall. The slat count, dimensions and the continuation under the trees are estimates. The game carries the 1.7 m opening east for 14.52 m to the [existing park walk](park-walk.md). The final stretch is hidden in the photos. No terrain elevations were changed.

In both profiles the previous collision boundary stopped a walker at x = 104.475, short of the treads. The new boundaries follow the glass, door leaf and two rides. A separate planting adjustment clears the wall, shelter and side path. The [tests](../tests/qianse-mart.test.mjs) check both 158 mm risers, the landing, the open approach and the join to the garden.

A full Chromium and compact touch WebKit walk went from the parcel bank into the garden, back to the mat and windows and down to the street. Both kept the same walker without WebGL errors. The largest change per tick fell from 19.5 cm at the edge of the pavement to 15.1 cm on the steps. The paving and shelter add 348 triangles and the district module grew by 1,020 bytes gzip. At (112, −292.73) the complete scene submitted 1.54M triangles in 494 calls on compact and 8.67M in 1,281 calls on full.

## At the north wall

[Look towards the bin](../index.html#survey/101.5/-292.0/61/-10/65/1.68). The [3 May 2017 kerb view](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705030938397699B&pos=1_3&z=3) shows dark wheels and a pale mark. Their size and the axle height are estimated. The temporary bags are omitted. The wheels and blank mark add 76 triangles. The shop view retained 528 compact and 1,097 full calls. The full scene submitted 6,710 more triangles in this sample, including variable street activity.

Fixed visitors now reuse the height of their paving. All local visitors reuse the distance check for model detail. The [booth test](../tests/estate-life.test.mjs) counts one surface sample over three visible frames separated by night. These changes and the bin add 76 gzip bytes over ad4d8c4.

## Tile joints and door lantern

In the [north view of the steps](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705030938397699B&pos=2_0&z=4), joints break up the pale tread below the red mat. The [reverse view along the shop](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705030938377389B&pos=2_7&z=4) shows the same narrow courses under the rides. The [upper door frame](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705030938397699B&pos=1_0&z=4) and [reverse angle](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705030938377389B&pos=1_7&z=4) show a dark lantern between the posters and the window. The 315 mm tile spacing, lantern facets, glass colour and bracket dimensions are estimates. The lantern has no separate light source.

The grout strips use the exposed faces of the treads, risers and landing. With the new lantern included, the [component test](../tests/qianse-mart.test.mjs) counts 11,984 triangles across boxes, cylinders and mesh buffers, down from 12,550. Both counts exclude unchanged sign, globe and beam helpers. The two source modules together grew by 265 bytes compressed with gzip at level 9. The walker still uses the same two 158 mm steps.

## Windows beside the garden passage

[Look along the north windows](../index.html#survey/107.12/-293.04/119/-4/75/1.57). The [north corner](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030938397699B&from=PC) separates the shaded passage from the shop landing. The [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030938397699B&from=PC) and [opposite approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705030938377389B&from=PC) show dark frames and blue bands along the front. Repeating that treatment down the two sides is an estimate. The photos do not resolve the shelf contents or the number of panes under the trees.

The side glass previously coincided with the tiled wall, causing tiles to show through the shelves. It now sits 12 mm forward within the frames. Both rows end in a jamb and the north lettering faces the walk. The condenser slots use one exposed face apiece in the existing grout batch. With the two new jambs the same component count falls from 11,984 to 11,568 triangles. The minified, gzipped mart module grew by 77 bytes. No extra textures or obstacles were added.

At the passage view, both browsers submitted 82 fewer triangles and one additional draw call, reaching 694 calls on desktop Chromium and 332 in mobile WebKit. Both covered 31.38 m out and back to the park path at z = −292.72 without lateral drift or WebGL errors.

## Clay courses above the white fascia

[Look across the red tiles](../index.html#survey/102.15/-290.6/66/-15/68/5.44) or [walk east beside the shop](../index.html#survey/103.55/-292.72/90/-4/68/1.66). The [north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030938397699B&from=PC) shows the small white tiles directly over the sign. The [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030938397699B&from=PC) shows the scalloped shadow on that band. The [reverse angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030938377389B&from=PC) shows the raised hip running to the corner. The spacing, colour variation and 15 courses are estimates.

The triangular ends previously started 76.5 cm inside the eaves, half the difference between the shop's length and depth. They now meet both ridge ends and all four corners. Each course has a straight upper edge to close the gaps between different barrel counts. The lower edge retains the curved silhouette. The remaining relief uses spare space under the parcel sign on the existing shop texture. Each side of the round sign also shares its centre and rim vertices.

The [component test](../tests/qianse-mart.test.mjs) counts 5,274 triangles, down from 11,568 with the same exclusions. Six views in each graphics profile retained their draw-call counts. Submitted triangles fell by 6,294 per desktop view and by 4,764 to 6,294 per mobile view. The [passage walk](../tests/qianse-mart-walk.cjs) covers 31.38 m from the pavement to the park and back.
