# 福华路 × 迎福路

[Start on 福华路](../index.html#fuhuaride) facing south. The left turn goes past the club and under the enclosed office bridge. Going straight takes you towards the open Wonderland bridge. Turn right for the [Clifford Suites shopfronts](suites-shops.md).

## Street references

- The [westward view](https://map.baidu.com/@12617209.14,2612336.65,19z#panoid=09004800122212280907227586P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) and [east crossing](https://map.baidu.com/@12617220.34,2612336.78,19z#panoid=09004800122212280907211026P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) in December 2022 show zebra paint across a broad, continuous expanse of concrete. Notice the two horizontal signal booms, white lane arrows and the approach to the club. The [reverse view](https://map.baidu.com/@12617182.66,2612336.42,19z#panoid=09004800122212280907262276P&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) also shows paired covers and shallow service panels.
- The [southward view](https://map.baidu.com/@12617190.16,2612356.12,19z#panoid=09004800122212280915190476P&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) shows a short black and yellow refuge with reflector posts. The [slip road](https://map.baidu.com/@12617200.82,2612346.07,19z#panoid=09004800122101261342256135A&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) and [parking approach](https://map.baidu.com/@12617205.91,2612390.22,19z#panoid=09004800122101261342316465A&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) from January 2021 show the blue parking sign, white barrier and palms.
- The [office approach](https://map.baidu.com/@12617264.25,2612336.46,19z#panoid=09004800122101261333400795A&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) has a yellow centre line and green dividers towards the bridge. [Overhead imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427191) places the side lanes, traffic islands and zebra crossings relative to the [western approach](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427190).

## Fit and behaviour

The two existing one-way routes and road 245 retain their original routing points. The [junction](../fuhua-junction.js) checks each route and the club access road before replacing the inner kerbs. The service lane on the north side ends in a turn across the parking entrance. At the convention centre the two mapped stretches of zebra paint work as a single pedestrian crossing. Walkers approaching disconnected pavements turn back.

The widths, setbacks, road seams, signs, number of poles and planting positions are estimates. Crossing spacing is compressed to meet the existing club forecourt and road geometry. The signals use a simulated minute with 21 seconds green, three seconds amber and six seconds for traffic to clear before the opposite axis goes green. Cars, buses and scooters brake at their respective lines. The player controls the bicycle through the lights.

Run `node --test tests/fuhua*.test.mjs tests/pedestrian-fuhua.test.mjs`. The [street review](street-review.md) includes a ride start and six views for checking the junction and the hotel.
