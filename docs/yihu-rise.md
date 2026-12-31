# The rising bend of 倚湖路

From [10座](../index.html#survey/587/919/7/7/70/1.87) ride east past the little white booth marked **57**. The next island has red planting, and the number on the left entrance pier reads [11](../index.html#survey/644/914/350/5/70/1.86). A red brick band crosses the carriageway in front of a pedestrian path. The street then turns past a pair of dark saloons and the [12座 entrance](../index.html#survey/717/878/309/7/70/1.84). Look back down the slope to see how the last island turns with the kerb.

## Photographs

These links follow the Baidu camera run from 2 May 2017. For 10 and 11 turn north towards the towers. At 12 look northwest. The images date the street furniture and vehicles to one visit. The in-game models use original geometry and materials.

| Stop | Street images | Reading |
| --- | --- | --- |
| 10座 | [West approach](https://map.baidu.com/@12617162.74,2610356.04,19z#panoid=09004800121705021553381719B&panotype=street), [door and island](https://map.baidu.com/@12617172.98,2610356.93,19z#panoid=09004800121705021553362009B&panotype=street), [east side](https://map.baidu.com/@12617181.35,2610357.81,19z#panoid=09004800121705021553344799B&panotype=street) | The number repeats on a glass plaque and in gold on a low cream wall. The left pier is plain. Broad steps lead back to glazed doors under a curved ribbed visor. Scooters stand in the shadows under the outer stone bays. |
| Between 10 and 11 | [Western half](https://map.baidu.com/@12617204.48,2610360.24,19z#panoid=09004800121705021553300819B&panotype=street) and [eastern half](https://map.baidu.com/@12617215.0,2610361.36,19z#panoid=09004800121705021553282059B&panotype=street) | Eight cars stand across grass pavers, including a red hatch, a small yellow car and two white vehicles at the booth end. The cars face into the street. |
| 11座 | [Guard booth 57](https://map.baidu.com/@12617226.59,2610362.45,19z#panoid=09004800121705021553262249B&panotype=street), [entrance](https://map.baidu.com/@12617238.05,2610363.09,19z#panoid=09004800121705021553242019B&panotype=street), [east palm](https://map.baidu.com/@12617245.59,2610363.58,19z#panoid=09004800121705021553227599B&panotype=street) | A hinged door opens on the side of the booth. Behind it are an amber globe lamp, planting and the lobby approach. Red flowers and short cylindrical lights sit in the palm bed. A blue and white cone marks the turnaround. White arrows on the two sides of the dashed line point in opposite directions. |
| Garden walk | [Three parked cars](https://map.baidu.com/@12617259.02,2610364.68,19z#panoid=09004800121705021553196539B&panotype=street), [bins and brick](https://map.baidu.com/@12617268.88,2610367.14,19z#panoid=09004800121705021553166429B&panotype=street), [garden opening](https://map.baidu.com/@12617276.91,2610370.34,19z#panoid=09004800121705021553143879B&panotype=street), [next court](https://map.baidu.com/@12617293.08,2610380.16,19z#panoid=09004800121705021553103959B&panotype=street) | Four silver posts stand in the walk between planted beds. Two blue bins flank a smaller dark one at the transition to brick. The next row of six cars includes silver, orange, dark and red vehicles. The temporary chain seen in the carriageway is omitted to keep both directions open. |
| 12座 | [Downhill end](https://map.baidu.com/@12617306.7,2610392.46,19z#panoid=09004800121705021553062809B&panotype=street), [lobby](https://map.baidu.com/@12617313.5,2610402.7,19z#panoid=09004800121705021553036499B&panotype=street), [uphill end](https://map.baidu.com/@12617317.79,2610411.06,19z#panoid=09004800121705021553017189B&panotype=street), [next parking row](https://map.baidu.com/@12617321.2,2610417.9,19z#panoid=09004800121705021553002279B&panotype=street) | The number is visible on the left pier under the visor. The white marker has a stepped shoulder. A black saloon and a deep blue one sit either side of the island parallel to the drive. |

## How the fit was made

[Current Esri imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427191) and [an older image of the bend](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227778/427192) show the orientation of the tower groups and the contrasting brick at the bend. The tower roofs shift against the street in the different oblique images. The fitted fronts therefore use the existing ground rings. The panorama track also falls several metres south of the mapped lane.

| Tower | Building index and street edge | Centre of face, metres | Gap to kerb at centre | Minimum margin to estate / 倚湖湾 |
| --- | --- | --- | --- | --- |
| 10 | 1134, edge 13 | 588.2, 908.1 | 6.81 m | 33.91 / 25.83 m |
| 11 | 1133, edge 13 | 644.75, 902.95 | 6.48 m | 34.53 / 24.88 m |
| 12 | 1132, edge 0 | 709.5, 871.45 | 7.63 m | 41.89 / 26.16 m |

* Heights, step counts, individual trees and room layouts are estimates. The repeated 30-storey elevations use the mapped storey counts, with rounded outer windows, two curved glass balconies per level above the two-storey base and light stone below the upper white floors. The plinth reaches below the sampled ground at both ends, including the steeper downhill side of 12. Both renderers use the same lobby positions. Three plaques share unused space on the existing number sheet.
* The [street plan](../yihu-rise-plan.js) measures along the inside of road 19, east from its vertex at x 532.9 m. The kerbs, pavers, parked cars and [islands](../yihu-rise.js) share the same road offsets. Planting follows the local slope. The pedestrian path shows the visible entrance through the trees. Its farther course remains uncertain.
* Five groups of 3, 8, 3, 6 and 4 vehicles plus the two saloons replace 24 generated angled bays. Colours and positions approximate the imagery. Exact makes, the shape under one car cover, the number of scooters and the alignment of the individual posts are estimates. The new plantings replace the old trees and shrubs that occupied the courts. The separate commercial frontage across the road and the low service buildings uphill are outside this pass.

[Regression checks](../tests/yihu-rise.test.mjs) sample the rings and generated vertices against both boundaries, check the inclined planter surfaces, the two banks of balcony panels, the three kerb openings, the palm and scooter clearances and each parked vehicle against obstructions. Both directions of road 19 were ridden in compact and full.

```sh
node --test tests/yihu-rise.test.mjs tests/tower-entry.test.mjs tests/shore-compact.test.mjs
SELECT='^19$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^19$' QUALITY=full node tools/estate-rides.cjs
```

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## The booth beside 11座 and the garden crossing

[Stand in front of 57](../index.html#survey/630.52/912.7/0/-2/68/1.64). The [front and return](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021553262249B&from=PC) show the number to the left of the plaque, a slip inside the right pane and the open frame of the door. The [approach past the white cars](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121705021553282059B&from=PC) places a small drain on the turn. The roof and lower rails match [58](yihu-east.md). The two booths now use the same model, with independent door angles and sign layouts. Hinge position, swing, beacon offset and the obscured rear are estimates. The marks on the slip are schematic.

[Look into the garden](../index.html#survey/680.73/904.9/339/-11/68/1.74). The [left posts](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021553143879B&from=PC) and [right post and drain](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021553143879B&from=PC) together show four silver posts, with a round cover on the street side. On the [downhill approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021553166429B&from=PC), a smaller dark bin sits between two blue ones. Spacing, grate slot counts and bin dimensions are inferred. The [walk test](../tests/yihu-rise-walk.cjs) circles the door and threads all three gaps in alternating directions. Both browser profiles covered 98.84 m with a maximum step of 3.42 cm.

## Grass openings on the slope

[Look down beside the red hatch](../index.html#survey/619/914.25/337/-20/68/1.63). The [red and yellow pair](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021553282059B&from=PC) and the [next white car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021553282059B&from=PC) show closely spaced grass openings in a continuous concrete grid. The five parking courts use the middle of the existing [grass-block texture](../shan-pavers.js), with no white edge markers. Colour, spacing and repetition along the bend are estimates.

The courts now use 700 triangles in place of 1,274 paving triangles and 6,560 separate grass triangles. The [surface test](../tests/yihu-rise.test.mjs) compares texture coordinates at shared corners and samples the tyre positions of all 24 perpendicular cars plus the spaces between them. Heights stay within 2.5 cm of the walking surface. Across 22 matched views of the paving change, 19 drew fewer triangles. The three increases were 134 triangles twice and 2,418 once. The shared texture costs up to one extra draw call per view.

## Linked posts at 12座

[Look along the island](../index.html#survey/716/880/325/-9/67/1.7). The [downhill approach](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800121705021553062809B&from=PC) shows four weighted striped posts. The [lobby side](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021553036499B&from=PC) and [adjacent view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021553036499B&from=PC) show a pale chain below the marker, attached near each dark cap. It follows the long kerb and leaves both approaches to the lobby clear. The three spans, approximately 3 m each, have an estimated 14 cm sag. Two narrow strips suggest each chain at walking distance.

The [clearance checks](../tests/yihu-rise-chain.test.mjs) compare the rendered spans to the collision lines. Chromium and touch WebKit followed the street side from station 188.8 to 201 at offset 1.86 m and back, covering 23.89 m with a maximum step of 3.19 cm.

Reducing the long sides of all three islands while keeping their tight end curves saves 540 triangles. Three new posts and the chain use 414. The close view submits 34 more triangles on desktop and 134 more on mobile, with unchanged draw calls. The standalone minified module grew by 229 bytes gzipped.
