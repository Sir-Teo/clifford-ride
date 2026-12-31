# The north side of 鸿福路

[Look west from the bus lane](https://teozeng.dev/clifford-ride/#buswest2023). A white booth stands under two trees beyond the crossing at the north end of 学院路. [Look back east](../index.html#survey/196/-591/83/-4.5/54/2.42) and the same booth is on the left. The smaller kiosk with a red roof light is on the school side, near [the circular 30 sign](xueyuan-road.md).

## Two passes in the same ride

The Route 1 recording was made on 6 August 2023. The bus stays on 鸿福路. Its two passes give views across the junction but do not show a ride down 学院路.

| Bus 1 frame | Visible detail |
| --- | --- |
| [01:15.50](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=75) | The zebra passes under the windscreen. Parked two-wheelers with dark and red bodywork cluster on the right beside the trees. A line of short black and yellow markers leads towards a pale booth. |
| [01:16.04](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=76) | A shallow curved roof projects over dark framed windows. A large violet panel faces the road, with a smaller one on the end. A low white barrier stands between the booth and traffic. |
| [06:13.30–06:13.97](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=373) | The return view separates the framed west end, the white rail, the clipped greenery and the striped markers. The towers are behind this side of the road. |
| [06:14.43](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=374) | The kiosk by the school crossing and the white truss bridge farther east help align the two passages. |

The [绿怡花园 flight near 02:58](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=178) gives wider context for the villa strip and tower blocks. The small roadside fittings come from the bus footage.

## Fit and limits

[The model](../hongfu-shelter.js) uses a 2.57 m wide base, a shallow barrel roof, a framed door, a 4.2 m rail and three angled scooters. The dimensions, hoop shape, door hardware, hedge length, tree clearances, scooter count and parking angles are estimates. Coloured rules stand in for unreadable writing. The footage does not identify the booth's operator or establish that temporary objects are still there.

The striped markers in the footage extend into the carriageway. In the game they stand along the kerb with breaks across both side roads so traffic retains the full lane. [The checks](../tests/hongfu-shelter.test.mjs) cover road clearances, the passage behind the rail, the roof profile, the tree crowns and both tyre contacts on each scooter. The same procedural model runs in both graphics modes.

## The curved roof from below

[Face the east end window](../index.html#survey/223.8/-602.8/299/0/54/1.65). In [the westbound approach at 01:15.91–01:16.21](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=75) a thin white rim curves over the dark end window. The mirror progressively covers it. [The reverse view at 06:13.30–06:13.80](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=373) places the opposite end behind the same low rail. The [school entrance photographs and event guide](wechat-sources.md#division-and-event-searches) concern the campus farther down 学院路. They provide no basis for school signage on this booth.

Twelve connected strips now describe the arch. Its 18 cm rise, 67 mm overhang beyond the recessed end panels and grey underside are estimates. The roof replaces 26 intersecting boxes with 72 quads, saving 168 triangles. Six chords per rail hoop save another 504 triangles with under 3 mm deviation from a semicircle. The booth and guardrail retain their collision outlines. No textures were added. The minified module grew 206 bytes under gzip with esbuild 0.28.2.

A 20.23 m return walk between the rail and window sill took 90 steps in both full Chromium and compact WebKit. The largest vertical change was under 1 cm.

At the linked view, both profiles drew 672 fewer triangles. Draw calls held at 470 in full and 185 in compact.
