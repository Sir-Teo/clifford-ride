# 钟福广场 · Parking deck and arcade

From the southern parking court, ride north under the footbridge between the pink arcade and the teaching block. A cross aisle leads west through the vaults to the furniture shops. Both are accessible in both graphics modes.

## Street evidence

Baidu panoramas dated 4 November 2019 show the following features.

* The [east service lane](https://map.baidu.com/@12615946.04,2611947.36,19z#panoid=09004800121911041535520988V&panotype=street&heading=240&pitch=8&l=19&tn=B_NORMAL_MAP) has a narrow footbridge with open steel rails, a pink tiled apron, high louvres, parked cars, cones and [repair bays beneath office windows](https://map.baidu.com/@12615942.65,2611934.85,19z#panoid=09004800121911041544472628V&panotype=street&heading=90&pitch=10&l=19&tn=B_NORMAL_MAP). The [bridge also appears in May 2017](https://map.baidu.com/@12615939.24,2611932.16,19z#panoid=09004800011705051138400669B&panotype=street&heading=6&pitch=14&l=19&tn=B_NORMAL_MAP).
* The [southern entrance](https://map.baidu.com/@12615936.69,2611892.72,19z#panoid=09004800121911041537533488V&panotype=street&heading=280&pitch=10&l=19&tn=B_NORMAL_MAP) shows the red 钟福教育城 pillar lettering. [Inside the west bays](https://map.baidu.com/@12615880.37,2611893.2,19z#panoid=09004800121911041538045028V&panotype=street&heading=0&pitch=15&l=19&tn=B_NORMAL_MAP) the arched beams carry suspended lights and red pipes.
* The [western lane](https://map.baidu.com/@12615873.49,2611944.24,19z#panoid=09004800121911041534310058V&panotype=street&heading=132&pitch=8&l=19&tn=B_NORMAL_MAP) has a long banner under the deck, [reddish furniture shop fascias](https://map.baidu.com/@12615872.65,2611933.4,19z#panoid=09004800121911041534325708V&panotype=street&heading=265&pitch=6&l=19&tn=B_NORMAL_MAP) and a [projecting pink stair tower](https://map.baidu.com/@12615880.81,2611876.35,19z#panoid=09004800121911041537336358V&panotype=street&heading=24&pitch=8&l=19&tn=B_NORMAL_MAP).
* The [aerial view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427174) shows three blue roof courts and a paler quadrant. The latter is left unmarked.

## Placement and checks

[The source guard](../zhongfu-site.js) checks all three records and the 福怡路 site. The broad outline of 1708 overlaps the northern hall, parking deck and lanes, so the scene uses a narrower western gallery for its shell. The original record remains available for survey comparisons. Both maps retain the roof of 1707. Only the supports, stairs, shopfronts and vehicles at street level stop the rider below. The commercial strip at 1709 keeps its mapped outline.

Roof and floor heights follow the ride's terrain and building conventions. The width of the western lane, column count, upper floor arrangements, shop and banner wording, tenants, parking occupancy and court markings are estimates. The stairs, bridge and courts are visual features. The game does not model every upper driveway or provide rooftop access.

[Regression checks](../tests/zhongfu-deck.test.mjs) cover the two passages, vehicles, registered roofs and geometry costs. Browser rides in both profiles covered 109.71 m north from (−546.3, −469) and 65.17 m west from (−541.6, −533.5) without collision. To view the bridge use (−542, −548), heading 213°, 11° up, vertical field of view 69°, 1.84 m above terrain. For the west arcade use (−607, −551), heading 150°, 7° up, 68° field of view at the same height.

## Driving out along the west wall

From the [west bay](../index.html#bike/-599.13/-568/0), pull forward between the pillars. Turn left, then left again out of the vault. Turn right at the end of the apron and keep to the right of the red dividers. The loading lane meets service road 424 at the north end. Previously the lane was missing, which stopped a car in the middle of the approach once it reached the limit for manoeuvring near its bay.

The 4 November 2019 Baidu sequence shows the [turn beside the pink deck](https://map.baidu.com/@12615863.22,2612010.6,19z#panoid=09004800121911041530522148V&panotype=street&heading=145), [low concrete walls, red barriers and a yellow centre mark](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800121911041530479958V&from=PC), and [the change to striped posts](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800121911041530388648V&from=PC). [Looking back](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800121911041533308868V&from=PC) shows the transverse yellow strips. The [service elevation](https://map.baidu.com/@12615861.47,2612086.02,19z#panoid=09004800121911041530404838V&panotype=street&heading=90) has tall pale panels, projecting piers and a dark band below. These replace the default row of shops on the long west face of 1705.

The two camera traces fall partly inside the surveyed building. The reconstruction aligns the aisle to the west wall and road 424, shifting the centre west by roughly 4–7 m. The existing terrain sets the grade. The form of the merge, counts and spacing of barriers, wall lengths and depth of the shaded openings are estimates. The game keeps the building closed and uses the lane for player circulation only. No new traffic or roof records are needed.

Run [the driving check](../tests/zhongfu-drive.cjs) with Playwright and a local server, for example `RIDE_URL=http://127.0.0.1:8794/ node tests/zhongfu-drive.cjs`. Desktop Chromium and touch WebKit both reached (−624.99, −723.83), **156.39 m** from the bay, and stopped 2.28 m inside the road edge. The check uses F or the touch button and feeds steering and pedals at 50 ms intervals. The lane and dividers use 2,494 triangles before batching and reuse existing materials. The replacement elevation adds fewer than 550 triangles before deductions for the former shops.
