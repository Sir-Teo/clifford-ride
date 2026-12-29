# 学院路 by 绿怡花园十六街 and 十三街

The two sites are well inside 祈福新邨. New posts are over 540 m from the mapped estate edge. Nothing north of the residential entrance at 十六街 has changed beyond its immediate approach. The checkpoint at z ≈ −523, its island, driveable lanes and diagnostic retry all remain in place.

## Evidence

Baidu captured both approaches on 3 May 2017. The links below open the original image tiles. Local x runs east and z runs south, in metres. Baidu points project about 8 m west of the mapped school road. Alignment follows road intersections, buildings and the aerial rather than copying camera positions directly.

* [十六街 from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705030930213189B&from=PC) shows the lowered striped arm, dark cone, yellow controller, straight arrow above 20 and a pale booth with a pink umbrella behind. [North side](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030930183739B&from=PC) shows booth number 28, emergency label and striped post. [Looking into 十六街](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030930183739B&from=PC) shows the raised arm and painted triangles beyond the service road. [Looking along 学院路](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800011705030930183739B&from=PC) shows the broader painted table. The phone number has been omitted.
* At 十三街, compare [the west verge from the north](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030930345119B&from=PC) and [from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030930372579B&from=PC). There is a continuous green fence and hedge. The two traffic discs stand inside the garden. The [hanging sign](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800011705030930324079B&from=PC) reads 学校路段 / 车辆慢行.
* The opposite [school driveway](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705030930345119B&from=PC) and [zebra](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800011705030930372579B&from=PC) show a metal folding barrier, pale posts, yellow grid, cones and bin. The green strip on the west remains unbroken in [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227760/427185). Compare [the visible opening at 十六街](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227759/427185).

The [March 2025 Open Day diagram](https://q4.itc.cn/images01/20250304/41814bdaf0394439bb3c6cb609a79ae2.jpeg) places 5号门 between 体艺楼 and 中学楼. The [March 2026 International programme](https://www.sohu.com/a/998368717_121293471) directs visitors to this gate. In the game the 24 folding leaves are parked beside the northern post. The [route through 小广场](school-film.md) extends the driveway with a 14 m paved walk to the forecourt. The gate opening, lettering, temporary signs and paving are estimates.

## Fit and checks

The [closer street views and revised walk](gate-five.md) cover the booth windows, the separate pedestrian entrance, the planted borders and the grade correction behind the gate.

The measured map correction removes just the last 18.40 m of prepared road 632. It now ends at the existing node on 635 at (221.4, −305.4). The villa service lane and the turn into 630 remain connected. The original source polylines, road IDs, 20 starting locations and all 380 directed journeys remain available. Fourteen route lengths change, all involving 千色园. School journeys in either direction gain 181.10 m and the other twelve gain about 0.50 m. The map comparison changes only road 632. Cars and buses continue on 学院路.

Positions, planting limits, materials, dimensions, barrier heights, cone spacing and the number of folding bays are estimates. The lowered arm is shortened to preserve the clear bike line. The driveway extends to x 267 behind the gate. The zebra is at station 291.5 on road 192, with two raised warning strips. One previously generated parked car falls within the crossing clearance. The painted tables at stations 184.5 on 192 and 22.9 on 630 share the standard tyre response. The first replaces the generic rubber strip.

Tests in `tests/college-gates.test.mjs` check topology, stale data, traffic, pavement, table lift, landmarks and collision clearances. Browser checks covered both directions on the two side streets and adjoining parts of 192 and 635, each at centre and ±0.69 m. All 48 compact and full runs completed. Street-level checks also caught a generic full-mode fence across the school opening, now split at the two gate returns.

## Booth 28 and the first two cars

Follow the [southbound approach](../index.html#survey/240/-413/210/-8/50/2.38) past the table, [look across at the booth](../index.html#survey/242/-402/270/-7/46/2.1), then [look west into 十六街](../index.html#survey/229/-395.9/270/-1/40/1.68).

* The 3 May 2017 [west side of the table](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705030930158549B&from=PC) shows a round cover north of the two striped markers. The [adjoining view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705030930158549B&from=PC) resolves a second grey canopy and scooter mirrors behind the hedge. The high hedge steps down to the lower flower bed here.
* The [next camera](https://map.baidu.com/@12616785.45,2611792.42,19z#panoid=09004800011705030930183739B&panotype=street&heading=250&pitch=-8) projects to approximately (231.32, −404.64) in local metres before aligning the camera to the mapped kerb. The [side street](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030930183739B&from=PC) shows the covered car and white saloon west of the yellow table along its south edge. Their spacing, the car models, the umbrella profile and the single scooter are estimates. The photographs capture temporary objects in 2017.
* The [May 2022 flight](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=154) at 02:31–02:40 puts the tree belt opposite the red track. The film and [school publications](wechat-sources.md) support the orientation of the school grounds. Neither resolves individual roadside fittings.

The markers sit 3.79 and 4.55 m west of the road centre at station 184.5. Their spacing leaves room for southbound traffic. Cars and buses stay on 学院路. The [walking check](../tests/estate-sixteen.cjs) follows the road into 十六街, passes both cars and returns via the booth pavement. Desktop Chromium and touch WebKit each covered 113.52 m in 450 steps. The largest vertical change was 8.1 cm or less.

Moving the inside marker 10 cm towards the kerb raised the narrowest sampled scooter gap from 7.6 to 17.6 cm. The smallest measured bus clearance was 67.5 cm. The scooter on 十六街 passed the parked row with about 24 cm to spare. These are simulated clearances.

At the [street entrance](../index.html#survey/233/-395.8/269/-5/55/2.32), the compact renderer with shadows refreshed went from 1,010 to 1,017 draw calls and 2,819,143 to 2,833,658 triangles. Across the estate, 17 fitted covers now share four sets of geometry. Reusing their vertex and index arrays avoided 1,610,436 bytes of duplicate buffers in each profile. Each car keeps its own suspension, position and visibility.
