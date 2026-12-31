# Two low roofs on 倚湖路

Ride [east from the entrance of 5座](https://teozeng.dev/clifford-ride/#survey/319/919/51/7/69/1.77) and [look back from 6座](https://teozeng.dev/clifford-ride/#survey/339/920/252/2/62/1.72). Turn to see [the opposite front](https://teozeng.dev/clifford-ride/#survey/327/920/180/7/69/1.85) and [the parking access](https://teozeng.dev/clifford-ride/#survey/336/920.4/154/4/68/1.82).

## What the images show

The [west camera](https://map.baidu.com/@12616884.95,2610354.44,19z#panoid=09004800121705021554391619B&panotype=street&heading=32&pitch=0) on 2 May 2017 shows tiled piers, individual projecting hoods and a longer canopy over stone facing. The [middle camera](https://map.baidu.com/@12616894.32,2610354.17,19z#panoid=09004800121705021554371689B&panotype=street&heading=0&pitch=-5) separates the double doors from standalone grilles. The upper and lower louvres flank solid panels with yellow plates. Three bins stand by the hedge in blue, dark grey and blue order. A dark vehicle and a silver estate car face opposite directions.

The [east camera](https://map.baidu.com/@12616901.5,2610353.88,19z#panoid=09004800121705021554357009B&panotype=street&heading=218&pitch=-10) shows a striped rubber strip crossing the lane. Beside the narrow brown building there is a dark van on open paving, with two yellow-edged covers between three striped posts. The [view across the road](https://map.baidu.com/@12616894.32,2610354.17,19z#panoid=09004800121705021554371689B&panotype=street&heading=180&pitch=-4) shows high transoms, low grilles, a dark scooter and bands of green and burgundy planting. Trees hide sections of the facade.

## Fit and remaining uncertainty

An [earlier Esri mosaic](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227778/427187) separates both short roofs from the longer residential rows. The [adjacent tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227777/427187) helps align the rear roof strip with [5座 and 6座](yihu-pair.md). Both polygons lie inside the mapped 祈福新邨 and 倚湖湾 boundaries.

The [plan](../yihu-service-plan.js) estimates 26 × 8.1 m to the north and 19 × 8 m to the south. Both have one apparent storey. The [street model](../yihu-service.js) approximates the heights, setbacks, partially obscured doors, rooftop details, shrub spacing and lighting. The plaques are represented by simple marks. Neither building has a confirmed name. The four vehicles are a reconstruction of the photograph. The [rubber strip](speed-humps.md) sits at 673.5 m along road 19, snapped to the game's road mesh. The existing painted table at the north end of the drive on 环湖南路 remains in place.

[Tests](../tests/yihu-service.test.mjs) check the two mapped areas, clearances to residential rows, vehicle corners, kerb openings, lane paint, strip and geometry in both graphics modes. The map, ambient shading, collision walls and estate survey use the same outlines.

## Pulling out between the posts

The [closer angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800121705021554357009B&from=PC) shows a yellow-rimmed cover in front of the van and a striped post beside it. The [neighbouring angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121705021554371689B&from=PC) resolves all three posts and both covers. Both are dated 2 May 2017. In the [street view in the game](../index.html#survey/338.5/919.2/181/-12/68/1.77), the opening between the western and middle posts spans an estimated 3.41 m between centres. All three posts remain solid. The black van keeps its original pose and can now pull forward over the cover and turn left onto 倚湖路.

Run `node tests/lake-aisle-drive.cjs` on a local source build. The [departure test](../tests/lake-aisle-drive.cjs) checks entry on foot, clearance from other parked cars and fixed objects, lane alignment, a complete stop and an exit on foot. Passing traffic is paused. Full Chromium and touch WebKit gave the same displacements.

| Road | Start in game metres | Displacement |
| --- | --- | ---: |
| 19 · service bay | (338.2, 925.9) | 10.14 m |
| 19 · 1座 | (141.6, 912.6) | 9.51 m |
| 19 · eastern bend | (636.9, 679.5) | 9.53 m |
| 624 | (557.7, 554) | 9.52 m |
| 624 | (614.6, 655.2) | 8.27 m |
| 5 | (573.37, 836.02) | 11.43 m |

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The game includes no panorama or aerial image tiles.

## Stonework beneath the long hood

[Look straight across the hedge](../index.html#survey/328.91/917.42/0/1/64/1.87). The 2 May 2017 [view from the west](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021554391619B&from=PC) shows buff stones of different widths around a high grille beside the double doors. The [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021554371689B&from=PC) resolves the offset joints below the vent and the narrow return at the door. The model estimates the course heights, joint spacing and shades. Both recesses now stay dark between the slats.

The north wall uses 94 individual stone faces on four recessed panels in place of 108 solid blocks. This saves 1,060 triangles per profile. The source grows 340 bytes at gzip level 9. Materials, roof traces and collision boundaries are unchanged. The [17.8 m walk](../tests/yihu-service-walk.cjs) follows the frontage in both directions between the doors and the clipped planting.

## The longer panel between 7座 and 8座

The [seven-door variant](yihu-east.md) uses the same street model. In the 2 May 2017 [central view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021554106639B&from=PC) buff masonry of different widths runs below two high grilles. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021554106639B&from=PC) shows the right grille beside the door and blue bins. The [reverse view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021554087639B&from=PC) confirms the return under the slats.

[Face the right grille](../index.html#survey/444.09/917.44/8/4/72/1.73) to see the dark gap between blades. Previously the front of each stone block sat slightly ahead of the recessed metal backing. The new joints stop at each side of the frame, with one continuous backing behind the stonework. The course heights, colours, joint spacing and depth are estimates.

The [geometry checks](../tests/yihu-service.test.mjs) cover both openings. Replacing 180 boxes with 193 faces drops the frontage from 5,700 to 3,926 triangles in compact and 5,812 to 4,038 in full. The standalone module adds 58 bytes under Node gzip at level 9. Materials, doors and collision boundaries stay unchanged. The pavement check runs along z = 913.92 from x = 437.99 to 447.08 and back.
