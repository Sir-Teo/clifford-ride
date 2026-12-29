# From Gate 1 to the lawn · 正门广场

[Start by the ball](https://teozeng.dev/clifford-ride/#campus/kick) and walk forward to kick it toward 小学. Hold **Shift** or the run control for a longer kick. The ball rolls faster over the tiles, slows on the grass and bounces at the outer edge of the play area. Choosing **Football on the lawn** again puts it back.

## Reading the background in the CA film

The [CA high school film](https://www.bilibili.com/video/BV1ft411Q7r5/) cuts from a flight across the school gate to a series of ground-level shots. The three different gables, curved planting beds and the walk under the vines distinguish the sides of the plaza. The [school gallery, overhead view and campus plan](academy-plaza.md) supply the larger layout.

| Film time | Compare in 3D | Details used |
| --- | --- | --- |
| [00:02–00:05](https://www.bilibili.com/video/BV1ft411Q7r5/?t=2) | [Gate 1 flyover](https://teozeng.dev/clifford-ride/#flag2018) | The white peak passes below the camera. A low pink rectangle supports the pole in the gap between two groups of palms. The pole overlaps the peak of Administration. The canopy behind the left pergola is higher and darker than the one on the right. |
| [00:10–00:13](https://www.bilibili.com/video/BV1ft411Q7r5/?t=10) and [01:35–01:39](https://www.bilibili.com/video/BV1ft411Q7r5/?t=95) | [North gable](https://teozeng.dev/clifford-ride/#plaza2018) | The left turn reveals the tiled columns, a step and a framed panel. The later pass resolves the earlier 中学 and SECONDARY lettering. The [regular walk](https://teozeng.dev/clifford-ride/#campus/upper) retains the elementary gallery lettering. |
| [01:27–01:29](https://www.bilibili.com/video/BV1ft411Q7r5/?t=87) | [Plaza path](https://teozeng.dev/clifford-ride/#campus/courtyard) | A slotted channel follows the curved coping, separated by one pale tile. |
| [01:42–01:43](https://www.bilibili.com/video/BV1ft411Q7r5/?t=102) | [Twin palms](https://teozeng.dev/clifford-ride/#palms2018) | Two trunks rise behind the vine-covered southwest return. A low guardhouse shows beyond the path. |
| [01:46](https://www.bilibili.com/video/BV1ft411Q7r5/?t=106) | [Blue stool](https://teozeng.dev/clifford-ride/#stool2018) | The low camera faces SECONDARY across the tiled walk. An open-sided blue stool stands at the edge of the grass. |
| [01:49–01:51](https://www.bilibili.com/video/BV1ft411Q7r5/?t=109) | [Ground-level football](https://teozeng.dev/clifford-ride/#play2018) | The opposite gable reads ELEMENTARY. The white ball has dark panels and small red patches. The grass is shorter and warmer than the hedge leaves. |

## Checking the fit

The [projection checks](../tests/academy-forecourt.test.mjs) compare approximate points marked on the source frames with the matching locations in the model. Each pair gives horizontal and vertical pixels from the upper left of the 852 × 480 frame, including the black bars. These are the points used to set up the cameras. A close projection can still come from several possible layouts.

| Time | Landmark | Film (x, y) | Model (x, y) |
| --- | --- | --- | --- |
| 00:03.90 | Tip of flagpole | 449, 103 | 441, 91 |
| 00:03.90 | Centre of circular lawn | 449, 264 | 458, 272 |
| 00:03.90 | Administration peak | 448, 133 | 446, 112 |
| 00:03.90 | Secondary peak | 163, 182 | 155, 168 |
| 00:03.90 | Elementary peak | 766, 172 | 743, 175 |
| 01:46 | Blue stool | 445, 231 | 434, 253 |
| 01:49 | Centre of ball | 492, 353 | 493, 351 |

The camera sits just over the gate so the roof clears the lawn. An exact fit would require better height measurements, a calibrated lens and a record of the earlier buildings. Wider and taller screens also show different margins.

The [plinth, pole and stool dimensions](../academy-forecourt.js), individual trees, flag movement and starting position of the football are estimates. The [ball model](../school-lawn-play.js) uses stitched pentagons and hexagons. A circular boundary keeps it within reach on the four lawns and crossing paths. The stool and ball represent a moment in the 2018 film. They are movable props in the footage, and there is no evidence they were permanent fixtures.

## Another court in the graduation film

[Face west along the basketball courts](https://teozeng.dev/clifford-ride/#sideline2019). The [opening aerial](https://www.bilibili.com/video/BV1w4411K7jb/?t=0) shows four tall teal window banks with small openings on both end towers. The [tilt at 03:55–03:58](https://www.bilibili.com/video/BV1w4411K7jb/?t=235) looks back at those windows past a projecting canopy, white screen, clipped hedge and pink-edged tiles. A red bin stands at the far end. Compare the [2020 gallery and aerial](academy-exteriors.md#the-court-between-the-hall-and-the-poolside-block).

The model uses the poolside teaching block for the left wall. The gap at the far corner is wider in the game. [The path](../school-court-walk.js) takes space from the ends of the three practice areas along that wall. The baskets, shooting arcs and full courts keep their original positions. Path width, bin count and the two canopy positions are estimates.

The [earlier tracking shot at 03:28–03:31](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) shows circular skylights, a white rail on a low wall, palms and a court. A second passage appears after the cut. The square windows, planting and handrails give too little evidence to decide whether this is part of the [Lower Elementary arcade](https://teozeng.dev/clifford-ride/#campus/skylights). That walk retains its photo-based layout.
