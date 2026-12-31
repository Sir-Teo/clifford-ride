# 倚湖湾 1座 at the west bend

Ride past [the blank stone wall](../index.html#survey/122.1/895.5/94/19/82/2.2), look into [the railed passage](../index.html#survey/132.7/912.4/14/4/68/2.14) and continue to [the entrance behind the palm island](../index.html#survey/151.4/919.5/359/11/67/2.12). These are three different parts of the same tower, building record 1124 inside 祈福新邨.

## What the images show

The Baidu cameras below cover the bend on 2 May 2017. The [shoreline review](shore-evidence.md) explains the tower numbering and the uncertainty about floor counts.

* [No stopping sign, west](https://map.baidu.com/@12616665.82,2610394.11,19z#panoid=09004800121705021555317349B&panotype=street) and [west stone wall](https://map.baidu.com/@12616670.11,2610381.96,19z#panoid=09004800121705021555291909B&panotype=street). A continuous light sandstone wall faces the bend. The globe lamp, ferns and variegated leaves in front of the wall are visible from both positions. The wall reads as flat from the corner. Perspective in the 360° panorama bends it in close-up.
* [Southwest corner](https://map.baidu.com/@12616673.54,2610372.25,19z#panoid=09004800121705021555271869B&panotype=street) and [railed passage](https://map.baidu.com/@12616677.23,2610366.34,19z#panoid=09004800121705021555257559B&panotype=street). Small windows, projecting utility balconies with diagonal crossbars, a pair of white pipes, a darker slot with return windows and vent panels. Four visible lower levels faced with irregular stone. A narrow path reaches white rails and a transverse grate. It appears to descend although the bottom is hidden. A large dark opening occupies the base of the inner stone wall. The black railing and planted beds separate it from the road.
* [West drive](https://map.baidu.com/@12616683.86,2610359.74,19z#panoid=09004800121705021555237689B&panotype=street), [the number on the left pier](https://map.baidu.com/@12616694.83,2610355.52,19z#panoid=09004800121705021555211959B&panotype=street), [east drive](https://map.baidu.com/@12616701.67,2610354.46,19z#panoid=09004800121705021555197049B&panotype=street). Rounded projecting corner windows, twin banks of bowed balconies with a solid central divider, tiled slab edges and metal railings. Dark glazed lobby recessed between pale rectangular columns. Three broad treads, a shallow fan-shaped glazed canopy with narrow ribs, a white shaped monument with a dark medallion and two palms on a planted island. The drop-off winds behind the island. Silver car facing out at the west, dark blue car facing in on the east. Black and yellow posts connected by a red and white chain alongside the planting. Vehicles, bollards and decorations in the May 2017 views may have moved.
* [East side](https://map.baidu.com/@12616713.59,2610354,19z#panoid=09004800121705021555171409B&panotype=street) shows another stone return, corner opening and the second tower across a garden path. [North side](https://map.baidu.com/@12616694,2610411.29,19z#panoid=09004800121705021555466769B&panotype=street) confirms that the garden frontage differs from the south windows and drop-off.
* [Esri aerial tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427184) and [southern continuation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427184). The prior review uses [Andy’s preview](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=30) for building sequence only.

## How the model fits the street

The former entrance estimate placed a lobby on the wall closest to the road, edge 19 at (130.1, 896.8). The [south entrance](../yihu-one-entry.js) is now on the 23.3 m wall at (151.35, 909.85), facing 倚湖路. The [new elevations](../yihu-one.js) carry two stacks of 28 balconies above the double-height lobby. The projecting windows at both ends have round sills. The straight ends retain pale stone across the first four levels, an estimated 12.4 m. Both renderers keep the [lake elevation and roof crown](yihu-crowns.md), mapped footprint and 30 estimated levels.

[The island and drive](../yihu-one-garden.js) follow the game kerb. The panorama camera tracks fall several metres south of the map. The [site plan](../yihu-one-plan.js) moves two parked cars onto the drive and the two existing palms into the bed. Its short posts and chain sit behind the road edge. The pale glass number plate shares the existing tower number sheet. The [clearer view of 3座](yihu-drive.md) informs the glass balcony panels and the raised bronze 1 on the marker. The numeral on this marker is indistinct in the available views, so its treatment is an estimate.

The railed passage follows the local slope as far as the visible return. The drain, handrails and low walls are modelled. A basement connection cannot be confirmed. Recesses at the building ends have dark panels behind rails. Interior access, exact materials, balcony depths, window divisions, planting and the positions of individual parked vehicles remain estimates.

## Checks

[Geometry tests](../tests/yihu-one.test.mjs) cover both detail levels, the estate boundary, the entrance wall, parking clearance on each side of the island, wheel contact with paving and the open lane between the passage rails. The ride checks cover both directions on 倚湖路 with moving traffic disabled.

```sh
node --test tests/yihu*.test.mjs tests/shore*.test.mjs tests/tower-entry.test.mjs tests/parking-pose.test.mjs
SELECT='^19$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^19$' QUALITY=full node tools/estate-rides.cjs
```

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Imagery is linked for comparison only.

## Drain at the railed path

The [2 May 2017 front view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021555257559B&from=PC) shows a dark transverse grate, a shallow lip before the white rails and a square cover on the right. In the [adjacent side view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021555271869B&from=PC), the grate ends before the planting and spans the path.

[Look down the path](../index.html#survey/135.31/912.7/352/-25/67/1.71). The 1.92 × 0.30 m drain, bar spacing and 66 cm cover are estimates. The cover sits within the paved mouth. The drain strips share a sloping backing and use the existing metal material. The route and its rail boundaries are unchanged.

The [garden test](../tests/yihu-one.test.mjs) checks the cover corners, grate height and upward faces. Counting the garden, marker and path together, geometry drops from 2,578 to 2,328 triangles. Reusing the drain corners and adjacent hedge sections reduces terrain samples from 1,503 to 1,283. Node gzip at level 9 adds 401 bytes to the module. The walk from (135.47, 912.02) to (133.74, 903.85) and back covers 16.69 m.
