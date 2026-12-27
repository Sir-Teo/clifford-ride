# Clifford Hotel · 祈福酒店

[Guangzhou's tourism bureau](https://wglj.gz.gov.cn/ztmb/gzhyn/xjjd/sxj/content/post_8942493.html) identifies this hotel at 市广路8号 and reports 324 rooms and suites. The [Guangzhou Hotel Association](https://www.gzha.com/nd.jsp?id=754) gives the same room count. The [city photograph](https://wglj.gz.gov.cn/img/0/867/867348/8942493.jpg) and the association's [closer corner view](https://20109036.s21i.faiusr.com/2/1/ABUIABACGAAg2rOAyQYozMrkogcw3Ag4sAk.jpg) show the long elevation and one end. Neither photograph is bundled with the game.

## Reading the exterior

Count across the upper strip of blue-green glazing in the corner view. Fourteen broad panels sit between white piers. Below, nine stacked balcony openings are visible at the near end, with the lowest partly obscured by the podium. Dark metal rails run across the recessed bays. The top edge carries green English lettering between two pairs of dark rectangular openings. The photographed return has a vertical Chinese sign, a narrow strip of glazing and two columns of small windows.

[China Travel Service bus directions](https://hkctsbus.gobybus.hk/bus/zh/stationList/station/clifford-hotel-15309/CNY) specify boarding at the east entrance of 祈福酒店 on 迎福路, near Shiguanglu metro exit B. The model assigns the long elevation with an entrance to the road on the east and repeats its rhythm on the west. It places the vertical name on the north end. The ground drops over two metres along the long walls in the terrain model, so the glazing follows local ground height. The entry position, canopy, proportions and materials are estimates. The small paved entry slopes up to the sidewalk. Two generated trees, five shrubs and one parked car no longer block this approach. The adjoining glazed hall and full forecourt visible in the pictures still need separate footprints. Window bays do not give a room inventory.

## The short wall on the office lane

Look north from the start of [the office ride](../index.html#office). A pair of doors and a stepped canopy sit under the broad green window. A narrower glass strip rises on the left. The [26 January 2021 panorama](https://map.baidu.com/@12617304.53,2612336.54,19z#panoid=09004800122101261333198735A&panotype=street&heading=60&pitch=12&l=19&tn=B_NORMAL_MAP) and [another view farther west](https://map.baidu.com/@12617296.58,2612331.91,19z#panoid=09004800122101261333173345A&panotype=street&heading=68&pitch=16&l=19&tn=B_NORMAL_MAP) show this return beside the curved office wall. The upper windows come in vertical pairs. No tall hotel inscription is visible on this end.

The stone landing, door hardware, metalwork, cabinet shapes and lighting are interpretations. The exterior keeps the existing footprint. Three generated trees and eight shrubs were removed from the paved approach. The model omits the temporary barriers and parked vehicles in the photograph. The east entrance visible from [the hotel walk](../index.html#hotelwalk) remains in place.

## Height remains uncertain

[SKYDB](https://www.skydb.net/building/822053061/guangzhou-clifford-hotel-resort-club/) reports 14 floors, [Agoda](https://www.agoda.com/clifford-hotel_5/hotel/guangzhou-cn.html) reports 15 and [Travel Weekly](https://www.travelweekly.com/Hotels/Guangzhou-China/Clifford-Hotel-and-Resort-p3854782) reports 17. The [Chinese booking-system case study](https://www.joyreserve.com/news/cases/qifujiudian) also says 17 but gives a different room count of 275. Neither a surveyed elevation nor a current approved floor schedule was available. The game keeps its 15-floor record and 47.5 m shell above the level base. The design distributes four podium levels, nine balcony rows and two upper glazed levels within that height, including the sign band.

## Checks

Run `node --test tests/hotel.test.mjs`. The exterior only attaches to the matching outline, name and floor count of record 922. Tests check outward winding, balcony counts, sign placement, distance to roads and a cap on submitted geometry. The model reuses existing wall, railing and window materials. Each glazed bay receives its own seed for the room shader.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
