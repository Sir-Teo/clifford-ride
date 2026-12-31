# From Gate 1 to the lawn · 正门广场

[Start on 学院路](https://teozeng.dev/clifford-ride/#xueyuan/facade) across from [Gate 1](academy-portico.md). Follow the tiled strip between the open gates. Pass either side of the flag and cross the short drive to the four lawns. The white [Administration entrance](academy-plaza.md#administration-passage) faces you across the central circle. Climb the steps into the [theatre](school-theatre.md) and return by the other side of the pole. This is a route in the game. The film establishes the sightline as far as the steps.

[Start by the ball](https://teozeng.dev/clifford-ride/#campus/kick) and walk forward to kick it toward 小学. Hold **Shift** or the run control for a longer kick. The ball rolls faster over the tiles, slows on the grass and bounces at the outer edge of the play area. Choosing **Football on the lawn** again puts it back.

## Reading the background in the CA film

The [CA high school film](https://www.bilibili.com/video/BV1ft411Q7r5/) cuts from a flight across the school gate to a series of ground-level shots. The three different gables, curved planting beds and the walk under the vines distinguish the sides of the plaza. The [school gallery, overhead view and campus plan](academy-plaza.md) supply the larger layout.

| Film time | Compare in 3D | Details used |
| --- | --- | --- |
| [00:02–00:05](https://www.bilibili.com/video/BV1ft411Q7r5/?t=2) | [Gate 1 flyover](https://teozeng.dev/clifford-ride/#flag2018) | The underside of the peaked roof frames the pole. A pink base separates two groups of three palms. Between the trunks are four smaller clipped crowns. The pole overlaps the peak of Administration. The canopy behind the left pergola is higher and darker than the one on the right. |
| [00:10–00:13](https://www.bilibili.com/video/BV1ft411Q7r5/?t=10) and [01:35–01:39](https://www.bilibili.com/video/BV1ft411Q7r5/?t=95) | [North gable](https://teozeng.dev/clifford-ride/#plaza2018) | The left turn reveals the tiled columns, a step and a framed panel. The later pass resolves the earlier 中学 and SECONDARY lettering. The [regular walk](https://teozeng.dev/clifford-ride/#campus/upper) retains the elementary gallery lettering. |
| [01:27–01:29](https://www.bilibili.com/video/BV1ft411Q7r5/?t=87) | [Plaza path](https://teozeng.dev/clifford-ride/#campus/courtyard) | A slotted channel follows the curved coping, separated by one pale tile. |
| [01:42–01:43](https://www.bilibili.com/video/BV1ft411Q7r5/?t=102) | [Twin palms](https://teozeng.dev/clifford-ride/#palms2018) | Two trunks rise behind the vine-covered southwest return. A low guardhouse shows beyond the path. |
| [01:46](https://www.bilibili.com/video/BV1ft411Q7r5/?t=106) | [Blue stool](https://teozeng.dev/clifford-ride/#stool2018) | The low camera faces SECONDARY across the tiled walk. An open-sided blue stool stands at the edge of the grass. |
| [01:49–01:51](https://www.bilibili.com/video/BV1ft411Q7r5/?t=109) | [Ground-level football](https://teozeng.dev/clifford-ride/#play2018) | The opposite gable reads ELEMENTARY. The white ball has dark panels and small red patches. The grass is shorter and warmer than the hedge leaves. |

## Through the gable

Pause the [CA film at 00:02.87, 00:03 and 00:03.52](https://www.bilibili.com/video/BV1ft411Q7r5/?t=2). The sloping beam moves up across the sky. The palms overlap the lower ends of both galleries. A short, lighter strip follows the pole base. At [00:05](https://www.bilibili.com/video/BV1ft411Q7r5/?t=5) the pole slides to the right of Administration and reveals the stair. The [school’s showcase film at 01:59](https://cliffordschool.org/wp-content/uploads/2025/03/clifford-international-school-showcase-banner.mp4#t=119,120) confirms two groups of three palms on the island. The [2020 profile](https://sz.linstitute.net/archives/1466) credits the school’s public WeChat account for its [view from 学院路](https://oss.linstitute.net/wechatimg/2020/11/qifu.png). The visible lamps and trim are useful for the outer gate. The street picture does not show the height of the flagpole.

The [3D camera](https://teozeng.dev/clifford-ride/#flag2018) looks through the opening from above 学院路. The model estimates a pole 9.73 m above the grass, palm crowns beginning about 3.7–4.4 m up the trunks and a camera pitch of 4.08° down. The four rounded shrubs, diagonal leaf scars and feathery fronds share the [avenue planting texture](../xueyuan-planting.js). The small planting beds flank the plinth so they leave the centre path open. The sloped walk meets a low extra tread on the street side. The number of treads, bed edges and metal fittings are inferred.

## Checking the fit

The [projection checks](../tests/academy-forecourt.test.mjs) compare approximate points marked on the source frames with the matching locations in the model. Each pair gives horizontal and vertical pixels from the upper left of the 852 × 480 frame, including the black bars. These are the points used to set up the cameras. A close projection can still come from several possible layouts.

| Time | Landmark | Film (x, y) | Model (x, y) |
| --- | --- | --- | --- |
| 00:03.00 | Inside peak of Gate 1 | 416, 67 | 408, 71 |
| 00:03.00 | Tip of flagpole | 450, 125 | 464, 123 |
| 00:03.00 | Two nearest palm crowns at trunks | 312, 331 and 598, 331 | 313, 335 and 606, 330 |
| 00:03.00 | Centre of circular lawn | 460, 270 | 465, 273 |
| 00:03.00 | Administration peak | 462, 145 | 451, 137 |
| 00:03.00 | Secondary peak | 163, 182 | 171, 172 |
| 00:03.00 | Elementary peak | 766, 172 | 740, 177 |
| 01:46 | Blue stool | 445, 231 | 434, 253 |
| 01:49 | Centre of ball | 492, 353 | 493, 351 |

The largest remaining horizontal difference in this comparison is 26 pixels at the Elementary peak. We kept the classroom and walk in the same position. The exact lens, building heights and planting dates are unknown. Wider and taller screens show different margins.

[Look down at the blue stool](https://teozeng.dev/clifford-ride/#survey/298.22/-154.32/32/-31/55/1.06). In the [CA film at 01:45.8 and 01:46.2](https://www.bilibili.com/video/BV1ft411Q7r5/?t=105), a low crossbar spans the splayed legs with daylight underneath. [Look across the tiles from the film viewpoint](../index.html#stool2018). In both frames the opening above the crossbar extends almost to the seat. The sitter hides the top. The handhold, bevels on the rim and precise taper are inferred. The moulded edge replaces four separate supports beneath the seat, reducing the stool from 160 to 128 triangles without another texture.

The [plinth, pole and stool dimensions](../academy-forecourt.js), individual trees, flag movement and starting position of the football are estimates. The [ball model](../school-lawn-play.js) uses stitched pentagons and hexagons. A circular boundary keeps it within reach on the four lawns and crossing paths. The stool and ball represent a moment in the 2018 film. They are movable props in the footage, and there is no evidence they were permanent fixtures.

## Another court in the graduation film

[Face west along the basketball courts](https://teozeng.dev/clifford-ride/#sideline2019). The [opening aerial](https://www.bilibili.com/video/BV1w4411K7jb/?t=0) shows four tall teal window banks with small openings on both end towers. The [tilt at 03:55–03:58](https://www.bilibili.com/video/BV1w4411K7jb/?t=235) looks back at those windows past a projecting canopy, white screen, clipped hedge and pink-edged tiles. A red bin stands at the far end. Compare the [2020 gallery and aerial](academy-exteriors.md#the-court-between-the-hall-and-the-poolside-block).

The [four-bank façade](hall-east.md) spans the recreation building and the east end of the International Building. A continuous portico along its foot meets the pink paving at the shaded opening. Follow the [inferred stair behind the opening](international-wing.md#from-room-108-to-the-south-courts) to 108, or stay outside to reach 小广场. The [reverse angle from 08:39](https://www.bilibili.com/video/BV1w4411K7jb/?t=519) helps place the [white screen, hut and bins](court-sideline.md) relative to the [different basket frames](school-outdoor-basketball.md).

The [earlier tracking shot at 03:28–03:31](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) shows circular skylights, a white rail on a low wall, palms and a court. A second passage appears after the cut. The square windows, planting and handrails give too little evidence to decide whether this is part of the [Lower Elementary arcade](https://teozeng.dev/clifford-ride/#campus/skylights). That walk retains its photo-based layout.

### Switching the north gable

The regular walk uses 小学 and ELEMENTARY. The six 2018 CA views use 中学 and SECONDARY. Each changing label now has one surface with a choice of two materials. Previously, the distance check could make both surfaces visible after a camera move. The [film transition test](../tests/campus-photos.cjs) checks the English surface and material after each move, including the return from the historical views. The [plaza tests](../tests/academy-plaza.test.mjs) also check the Chinese pair and the sign while hidden.
