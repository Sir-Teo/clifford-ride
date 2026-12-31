# 天湖居 · Pergola and hedge garden between 9座 and 10座

On 祈福天湖一街, look for [the red hydrant beside 9座](../index.html#survey/1475.4/367.2/322/-4/74/2.44). The path on its right leads across [a circle of paving](../index.html#survey/1468.6/358.31/338/9/77/2.04) and past the end of a curved pergola. [A second path](../index.html#survey/1485.32/340.1/251/-4/85/2.42) goes to a dark opening beneath 10座.

## Evidence

Baidu photographed the garden from six positions along the bend on **2 May 2017**.

* [Beside 9座](https://map.baidu.com/@12618135.61,2610949.95,19z#panoid=09004800121705021700457619B&panotype=street&heading=316) the pale path has darker edges, a hydrant and a group of short palms. Five slender columns with square stone feet support a line of beams and exposed rafters. Low clipped hedges border the circle.
* [Looking towards the middle](https://map.baidu.com/@12618143.24,2610959.79,19z#panoid=09004800121705021700482429B&panotype=street&heading=311), a dark curve crosses the paving and individual stones run away behind the first column. Vegetation grows over part of the timberwork. A [reverse view](https://map.baidu.com/@12618147.5,2610968.63,19z#panoid=09004800121705021700502689B&panotype=street&heading=276) shows the stepped plan of the hedges, gaps in the planting and the backs of two traffic signs.
* [Facing the hedge opening](https://map.baidu.com/@12618150.9,2610977.14,19z#panoid=09004800121705021700522659B&panotype=street&heading=270), the white post beside the mirror carries a right-turn arrow above a speed limit of 20. A red convex mirror stands on its own blue pole. A black and yellow strip runs across the lane.
* [Across from the side door](https://map.baidu.com/@12618150.9,2610988.51,19z#panoid=09004800121705021702433079B&panotype=street&heading=262), the second disc is a no-entry sign. A stone seat stands between the first post and the concrete path. A low white wall runs down one side. Above the opening are green windows, louvres and exposed pipes. [From the main entrance](https://map.baidu.com/@12618146.64,2610996.04,19z#panoid=09004800121705021702452389B&panotype=street&heading=279) one can see the corner columns, the green bay windows above them and the start of the side path.

## Fit and limits

The visible entrances and both complete tower footprints lie on the housing side of the [Tianhu checkpoint](horizon-east.md). Neither the parking spur nor the booth opposite is part of the work. Checked against the first 祈福新邨 polygon and the 天湖居 district, the full footprints clear the respective boundaries by at least 17.54 m and 11.50 m. The garden fixtures and new paving clear them by 14.30 m and 8.51 m. A 3.76 m buffer around the road bend, including the new pavement and strip, also fits both boundaries.

The brick pavement follows the inside of road 241 from station 488.50 m to 536.37 m, meeting the [north walk](horizon-paths.md). The two lowered mouths centre on 491.87 m and 522.38 m. The speed strip uses a full straight section at station 508.5 m, near [the mirror](../index.html#survey/1481.5/357.45/287/-6/71/2.56). The original centreline and underlying terrain stay in place.

The circular terrace is centred at (1466.4, 354.13), with a fitted radius of 4.67 m. The camera positions differ by several metres from the mapped road. Distances, grade, hedge layout, stone spacing, planting, pergola colours and bench positions are estimates. The mirror uses the game's metallic finish. It does not display live traffic. The paving stops at the last visible stones. No further connection or public route is assumed.

On tower 1144, the [custom wall panels](horizon-returns.md) now include edges 6–8 facing this garden. The door is closed. Its function and the arrangement indoors are unknown. Window repeats above the lower levels are inferred. Both profiles retain the angled corner glazing. Compact graphics simplify the second grille and the mouldings at roof level across this group of towers.

## Checks

[Site tests](../tests/horizon-pergola.test.mjs) check the five supports, 21 rafters, all nine stepping stones, both pavement openings, the speed strip and agreement between rider height and the rendered surfaces. [Other tests](../tests/horizon-returns.test.mjs) check the doorway wing and its clearances. Both graphics profiles were inspected at 715 × 402 pixels. With moving traffic disabled, 24 rides covered the two approaches in both directions and along three lines. All reached their destinations. The largest height change over a 50 ms tick was 12.5 cm at the rear stepping stones and 2.1 cm along the door approach. Roads 240 and 241 completed in both directions and graphics modes without retries.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with Baidu.

## Lower beam and circular terrace

[Stand inside the circle](../index.html#survey/1466.4/354.13/302/11/74/1.61). A timber below the rafters links the columns against the pale wall. Compare the [first angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021700457619B&from=PC) with the [next view around the bend](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021700482429B&from=PC) and [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021700482429B&from=PC). The game fits four straight spans to the five columns. The height, timber sizes, turned stone profile and vine distribution are inferred. The hydrant beside the wall straddles the [left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021700457619B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021700457619B&from=PC) tiles. A dark tip rises above the wider red fitting. The symmetrical outlets and colours are estimates.

The [round trip](../tests/horizon-pergola-walk.cjs) follows the lowered mouth through the centre of the circle and along the line of stones. It ends at the last visible stone before returning to the same pavement. Desktop Chromium and compact WebKit covered 48.55 m each, with a maximum height change of 8.85 cm. The path samples are shared across adjacent slabs, cutting terrain lookups for the garden from 2,593 to 1,717 during construction.

The radial paving shares vertices between stones of the same shade, reducing 1,024 vertices to 644 without changing the 512 triangles or their diagonals. The turned column heads use a single open profile with the ends inside the adjoining stone. Including the additional beams and hydrant, the garden saves 304 triangles in full and 116 in compact mode. The painted fitting shares the existing plain material. In compact mode this avoids bringing additional metal geometry into view from the path.

Across five matching views of the terrace, hydrant and column heads, the changes here and at 7座, 8座 and 13座 together saved 324–460 rendered triangles in desktop Chromium and 304–356 in mobile WebKit compared with 67b618a5. Draw calls stayed unchanged. The eleven minified JavaScript bundles grew by 1,283 bytes combined after gzip at level 9.
