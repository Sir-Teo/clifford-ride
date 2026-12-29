# From 小广场 to the science gallery · 中学楼科创长廊

[Start on the square](https://teozeng.dev/clifford-ride/#campus/high). Walk under the 中学 entrance, turn right and climb the [two flights](school-high-foyer.md). Turn right at the top. At the two bags and plant, turn **left**, opposite the open CA classroom. The window at the far end marks the east end of the walk.

| From the landing | Left | Right |
| --- | --- | --- |
| First pair of doors | The [Secondary classroom](secondary-optics.md) has sliding green boards, blue curtains and a row of hanging work. | In the [science gallery](school-science.md), pass the bamboo bridge and railway, then walk through the hexagonal opening to the workbenches. |
| Between the projecting piers | Follow the white cable towers across the model bridge. | Look for the liner’s painted bow, tiny trees and stepped decks. |
| Second pair of doors | In the [dining hall](school-dining.md) the centre aisle runs between the tables to the serving end. | In the [optics room](secondary-optics.md) follow the green benches to the microscopes. |

From the window seat, turn back past the models. Cross the hall to the [CA classroom](school-ca.md) or turn right at the direction board and return downstairs.

## What the photographs establish

The [March 2025 school competition report](https://guangdong.eol.cn/gdjc/202503/t20250318_2659086.shtml) describes the Secondary cruise ship challenge, earlier bridge projects and design boards in the school’s culture corridor. Several photos carry the 祈福英语实验学校 account credit. The fourth ship picture shows a white stepped superstructure, bright blue bow, waves, a red flag and greenery. The bridge pictures show narrow black roads, pale pylons, blue cloth and model boats.

Those pictures show tables in a turquoise and white courtyard. The game brings two models indoors to the [display tables](../school-bridge-project.js) and puts original illustrated design sheets behind them. Scale, hidden faces, construction details and table positions are estimates. The [liner](../school-cruise-project.js) uses the existing opaque material. Both models and the boards use the same six drawing batches as the rest of this gallery.

## What to compare in the films

- In the [CA film at 00:17](https://www.bilibili.com/video/BV1ft411Q7r5/?t=17), pause as the walker leaves the steps. The projecting wall, low green sign, cream tile joints and edging are visible behind him. [At 00:19](https://www.bilibili.com/video/BV1ft411Q7r5/?t=19), compare the turquoise leaf, observation pane, burgundy frame and doorstop. [At 01:23](https://www.bilibili.com/video/BV1ft411Q7r5/?t=83) look at the metal handrail and divided glazing. The six window lights across the far wall, seat and view of trees and towers are inferred.
- In the [same film at 00:57](https://www.bilibili.com/video/BV1ft411Q7r5/?t=57), look past the microscope to the colour of the worktop. [The next classroom shot](https://www.bilibili.com/video/BV1ft411Q7r5/?t=60) shows the sliding tracks and erasers.
- The [sports-day film at 03:41](https://www.bilibili.com/video/BV1CJ41127ms/?t=221) shows the top of the dining windows, pillar fittings and tables. Compare the service wall at [04:03](https://www.bilibili.com/video/BV1CJ41127ms/?t=243) and [04:44](https://www.bilibili.com/video/BV1CJ41127ms/?t=284).
- The [2026 school film at 02:07](https://www.bilibili.com/video/BV1n3XeBtEWA/?t=127) looks obliquely across the [science portal](https://teozeng.dev/clifford-ride/#school/science/12). At [02:11](https://www.bilibili.com/video/BV1n3XeBtEWA/?t=131), compare the ribbons in the [blue medal cabinet](https://teozeng.dev/clifford-ride/#school/science/13).
- The [2019 graduation pan](https://www.bilibili.com/video/BV1w4411K7jb/?t=123) places the outside entrance. The [open-day guide](https://www.sohu.com/a/866681099_121293471) locates activities in the Secondary building and courtyard. The intervening rooms, door orientations and assignment of the dining hall to this floor are estimates for the walk.

## Geometry and route checks

All five rooms and the stair landing share campus coordinates. The [walk controller](../school-secondary-walk.js) checks which rooms are visible through the doors and past the two full-height piers. Moving away releases the room geometry. The [gallery tests](../tests/school-secondary-gallery.test.mjs) check the room meshes against the building outline, trace sight lines across the thresholds and follow the compass back down to the square from 28 walkable photo positions. Three close-ups lean over desks. The [browser test](../tests/campus-walk.cjs) walks here from the parking booth on 学院路 via Gate 5 and the International Building.

### Cost of the connected rooms

The comparison with `0dd0abf` counts each of the five room models once, including the CA landing corridor and the new east gallery. The staircase is unchanged. These are totals for the models, not the number of triangles in any one frame.

| Geometry and painted surfaces | Before | With the gallery |
| --- | ---: | ---: |
| Compact triangles | 144,232 | 131,428 |
| Full triangles | 144,952 | 132,148 |
| Compact canvas pixels | 8,971,220 | 8,672,468 |
| Full canvas pixels | 16,471,248 | 16,305,744 |
| Drawing batches across all five rooms and the gallery | 55 | 60 |

The extra gallery adds six batches and the new science exhibit saves one. The browser builds the rooms as you approach or look into them. The [test looking at the ship](../tests/school-secondary-gallery.test.mjs) checks that the gallery is the only room drawn from that angle.
