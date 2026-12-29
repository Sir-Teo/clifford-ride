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

## Road 20 utilities and parking

Three public Baidu cameras on 26 January 2021 show the [corner hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261314132965A&from=PC), [the verge beside the drive](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261314147345A&from=PC) and [the next angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261314167035A&from=PC). The red hydrant stands toward the facade, the exposed pale line with two blue fittings beside the corner, and the circular lid farther toward the driveway. The ride estimates placement, lengths, colours and profiles from their order on the grass. The lid is walkable. The line and hydrant leave the approach and public walk clear. [See the verge](https://teozeng.dev/clifford-ride/#survey/-991/-54/144/-8/61/2.2).

On the southern bend, the 3 May 2017 [first camera](https://map.baidu.com/#panoid=09004800011705031024230489B&panotype=street) and [two](https://map.baidu.com/#panoid=09004800011705031024217469B&panotype=street) [neighbours](https://map.baidu.com/#panoid=09004800011705031024203859B&panotype=street) distinguish inset parking by the greenery and markings opposite it. Cars and stall occupancy are illustrative. The two parallel bays at (−811.8, 792.8) and (−986.6, −52.8) both allow a forward pull-out followed by countersteering. The [browser test](../tests/west-loop-parking.cjs) approaches each on foot, gets in, drives onto 20 and exits in Chromium and touch WebKit with moving traffic paused. Run `RIDE_URL=http://127.0.0.1:8794/ node tests/west-loop-parking.cjs` against a local source server.
