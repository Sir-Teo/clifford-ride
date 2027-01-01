# Behind the school on 福荫路

[Stand in the gate 3 yard](../index.html#bike/397.6/-152.6/-1.571), or [look at the gate from the road](../index.html#bike/410/-150/-1.571). The model is [academy-back.js](../academy-back.js), with its measurements in [academy-back-plan.js](../academy-back-plan.js).

## What the views show

Baidu drove this road on 2 May 2017, the only date offered. These captures look west at the school:

| Capture | What to compare |
| --- | --- |
| [09004800121705021609181749B](https://map.baidu.com/#panoid=09004800121705021609181749B&panotype=street&heading=270&pitch=0) | Gate 3, its booth, the curved theatre wall and the dock |
| [09004800121705021609137589B](https://map.baidu.com/#panoid=09004800121705021609137589B&panotype=street&heading=270&pitch=0) | South flank, steel stair and pump room |
| [09004800121705021609264409B](https://map.baidu.com/#panoid=09004800121705021609264409B&panotype=street&heading=270&pitch=0) | Louvres in the blank pool wing wall |
| [09004800121705021609246199B](https://map.baidu.com/#panoid=09004800121705021609246199B&panotype=street&heading=270&pitch=0) | Clipped ficus, tree belt and angled bays |
| [09004800121705021609044179B](https://map.baidu.com/#panoid=09004800121705021609044179B&panotype=street&heading=270&pitch=0) | Kindergarten gate and the stair at its north end |
| [09004800121705021608592789B](https://map.baidu.com/#panoid=09004800121705021608592789B&panotype=street&heading=270&pitch=0) | Teal panels and tall ground floor windows through the trees |
| [09004800121705021608512239B](https://map.baidu.com/#panoid=09004800121705021608512239B&panotype=street&heading=270&pitch=0) | Steps, cream hoarding and orange lockers |

Esri World Imagery and its Wayback release 13192 supply the line of the lane, the blue court and the path behind the trees.

## Filmed, overhead or inferred

| Detail | Basis |
| --- | --- |
| Gate 3 booth, ③ disc, concertina gate, box junction, boards, posts and cones | Filmed. Sizes are scaled from the panorama |
| Curved wall, panels, pilasters, two vents and dock with its door and crates | Filmed. Depth of the dock is inferred |
| Roof plant and the inner face of the parapet | Inferred |
| Steel stairs on the theatre flank and the kindergarten end | Filmed. Number of treads is inferred |
| Pool wing with two storeys, no windows and louvres | Filmed. The game had three storeys and a row of windows here |
| Annex block | Filmed walls, overhead roof. Doors, bins and the court behind are inferred, apart from an awning |
| Pump room | Filmed. What it holds is a guess |
| Fence, piers, hedge blocks, trees and angled bays | Filmed. Individual cars, gaps and spacing are invented |
| Lane, forecourt and path | Overhead. Joints and surface are inferred |
| Kindergarten elevation | Filmed through trees. Window divisions on the top floor are inferred |
| Terrace, hoarding, lockers and bins | Filmed in 2017. Later overheads show a small building near its north end, which is not modelled |
| Night lamps | Inferred positions |

The wicket at gate 3 was shut in 2017. It stands open here so that the yard can be walked. Notices carry no invented wording. The game keeps its kerb between the carriageway and the bays, although the two were almost level in the street views.

## Checks

`node --test tests/academy-back.test.mjs` walks from the road through the wicket, north to the pool wing and south to the dormitory. It also checks wall directions, lane levels, map taps and the triangle budget.
