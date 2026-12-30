# 钟福广场 · Northern entrance

The open forecourt west of [福怡路](fuyi.md) runs past a blue glass lift, a tall red entrance and the supermarket sign. Ride west along the aisle between the parked cars and the entrance, or come back east through the bollards towards the covered shop windows.

## What the street cameras show

These six Baidu panoramas date from **4 November 2019**. The shop names and displays represent that period. Tenants, promotional wording and parked vehicles may have changed.

* The [optician and tea shop](https://map.baidu.com/@12615937.36,2612166.93,19z#panoid=09004800121911041543479388V&panotype=street&heading=93&pitch=6&l=19&tn=B_NORMAL_MAP) face the palms. A green fascia, white dental sign, cream piers and dark horizontal screens turn the corner. The glass has rows of frames behind the counter.
* The [view along the drive](https://map.baidu.com/@12615942.48,2612157.32,19z#panoid=09004800121911041543511128V&panotype=street&heading=263&pitch=0&l=19&tn=B_NORMAL_MAP) shows a curved glass lift next to the bank, scooters in front of the windows, five round bollards and a gap near their centre.
* [The east passage](https://map.baidu.com/@12615953.08,2612155.33,19z#panoid=09004800121911041543539368V&panotype=street&heading=90&pitch=16&l=19&tn=B_NORMAL_MAP) has a slatted ceiling with circular blue recesses, white rings and lights. Red estate agent signs and window cards face the small clinic.
* [The main entrance](https://map.baidu.com/@12615926.25,2612158.01,19z#panoid=09004800121911041541113658V&panotype=street&heading=217&pitch=12&l=19&tn=B_NORMAL_MAP) has a copper projecting lid, two dark inclined braces, slim vertical posters, blue lettering and a broad dark display above the doors.
* [Looking back past the palms](https://map.baidu.com/@12615892.97,2612156.81,19z#panoid=09004800121911041541032188V&panotype=street&heading=110&pitch=6&l=19&tn=B_NORMAL_MAP) shows parked rows, yellow bay outlines and the long bank of upper windows. [The western exit](https://map.baidu.com/@12615875.07,2612163.71,19z#panoid=09004800121911041539056498V&panotype=street&heading=192&pitch=9&l=19&tn=B_NORMAL_MAP) shows a large red 信和超市 panel and portable barriers.

[Esri aerial imagery of the northern block](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427174) helps locate the parking court and the turn against the east wing. Camera and map positions disagree most at the passage. The panorama looks along a passage where the current map puts solid building 1712. The ride keeps that footprint and places the short covered return on the open west side of the wall. It does not cut a shortcut through the building.

## Fit and checks

[The guarded northern elevations](../zhongfu-market.js) follow the unchanged outlines of 1705, 1706 and 1712. The overlapping 1708 outline is preserved in the source data. Its separate western gallery and the services on 1709 face the [open parking deck](zhongfu-deck.md). The upper window bands are an interpretation within the mapped roof heights. The bay counts, signs, interiors, pillar sizes, night colours and scooter positions are estimates. All artwork is drawn in the game.

[The court](../zhongfu-square.js) follows local ground plus 89 mm. Its parked rows and four palms leave the delivery aisle clear. [Tests](../tests/zhongfu-market.test.mjs) check the three northern outlines and service lane against the full and compact maps, the window sheets, canopy geometry, and clearance to vehicle footprints and fixed obstacles.

A browser check in both graphics modes drove west from (−549.66, −733.15) for 54 m, east from (−604, −732.3) for 64 m, and south from (−550.3, −768.7) for 33 m. The eastern pair of bollards is offset slightly to let a rider clear both the row and the parked scooters.

## Driving out of the shop-facing bays

The parking surface follows the November 2019 views above. From the shop-facing row, use the aisle between the shop walk and the yellow bay outlines. The game now accepts the return around either end and the strip between the back row and 钟屏岔道. The 5.6 m overlap at the north edge is an estimated join to the motor lane in game coordinates. The stone balls, planted islands, parked vehicles and scooters still constrain the turn. The shop walk remains outside the marked drive.

[Eleven departures](../tests/zhongfu-square-drive.cjs) start on foot, select the corresponding car, drive to road 281, stop and exit. The final positions are 25.38–43.85 m from their bays on desktop Chromium and compact touch WebKit. These are game routes with traffic paused. Access rules and current parking arrangements are unverified.
