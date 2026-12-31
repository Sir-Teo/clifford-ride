# The three service buildings opposite 倚湖湾 12座

Look right on the [uphill approach](../index.html#survey/697/897/100/6/70/2.32) to see the white double doors below a palm. Past the next parking court, look across the [covered cart](../index.html#survey/717/879/128/5/70/2.08) for the blue **请留路口** sign. The path beside it leads around a second building. The row of five bins stands below the [third building](../index.html#survey/725/866/72/7/70/1.94), just before the street straightens out. The [opposite side](yihu-rise.md) has the entrance to 12座.

## What the photographs show

The Baidu views below follow 倚湖路 on 2 May 2017. They establish the street-facing details and the arrangement of the parking on that visit. None of the three buildings has a legible name in these views. The model leaves them unnamed.

| View | Details used |
| --- | --- |
| [Brick crossing](https://map.baidu.com/@12617268.88,2610367.14,19z#panoid=09004800121705021553166429B&panotype=street) and [parking](https://map.baidu.com/@12617276.91,2610370.34,19z#panoid=09004800121705021553143879B&panotype=street) | Cars face the lane across grass pavers. Slim yellow and black posts mark the spaces. |
| [Downhill building](https://map.baidu.com/@12617293.08,2610380.16,19z#panoid=09004800121705021553103959B&panotype=street), [next court](https://map.baidu.com/@12617300.78,2610386.14,19z#panoid=09004800121705021553082329B&panotype=street) | The short west wall has a white pair of doors, a tall double grille and a narrow metal door under a tiled visor. A pale strip separates stone below from square tiles above. |
| [Main west wall](https://map.baidu.com/@12617306.7,2610392.46,19z#panoid=09004800121705021553062809B&panotype=street), [north return](https://map.baidu.com/@12617313.5,2610402.7,19z#panoid=09004800121705021553036499B&panotype=street) | Two double doors with yellow and red notices alternate with paired vents. The west face has six bays and the north return four. Deep stone frames surround tiled recesses. Scooters are parked on both sides of the corner. A small covered vehicle, the blue sign and amber globe lamps sit beside the drive. |
| [Five bins and stone corner](https://map.baidu.com/@12617317.79,2610411.06,19z#panoid=09004800121705021553017189B&panotype=street), [upper west face](https://map.baidu.com/@12617321.2,2610417.9,19z#panoid=09004800121705021553002279B&panotype=street), [reverse view](https://map.baidu.com/@12617325.43,2610430.12,19z#panoid=09004800121705021552576659B&panotype=street) | Two pale vertical strips interrupt the long stone wall. A small projecting visor shelters a narrow louvred door. The white saloon is parallel to the kerb. |

## Footprint fit and uncertainty

Esri's [lower tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427192) and [upper tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427193), together with the [June 2018](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/11334/19/227777/427192), [November 2020](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/20753/19/227777/427192) and [June 2023](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/47963/19/227777/427192) Wayback releases, support three distinct roofs. Dates refer to imagery releases. The small white shed in the distance beyond the sign has no comparably clear footprint across those views and is omitted.

The outlines use the apparent roof dimensions and bearings. The image positions disagree with the existing lane, especially at the upper bend where the raw northwest corner falls on the road. The [ground fit](../yihu-utility-plan.js) translates each ring to leave the kerb, parking and path visible in the street photographs. Distances below are in game metres. Positive margins are inside the boundary.

| Building | Approximate width × depth | Northwest roof corner in imagery | Fitted northwest corner | Kerb gap | Estate margin | 倚湖湾 zone margin |
| --- | --- | --- | --- | --- | --- | --- |
| Downhill | 10 × 6.9 | 707.7, 895.1 | 708.1, 899.7 | 5.9 | 18.7 | −3.0 |
| Main | 13 × 18 | 724.0, 876.6 | 725.55, 879.18 | 4.3 | 8.8 | −11.4 |
| Uphill | 7 × 10 | 730.3, 857.5 | 734.35, 860.10 | 2.2 | 16.6 | 1.2 |

The downhill and main roofs extend past the mapped 倚湖湾 neighbourhood line. Their complete ground rings and the [court](../yihu-utility-court.js) lie within the outer 祈福新邨 boundary in `estate[0]`. The neighbourhood line has been left unchanged.

The two tiers of [street elevations](../yihu-utility.js) are modelled as two storeys. Exact heights, the hidden rear walls, door thresholds, roof surfaces and the use of the rooms remain estimates. The yellow notices reproduce the colour and layout without inventing lettering. Thirteen parked vehicles occupy three perpendicular groups of three, two and four plus four parallel spaces. Vehicle types under covers, the cart's running gear, individual tree locations and the precise arrangement of pavers are estimates.

[Tests](../tests/yihu-utility.test.mjs) check the rings, in-game map, vehicle envelopes, lane clearance, signed side of the bend and geometry in both profiles. Both directions of road 19 ran without retries in compact and full.

```sh
node --test tests/yihu-utility.test.mjs tests/yihu-rise.test.mjs
SELECT='^19$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^19$' QUALITY=full node tools/estate-rides.cjs
```

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## Main house opposite 12座

The [west doors](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800121705021553062809B&from=PC) show louvres immediately below the stone lintel and small square tiles around the upper windows. The [adjacent corner view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021553036499B&from=PC) shows the same courses continuing around the tiled band above the stone piers.

[Look up beside the first door](../index.html#survey/721.12/882.5/105/29/60/1.68). Both door grilles now reach the lintel. Their blade counts and the 62.5 mm ceramic repeat are estimates. The existing eight-tile sheet follows a common height datum around the corner. Each pier spans the full space between openings, including the narrower strips beside the doors.

Combining eight pairs of stone boxes offsets the added blades. The main house saves 56 triangles in compact and 44 in full. The same pier construction saves 72 triangles on the related northern house. The standalone minified module adds 128 bytes gzipped. Desktop Chromium and touch WebKit followed the west wall around the parked scooter to the north return and back, 24.14 m in both runs. The thresholds, collision lines and pavement remain unchanged.
