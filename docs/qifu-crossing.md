# 祈福大道 at 青怡六街 and 绿怡十一街

[Look towards the gate](https://teozeng.dev/clifford-ride/#survey/-154/-244/270/0/69/2.32) · [Look north over the table and crossing](https://teozeng.dev/clifford-ride/#survey/-152/-221/354/-2/73/1.8) · [Follow the avenue south](avenue-approach.md)

## Looking across both carriageways

From west to east the street links [six apartment blocks](qingyi-fronts.md), the [青怡居 entrance](qingyi-sixth.md), both carriageways and the end of 绿怡十一街. The game now keeps an open route through the median. Previously the parked rows crossed the opening.

* The [west-side camera](https://map.baidu.com/@12616361.75,2611618.13,19z#panoid=09004800011705030947092289B&panotype=street&heading=89&pitch=0) looks across an open concrete apron through two groups of parked cars. Turn west to see the staggered circular covers and drain.
* The [view from the east](https://map.baidu.com/@12616386.52,2611611.21,19z#panoid=09004800011705030956539359B&panotype=street&heading=260&pitch=0) shows the pale kerb curving around the burgundy planting, a clipped green centre, a red and white pole and the drain beside it. A [second view](https://map.baidu.com/@12616392.43,2611625.3,19z#panoid=09004800011705030945295569B&panotype=street&heading=270&pitch=0) shows the other island and rows beyond.
* The [south side](https://map.baidu.com/@12616361.76,2611602.04,19z#panoid=09004800011705030947112299B&panotype=street&heading=280&pitch=0) shows yellow pedestrian stripes, two portable rails and weighted posts with a red and white chain beside parked cars.
* The [Esri image](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427180) and [Wayback layer 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427180) both show parking close to the connection. The width of the opening varies between views.

The [model](../qifu-crossing.js) follows the open 3 May 2017 layout. The 青怡六街 street plate sits on the southern planted island. The ride through the gate stays open.

## A second crossing north of the gate

[See both islands from the east](../index.html#survey/-131.02/-269.71/270/-6/62/2.35), [look across from the west](../index.html#survey/-158.48/-274.89/73/-6/64/2.35) or [look down on the crossing](../index.html#survey/-142/-269.35/0/-89/62/30). This section between 青怡六街 and 青怡七街 is more than 350 metres inside 祈福新邨.

* The [east camera](https://map.baidu.com/@12616391.58,2611646.56,19z#panoid=09004800011705030945327349B&panotype=street&heading=270&pitch=-7) shows [yellow bars between the two beds](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705030945327349B&from=PC). A [reverse angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705030947046659B&from=PC) separates the trailing palm row and low burgundy planting from the short grass bed to its south. There are [two angled cars](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800011705030947064949B&from=PC) at the west end of that bed. The east end is open.
* [Movable rails and striped posts](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030947046659B&from=PC) stand beside the yellow walk at the west apron. [Two covers in the east lane](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705030945327349B&from=PC) appear [again from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030945315239B&from=PC). The [aerial view](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427180) helps locate the palm row and the transverse band north of the junction.

The model places the second crossing at Z −269.35, 39.78 m north of the first. The ends align with the yellow table to the north and the gate to the south. Rotating the two eastern views about nine degrees west of their recorded bearings and projecting down from an estimated 2.35 m places the two covers about 3 m apart. These are estimates. The model fits 51 bars to the game road widths. The ramp, lengths, colours, plants, rails and vehicle positions are also approximations. Seventeen overlapping car placements were removed from the rows around the second crossing and the gate opening. There are now 32 parked vehicles across this section, including the bay immediately east of the gate parking. The next [bus stop](cuiyi-stop.md) is just beyond the garden path.

## Checks

The [regression tests](../tests/qifu-crossing.test.mjs) check the real rendered stripes and 128 tyre positions per graphics mode. They check the raised edges, openings, parked car corners, trees, lamps and the 祈福新邨 boundary. Chrome ran nine offsets in each direction across the north walk and along each of the two carriageways, 54 runs per graphics mode with moving traffic paused.
