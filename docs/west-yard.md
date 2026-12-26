# West yard, source building 5769

[west-yard.js](../west-yard.js) replaces one unnamed rectangular building in the ride. The original record in [the export](../data/world.json) is unchanged. The [west overlay](../west.js) checks the original outline and nearby roads before activating the replacement.

## What can be located

Esri World Imagery at zoom 19 shows the roof and parking apron across four tiles, [northwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427168), [northeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427169), [southwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427168) and [southeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427169). The capture date is unknown. Coordinates below use game metres, increasing east and south.

| Visible feature | Model |
| --- | --- |
| Roof spans roughly x −982 to −944 and z −45 to −14 | A 38 × 31 m rectangle. The walls sit 2 m south of the apparent roof edge to allow for the viewing angle. That correction is an estimate. |
| Dark strip across the north and a broader pale surface to the south | Two flat roof fields, 11 m and 20 m deep, with a pale parapet, three narrow seams, a small L-shaped head and a second raised cover towards the southeast. |
| Pale apron to the west, vehicles perpendicular to its edge | Five cars in a partially occupied row. Positions, stall spacing, colours and models are illustrative. |
| Pale southern edge and a smaller blue area farther east | A narrow covered walk and an open-sided blue canopy. The image does not resolve their construction. |

The [municipal report](https://sthjj.gz.gov.cn/attachment/7/7395/7395708/8914077.pdf#page=15) and [2019 Guangzhou Daily coverage](https://news.sina.cn/gn/2019-02-12/detail-ihqfskcp4435365.d.html?vt=4) describe water treatment in the area. Neither establishes the use or name of this separate building west of the two basins. The ride leaves it unlabelled.

## Height and approach

The four-level estimate comes from the hand-placed box in [tools/layout.py](../tools/layout.py). Ground rises from roughly 12 m at the northern wall to 16 m at the southern wall. The model exposes a louvred lower level on the street side and three rows of windows uphill. The window groups, plaster colours, downpipes, ventilation grilles, entrance, steps and rails are inferred.

The parking apron follows terrain at a 0.115 m offset. A tapered approach meets five level treads at the west door. The driveway reaches the verge of road 20 through a gap in the tree line. The model retains roadside trees and lamps outside the drive.

Run `node --test tests/west-yard.test.mjs` to check the replacement guard, slope, approach, road clearances and all 20 tyre contact heights against the generated paving.
