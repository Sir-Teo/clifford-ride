# 祈福大道 at 青怡六街 and 绿怡十一街

[Look towards the gate](https://teozeng.dev/clifford-ride/#survey/-154/-244/270/0/69/2.32) · [Look north over the table and crossing](https://teozeng.dev/clifford-ride/#survey/-152/-221/354/-2/73/1.8) · [Follow the avenue south](avenue-approach.md)

## Looking across both carriageways

From west to east the street links [six apartment blocks](qingyi-fronts.md), the [青怡居 entrance](qingyi-sixth.md), both carriageways and the end of 绿怡十一街. The game now keeps an open route through the median. Previously the parked rows crossed the opening.

* The [west-side camera](https://map.baidu.com/@12616361.75,2611618.13,19z#panoid=09004800011705030947092289B&panotype=street&heading=89&pitch=0) looks across an open concrete apron through two groups of parked cars. Turn west to see the staggered circular covers and drain.
* The [view from the east](https://map.baidu.com/@12616386.52,2611611.21,19z#panoid=09004800011705030956539359B&panotype=street&heading=260&pitch=0) shows the pale kerb curving around the burgundy planting, a clipped green centre, a red and white pole and the drain beside it. A [second view](https://map.baidu.com/@12616392.43,2611625.3,19z#panoid=09004800011705030945295569B&panotype=street&heading=270&pitch=0) shows the other island and rows beyond.
* The [south side](https://map.baidu.com/@12616361.76,2611602.04,19z#panoid=09004800011705030947112299B&panotype=street&heading=280&pitch=0) shows yellow pedestrian stripes, two portable rails and weighted posts with a red and white chain beside parked cars.
* The [Esri image](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427180) and [Wayback layer 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427180) both show parking close to the connection. The width of the opening varies between views.

The [model](../qifu-crossing.js) follows the open 3 May 2017 layout. The 49 parked vehicles include the bay immediately east of the gate parking. Counts, orientations, planting, widths, drain locations and barrier positions are estimates. The crossing follows the existing road surface and leaves a gap before the raised table. The 青怡六街 street plate sits on the end of the southern planted island. The model keeps the gate open for the ride.

## Checks

Both graphics modes showed all 49 cars. Each of the four padded corners of every car cleared the road edges by at least 15 cm. The [regression tests](../tests/qifu-crossing.test.mjs) also compare 196 tyre positions per mode with the rendered surfaces, check the raised edges and verify the geometry against the 祈福新邨 boundary. Twenty-four Chrome runs used the two carriageways, both directions on 六街 and both approaches on the west end of 十一街, with moving traffic enabled and disabled in each mode.
