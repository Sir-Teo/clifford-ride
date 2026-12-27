# 福华路 at 第一街

The short stretch of 福华路 between 鸿福路 and 第一街 passes under a white entrance marked **2**. This is separate from the [larger gate on 祈福大道](gate-tower.md) and the [lit bridge on 福华路](fuhua-junction.md). Both renderers use the same opening, paired columns and glazed side rooms.

## Street evidence

* [Looking south from 鸿福路, 28 December 2022](https://map.baidu.com/@12617186.74,2612008.2,19z#panoid=09004800122212280837561156P&panotype=street&heading=180&pitch=7&l=19&tn=B_NORMAL_MAP) shows the low white returns, raised gold letters and large 2 on the west shoulder. A red flag and palm crowns rise above the crest. Two rows of lettering sit above a short level opening.
* [From 第一街, 2 May 2017](https://map.baidu.com/@12617185.89,2611976.34,19z#panoid=09004800121705021545231879B&panotype=street&heading=0&pitch=17&l=19&tn=B_NORMAL_MAP) resolves 祈福新邨 and CLIFFORD ESTATES, the diamond emblem and downlights under both faces. The line of the upper rim steepens towards the columns.
* [At the checkpoint](https://map.baidu.com/@12617183.31,2611992.0,19z#panoid=09004800121705021545126909B&panotype=street&heading=148&pitch=19&l=19&tn=B_NORMAL_MAP) and [beneath the opening](https://map.baidu.com/@12617183.31,2611984.6,19z#panoid=09004800121705021545196919B&panotype=street&heading=20&pitch=40&l=19&tn=B_NORMAL_MAP), also May 2017, show two deep fascia beams, pale ribbed roof panels, round gold columns over square stone plinths and raised islands with striped ends. [The east side](https://map.baidu.com/@12617197.84,2611981.14,19z#panoid=09004800121705021750008449B&panotype=street&heading=325&pitch=9&l=19&tn=B_NORMAL_MAP) shows green glass, bronze fins and a dark sill below the windows.

## Fit and limits

The crest is centred at (600.7, −584.25) over the 9 m carriageway. The roof spans about 15 m between shoulders, with 4.64 m between the two fascia faces. The estimated heights above the centreline are 8.5 m at the peak and 6.1 m under the centre beam. These dimensions interpolate between the two street approaches. The match uses a camera near (600.5, −604.26) facing south with 8° upward pitch, 55° vertical field of view and an eye height of 29.76 m in game coordinates.

The real checkpoint has more lane dividers than the two-way road network supports. The game keeps the zebra and both traffic lanes clear. Two outer islands hold readers and permanently raised arms. No new controls affect traffic. The dark plinths, booths and controls have collision boundaries. The palms, simplified diamond motif, flag pose, panel colours and warm pools at night are visual estimates. Seasonal trim, small notices and unreadable display text are omitted.

Run `node --test tests/fuhua-gate.test.mjs tests/fuhua-verge.test.mjs` for the roof opening, road clearance, lamp and planting checks. In both profiles the rider crossed under the gate from z = −563 to −614 and in reverse from −618 to −570 using the standard forward control. The photographs remain external references.
