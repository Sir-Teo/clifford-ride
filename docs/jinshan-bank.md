# 金山大道西 along the reservoir

[The approach](../index.html#survey/804/-1761/29/-6/60/2.2) and [the bend](../index.html#survey/834/-1821/29/-5/60/2) show a 172.6 m reach of road 239. The model follows the existing 11 m road from (800.2, −1756.9) northeast to the edge of the game. [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227739/427194) distinguishes the narrow road along the water from the wider interchange to the southeast. The broad striped gore belongs to that separate interchange.

## Street evidence

The distances below project four Baidu panoramas dated 25 December 2022 onto the game centre line. The cameras sit approximately 1.9–3.6 m towards the reservoir from the game line. Distances are measured from the join with road 229.

| Distance | Panorama | Visible detail |
| --- | --- | --- |
| 4.9 m | [South approach](https://map.baidu.com/@12617403.01,2613260.68,19z#panoid=09004800122212251051464306P&panotype=street&heading=28&pitch=-8) | Green mesh on the water side, low steel rail opposite and angled white paint. |
| 22.8 m | [Facing the divider](https://map.baidu.com/@12617412.39,2613277.66,19z#panoid=09004800122212251051453676P&panotype=street&heading=112&pitch=-10) | The corrugated rail meets a concrete parapet. Shrubs rise behind it. |
| 79.6 m | [Middle of the reach](https://map.baidu.com/@12617443.7,2613330.64,19z#panoid=09004800122212251051422266P&panotype=street&heading=31&pitch=-9) | Projecting toe, sloping concrete face, green posts and wire. White marks flank the centre stripe and repeat by both walls. A yellow line follows the water side. |
| 130.4 m | [Looking back round the bend](https://map.baidu.com/@12617474.64,2613376.63,19z#panoid=09004800122212251051391016P&panotype=street&heading=213&pitch=-9) | Both barriers and the repeated paint continue through the bend. |

## Estimated geometry

In the middle panorama at 4096 px around the horizon, the road edge and concrete lip are roughly 225 and 100 pixels below the horizon. The top rail is about 20 pixels above it. Adjacent uprights in the perpendicular view are about 170–195 pixels apart. Perspective, lens stitching and the unknown exact camera position limit the fit. [The model](../jinshan-bank.js) places the lip 1.21 m above the lane, the posts 2.17 m high and the bays about 2.34 m apart. The steel rail changes to concrete at 23.6 m. Its profile, joint spacing, individual shrubs, colours and the last stretch up to the map boundary are estimates.

The centre stripe is 14 cm wide. Four rows of slanted white bars have an estimated 2.32 m repeat and a 1.08 by 0.32 m painted footprint per bar. The yellow edge line is 13 cm wide. The paint follows each triangle of the road through the bends. The existing game traffic directions remain in place. Neither side has room for the usual raised sidewalk, so pedestrians stay off the enclosed reach while scooters can use it.

## Checks

Run `node --test tests/jinshan-bank.test.mjs tests/jinshan-screen.test.mjs tests/road-markings.test.mjs`. The checks cover both graphics profiles, collision boundaries, the wire panels, painted area, separation from the expressway and clearance from recorded vegetation, street furniture and parking. Chrome checks included both directions along the road, the rail transition, the view across the reservoir and the bank from above.
