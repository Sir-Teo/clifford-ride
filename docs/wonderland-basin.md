# The silver sculpture at 祈福广场

[Look across the reflecting pool](https://teozeng.dev/clifford-ride/#silverpool) towards Clifford Suites. Rotate or zoom to see the two ends of the steel shell. Change the light with **T** to pick out the uplights and their reflections. This view is also available in [compact 3D](https://teozeng.dev/clifford-ride/?quality=compact#silverpool).

## Reading the photographs

The [Panyu district photograph](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) shows a high beak on the left, a broad silver sweep touching the water near the viewer and a shorter curl touching it farther back on the right. The shadows inside the two ends and the sky reflected on the front help distinguish the separate edges. A narrow dark rim surrounds the pool. Low metal barriers follow the rounded ends and small spotlights stand in the water along the long sides.

The [Bilibili aerial at 00:21](https://www.bilibili.com/video/BV18R4y1A7tP/?t=21) and [the next angle at 00:26](https://www.bilibili.com/video/BV18R4y1A7tP/?t=26) show a small bright feature inside a dark oblong on the grass island between the roads. The dark glass tower stands across the forecourt. I used the 480 × 270 storyboard previews to check the relative positions. They do not resolve the railing, the lamp count or a reliable ground scale. The video and photograph remain with their publishers.

Behind the pool, two large pinkish panels have dark surrounds and narrow lamps on the piers. Six blue lights or windows form a horizontal strip to their right. The foreground paving has a small repeating dark motif and larger diamonds, with planters near the walls. See the [mall evidence](wonderland-evidence.md) for the orientation of the tower and the shopfronts beyond.

## What the ride estimates

[The basin](../wonderland-basin.js) keeps the existing 32 × 14 m site centred at game coordinates (535, −1007). Its corner radius, rail spacing, 26 lamps and level above the sloping ground are estimates. The approximately 13 × 7 m steel profile uses three curves to control the two edges and the crown. The raised rim, supports and hidden side are interpretations. The collision boundary retains the rectangular envelope at the rounded corners. [The forecourt](../wonderland-plaza.js) estimates the planter locations, panel sizes and paving module. The game preserves its mapped roads. The views show different surroundings at the island, particularly the drive and planting between the water and the tower.

The steel reflects the ride's sky and an approximation of the tower's window grid. The water shows a second, inverted copy of the shell, clipped to the pool as the camera moves. Small ripples and patches of light use the local surface coordinates. The reflection omits the thin rolled rim, the railing and passing traffic.

Run `node --test tests/wonderland*.test.mjs` to check the mesh winding, reflection symmetry, water level, road clearance, planting, camera framing and the rest of the shopping complex.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
