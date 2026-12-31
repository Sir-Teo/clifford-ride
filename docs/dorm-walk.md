# Pink tile path beside the west dormitory

[Start on the path](https://teozeng.dev/clifford-ride/#campus/dormpath) or [compare the view in portrait](../index.html#survey/281.6/-14.56/267/1/74/1.9). Walk towards the dark gate and turn right just before it to reach the [covered walk](https://teozeng.dev/clifford-ride/#campus/arcade). The double gate stays closed.

Turn around at the photo start for the [rear walk to the kindergarten](rear-walk.md). Follow the pink tiles past the corner to reach the oval between the dormitories.

## Evidence and placement

The player's second photograph shows a narrow path of pale squares with two pink tiles along each edge. Pairs of pink rows also run across the path. A second walk branches right near the far end. The white building on the left has folded bays, shallow projecting slabs, divided windows and outdoor air conditioners. Three young trees grow between the building and the path. Arching palm fronds fill the right side. A low red hydrant stands left of the two dark gate leaves, with trees and parked cars beyond. The image is a reference only. All tiles, plants and fittings in the game are drawn procedurally.

The [dormitory comparison](academy-dorms.md) places paired window bays on the long walls of building 766. In the game, looking west along its north wall puts a folded façade on the left, the end of Lower Elementary on the right and the planted [学院路 parking shoulder](academy-front.md) in the distance. Those relationships motivated the placement. The photo alone cannot establish which side of the building was photographed.

In the foreground of Photo 2, ten pale tiles separate the two pink borders, giving fourteen tiles across. The [near corner of the turn](../index.html#survey/273.6/-14.56/286/-19/70/1.67) rounds outward while the pink border on the straight path continues past the junction. The grass looks worn along both edges. The game fits the tiles into a 1.92 m strip and repeats the pink bands every 24 rows, about 2.88 m.

[Look towards the hydrant](../index.html#survey/267.4/-14.55/256/-15/70/1.76). The photo shows a short red pipe against the wall, a clipped hedge behind its grille and a small rectangular fitting on the cap of the nearer pier. Paired pulls flank the centre seam. The crossed bars in the upper grille approximate a small repeated motif. The 3.5 m gate sits back from the street railings. The model treats the dark mark in the lawn as a small drain cover. The gate setback, slope, tile size, branch alignment, planting and drain construction are estimates. Beyond the visible turn, the path curves north to meet the covered walk on its centreline at x 274.17. The final five metres widen to 3.9 m and ease onto the existing level platform at z −53. This connection is inferred.

## Looking through the gate

In Photo 2 the mature trees behind the ironwork fork above the clipped shrubs. The crowns meet over the opening. A parked car and a patch of sunlit pavement show beneath them. The game places a tree on either side of this sightline and keeps the existing street fence and parking shoulder behind the gate. The foliage is an estimate. The actual distance from the gate to the road is unknown.

[Look back along the path](../index.html#survey/264.43/-14.57/89/1/73/1.71) to see the three slim trunks against the dormitory. The middle sapling stands at x 270.78, leaving a 2.4 m gap for the passage into the courtyard. This additional connection is inferred. [Look across the palms](../index.html#survey/282.5/-14.56/294/3/72/1.58) for the low, rounded leaves under the long fronds. At the gate the narrow concrete sill follows the cross slope of the ground. The square pier caps widen below their upper ledges.

## Checks

[Tests for both graphics modes](../tests/dorm-walk.test.mjs) check the fourteen-tile pattern, continuous border, curved edge, gate fittings, plant clearance, collision and arcade junction. Shorter strips on the fronds and open ends on the return grille reduce the whole path from 11,060 to 10,662 triangles in compact mode and from 12,740 to 12,006 in full mode. The grass and shoots reuse the existing leaf texture. Browser checks in portrait and landscape follow the path to the gate, turn north to the arcade and return past the dormitory.

## Lower windows facing the pink path

At the left edge of Photo 2, a white pier separates narrow ground-floor windows beneath the condenser shelf. The nearest sash has two vertical panes across three tiers. An outdoor unit above it shows a dark grid on the short end. The [pink path view](../index.html#survey/281.6/-14.56/267/1/74/1.9) repeats the pair below three folded bays, using the upper window guards and intake grid from the same texture. The exact spacing, grille pattern below the shelf and repeats farther down the wall are estimates.

The [graduation sequence at 03:28–03:30](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) tracks past palm beds, a railing and stairs on the covered walk. The [2021 boarding photograph](https://p8.itc.cn/images01/20211002/4342a8f7f7924bca9bec8f6b742d23b1.png) shows the room side of the windows. Neither establishes a specific exterior bay. Photo 2 is the direct reference here.

The [walk test](../tests/dorm-path-walk.cjs) follows one character through the west dormitory to its court, back along the pink path and into the kindergarten. Desktop Chromium and mobile WebKit both covered 216.94 m with a maximum step of 1.92 cm. The sashes and six condenser end panels use the existing dormitory glazing batch. At the linked view both profiles added 24 visible triangles. Draw calls held at 1,141 in full and 599 in compact.

### Condenser above the paired windows

[Look straight at the nearest unit](../index.html#survey/277.75/-15.75/180/0/34/4.3). In Photo 2, the fan sits behind a rectangular wire guard. The short face has two columns of dark slots. The pale service panel carries a tiny upper mark and a diagonal red and blue label. The game uses colour blocks for these marks. The blade count and wire spacing are estimates. The [2019 graduation walk](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) and [boarding sources](wechat-sources.md) help distinguish the adjacent arcade and the indoor air conditioner from this outdoor view. Reusing the fan design on the other dorm elevations is an inference.

The change reuses the glazing atlas and crops its grille for the six short ends. The linked view held at 511,479 triangles and 368 calls in desktop Chromium and 166,694 triangles and 161 calls in compact WebKit. The compressed source module grew by 246 bytes.

## The closed gate at the end of Photo 2

[Stand beside the paired pulls](../index.html#survey/263.45/-14.56/270/-9/61/1.58). In the centre of Photo 2, two tall pale rectangles flank the seam. A second pair of darker fittings sits lower and farther apart, across the thin rails. Their function is unclear. The model treats the light rectangles as backing plates and the glints on the darker fittings as narrow brass strips. Their depth, finish and spacing are estimates.

The crossed strips use both sides of the existing white material. The vertical bars end inside the rails or the coping beside the hydrant. Omitting the concealed ends brings the path to 10,598 triangles in compact mode and 11,942 in full. The paving, closed gate collision and branch to the arcade are unchanged.
