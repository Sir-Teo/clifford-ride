# 千色园 · The alphabet terrace

[View from the street](../index.html#survey/110.84/67.16/98/8/59/2.32) · [Look up the steps](../index.html#survey/115.5/68.31/90/7/70/2.32) · [Upper landing](../index.html#survey/118.25/68.38/90/9/72/2.4)

Follow 绿怡东路 south from the [three play arches](qianse-slide.md) past the zebra. The higher tiled bed and the black five-globe lamp frame a second play installation. The staircase and terrace sit on the east side of the road opposite 绿怡一街, behind the estate entrances and more than 400 m from the surveyed boundary. The palm and mirror at the [绿怡南路 junction](luyi-shade.md) are just beyond the last planter.

## Evidence

The 3 May 2017 Baidu sequence gives three distinct views of the same artwork.

* [From the north](https://map.baidu.com/@12616654.48,2611288.93,19z#panoid=09004800011705030936502329B&panotype=street&heading=122&pitch=9&l=19&tn=B_NORMAL_MAP) the smiling sun sits above blue trim and two columns of diagonal red and yellow triangles. A shallow curved recess separates two taller pointed ones. The pale low wall steps up near the entry.
* [Facing the stair](https://map.baidu.com/@12616654.48,2611282.4,19z#panoid=09004800011705030936487619B&panotype=street&heading=98&pitch=7&l=19&tn=B_NORMAL_MAP) the first flight rises between paired metal rails. A broad landing separates it from the short top flight. The lamp has four lower globes and a fifth above. Some letters and numerals are legible in the [left](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030936487619B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030936487619B&from=PC) panels.
* [From the southern corner](https://map.baidu.com/@12616653.62,2611271.7,19z#panoid=09004800011705030936462799B&panotype=street&heading=66&pitch=4&l=19&tn=B_NORMAL_MAP) the blue adult-and-child sign faces traffic on 绿怡东路. The reverse view confirms the palmed edge, retaining wall and shrubs continuing to the turn. The [view by the zebra](https://map.baidu.com/@12616655.32,2611298.99,19z#panoid=09004800011705030936532769B&panotype=street&heading=85&pitch=-5&l=19&tn=B_NORMAL_MAP) separates this site from the earlier group of playhouses.

## Reconstruction and checks

The model uses estimated footprint and colour, with the stair centre at z68.38 and the front face at x124.26. The nearby photographs place the centre between x123 and 126 when projected from camera height 2.32 m. Palm fronds obscure the tops and outer cells. Unreadable cells retain colour without new labels. The recessed backs, rail dimensions, rear construction, spacing of trees and seven plus three risers are approximations. The artwork is drawn locally. No panorama or tile downloads are required to play.

The bike can approach from either end of the street and climb the 2.46 m wide stair to the landing. The wheel surface uses the same ten rises of 16.7 cm as the rendered treads. The [focused checks](../tests/qianse-sun.test.mjs) cover landing and tread heights, clearance along the three riding lines, the two adjoining zebras, tree coverage and the separate older terrace. Chromium checks covered both directions at offsets −0.69, 0 and +0.69 m in both modes, 12 stair passes and 72 adjoining street passes without a retry.

## Painted trim above the stair

The [north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030936502329B&from=PC) shows a short band of colour over the right point and a green zero on a pale square below the eight. The [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030936487619B&from=PC) places the band just above the cream border. The three colours and band height are estimates. The left crown repeats the right one in reverse because palm leaves hide it.

The curves now use shorter horizontal intervals near the uprights. The red and yellow triangles meet at one diagonal on each panel. This saves 104 triangles and 200 vertices across the screen, including the new bands. The compact upper landing view went from 641,183 to 641,079 triangles in 298 calls. The standalone module grew by 189 bytes gzip. The sign atlas, stair heights and collision boundaries are unchanged.

Both desktop Chromium and touch WebKit climbed the two flights and returned 15.96 m in total per browser, with a maximum step of 16.7 cm and no WebGL errors.

## Tile joints at the Sun steps

[Below the artwork](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030936487619B&from=PC), look between the two rails. The warm risers show upright joints under pale edges. The [tile immediately above](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030936487619B&from=PC) and [approach from the north](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030936502329B&from=PC) confirm the pointed arch and right-hand alphabet panel. People and parked vehicles obscure much of the lower flight. Joint spacing, tint and the 63 mm nosing width are estimates.

The tile courses now line up across both flights and landings, meeting the shoulder walls on both sides. The nosings lie flush with the walking surface. Drawing only the exposed stair profile takes 64 triangles in place of 264. At the [foot of the steps](../index.html#survey/115.5/68.31/90/7/70/2.32) both profiles saved 200 triangles with unchanged draw calls. The module grew by 118 bytes minified and gzipped. The [310 m return walk](../tests/garden-qianse-walk.cjs) reached the top landing in desktop Chromium and mobile WebKit with a maximum step of 16.7 cm.
