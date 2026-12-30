# 康怡雅园 · detached villas

The [entrance photograph](https://img7.jiwu.com/xiaoqupic/20/0183/183527_m.jpg) reads 康怡雅园 and KORNVILLE. These houses occupy a triangular site around a circular garden. The [康怡居 walk-ups](kangyi-evidence.md) stand across the avenue.

## Matching the roofs

[Andy’s aerial](https://www.bilibili.com/video/BV1wt4y1s7S8/) was published on 24 May 2022. These are approximate times from public storyboard samples. Full playback was unavailable and the capture date is unknown.

| Time | What the samples show |
| --- | --- |
| [00:45–00:55](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=45) | Straight rows with pale end walls, orange hipped roofs and bright eaves. A smaller roof projects from the long rectangle to form an L or a T. The return changes sides. |
| [01:20](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=80) | The curved houses turn individually around the circular garden. |
| [01:45](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=105) and [02:20](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=140) | The creator annotates examples of the 177, 234 and 260 m² types. These figures describe total floor areas. The annotations cannot assign every individual outline. |
| [02:45–03:00](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=165) | The long diagonal perimeter row meets the avenue. At 03:00 the label 康怡居 identifies the apartment rows beyond it. |

The [Fang gallery](https://www.fang.com/xiaoqu/gz-2811625602/) adds an [oblique view along the perimeter](https://img3.soufunimg.com/viewimage/agents/2013_11/22/M09/08/FF/wKgFr1KPTU2IeOGDAAPN2uMpBv0AAODtgFfRJEAA83y524/1400x1050.jpg?t=1) dated 22 November 2013 in its file path. Several consecutive L-shaped roofs have their short wing facing the lane. The [flank view](https://imgs.soufunimg.com/viewimage/house/2012_04/26/gz/1335424844889_000/1400x1050.jpg?t=1) dated 26 April 2012 shows red tile hips with narrow, stepped white eaves, small square service windows and exposed AC shelves. File dates may reflect uploads.

## Street details

The [Jiwu gallery](https://gz.jiwu.com/loupan/84280.html) supplies a [corner view](https://img7.jiwu.com/xiaoqupic/20/0183/183524_m.jpg), a [doorway](https://img7.jiwu.com/xiaoqupic/20/0183/183525_m.jpg) and a [lane view](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg). The first two images have server modification dates of 20 June 2018. The corner and lane views also appear in Fang under 5 September 2013. Repeated photographs count as one observation.

- Three visible levels. The tan stone porch has a shallow arch, a small orange tile hip, paired dark lanterns and timber doors. One adjoining opening has a roller door.
- Pale upper walls step back into terraces. A broad dark-framed window faces the street in the uppermost projecting room. The open railings use black crosses with small central diamonds. Some terraces have additional shade covers.
- White square piers with globe lights, dark gates, clipped hedges and small trees line a narrow, mostly unmarked paved street.

[Lianjia](https://news.lianjia.com/gz/xiaoqu/2110343238599351.html) lists all three sizes and shows [a three-level 177 m² plan](https://image1.ljcdn.com/x-se/hdic-frame/standard_f38c7e0e-010f-462c-a1e5-b274bdf3aaef.png.533x400.jpg) with a wraparound garden. Its lead exterior photo shows apartments, so it was excluded. Lianjia reports 222 buildings and 222 homes. Fang reports 161 buildings and 393 homes. The counts remain unresolved. The [model](../kangyi-house.js) estimates storey height, roof proportions, handedness, openings and exact terrace positions from representative views.

## Reconstructing the layout

[Compare the plans](https://teozeng.dev/clifford-ride/layout.html#kornville) or [follow the outer bend](https://teozeng.dev/clifford-ride/#kornville). The model uses 222 homes. That total agrees with the count of visible roof groups and the Lianjia figure. It does not settle the discrepancy between listings.

We compared the [Esri World Imagery view around the fountain](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427174) with the oblique views above. The [site plan](../kangyi-site.js) uses the circular garden as a local anchor. Roof centres and slopes were read on a north-up grid from tile 427170, 227770 at level 19, with about 0.275 metres per pixel. The model allows small shifts for clearance, especially where the southern boundary narrows. Tree cover, perspective, unknown image dates and the width of the roof overhang limit the accuracy of ground positions.

| Location | Homes in the model |
| --- | ---: |
| Three northern rows, including 29 by 绿怡南路 | 29 + 25 + 24 |
| Ten shorter rows around the park | 20 + 14 + 6 + 5 + 9 + 13 + 10 + 9 + 6 + 4 |
| Outer curve along the wooded edge | 40 |
| Inner curve west of the fountain | 8 |
| **Total** | **222** |

The original [export](footprint-sources.md) keeps its 169 generated records, indices 5519–5687. The runtime replaces their footprints, retaining the original junctions at the fountain. The game uses 14 inferred lane sections totalling about 2.31 km. These reflect canopy gaps, visible paving and driveway orientations. The game does not establish public right of way or individual street addresses. The numbered rows and group names in the code are for layout checks.

Roof collectors, individual gate designs, planted borders and the garage thresholds on the slope are illustrative. The game checks for overlapping houses, access to both sides of the fountain loop, door clearance and garden plants intruding into the lanes. The [map generator](../tools/layout_overview.py) rebuilds the two plans from game geometry. No source imagery is embedded in the maps.

## From the lane to the roof

The [doorway close-up](https://img7.jiwu.com/xiaoqupic/20/0183/183525_m.jpg) shows scalloped clay tile ends above the arch, irregular tan stone courses, two tapered dark lanterns and small amber globes on the terraces above. The [oblique corner](https://img7.jiwu.com/xiaoqupic/20/0183/183524_m.jpg) shows the edge of a light-framed cover running down from the top bedroom to a post over the outer rail. The [lane photograph](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg) shows small leafy crowns and a low clipped border alongside the iron pickets. The game uses more broadleaf trees in the tight plots, keeps palms among them and fits each hedge to the slope between its two piers.

The [northern rows in Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427171) show orange to rust roof tones and a mix of dark, pale and open-looking patches in the corners of the roof plans. Trees and shadows obscure the boundaries of these patches. The [terrace model](../kangyi-villas.js) distributes 64 shades among 222 homes as an estimate. The street photographs cannot be tied to specific model plots. The positions of the shades and lights, roof colours, vegetation and night occupancy are illustrative. Queries for Baidu panoramas at sampled internal lanes returned no usable frames.

Both renderers now use the same joined hips and stepped rooms. The compact version cuts square-framed panes from the shared dwelling texture and omits the small railing diamonds, condenser slats and rolled backs of the porch tiles. The [geometry checks](../tests/kangyi-villas.test.mjs) compare the compact and full roof records, solid edges and planted positions. They also check the shade supports, hedge setbacks, porch headroom and window crops. The changes leave the exported outlines, road grades and gate openings intact.

## Fountain

The [ground-level photograph](https://imgs.soufunimg.com/viewimage/house/2012_04/26/gz/1335424848981_000/1400x1050.jpg?t=1) shows open shell sculptures with pale pearls on a rocky plinth, inside three concentric basins. The [01:20 aerial](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=80) shows the planting border and the three lobes of the central group. The game estimates the shell curvature, size, water levels and materials.

## Shade on the two lanes north of the fountain

At [the westward view on 1093](../index.html#survey/-691/381.5/272/-3/65/1.7) and [the eastward view on 1094](../index.html#survey/-738/428/91/0/68/1.7), much of the original planting disappeared behind the globe posts. The [lane photograph](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg) puts the clipped crowns well above those posts, with gaps at driveways. The exact street in the photograph remains uncertain.

* Follow the end of the curved row in the [45 s](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=45), [50 s](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=50) and [55 s](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=55) aerial samples. The lane between straight rows of smaller roofs remains visible in stretches beneath crowns on both sides. The cars in those views do not identify permanent spaces.
* Using the fountain reference and approximately 0.275 m per pixel from the villa plan, 1093 crosses [tile 427172, 227770](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427172) near image row 158. Compare [Wayback release 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227770/427172). The gap between A and B shows patches of paving through trees.
* On 1094, [tile 427174, 227771](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427174) near row 62 shows a wider band of trees between C and D. [The archived view](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227771/427174) also shows cover through much of the block. The actual capture dates are uncertain.

The game moves 74 existing broadleaf trees closer to their garden hedges and raises the crowns. The 0.74 m offset behind the gate line and individual heights are estimates. The test checks that the shaded rows still have over 1.2 m between each trunk centre and the lane edge. The same 3,123 garden plants serve both profiles. No driveways, gates or lane boundaries moved.

## Lanterns and porch globes

[Look up at the B terrace](../index.html#survey/-510/391/271/8/50/2.15). The [two May 2017 angles](kornville-terrace.md) show three red pendants. Their exact shade and bulb dimensions remain estimates. The 558 round fittings across the model include the pendants, lamp inserts and gate globes. This count describes the reconstruction.

The [lamp test](../tests/kangyi-villas.test.mjs) compares every position, scale, material and colour between the full and compact builds. Full mode uses two indexed shells in place of an expanded 14 × 9 sphere. That changes 374,976 submitted source vertices to 60,926 and 124,992 triangles to 86,332 before visibility checks. Compact keeps its existing 7 × 4 shell. Day and night at the B terrace each drew 36,584 fewer triangles with unchanged draw counts (679 and 696 respectively, full Chromium at 960 × 540 with shadows refreshed).

## The two porch lights

[Look over the gate](../index.html#survey/-521.92/382.4/180/10/62/1.72) at the dark hoods and bright glass beside the arched doorway. The [closer view](https://img7.jiwu.com/xiaoqupic/20/0183/183525_m.jpg) resolves the paired fixtures. The taper, depth, lit colour and repetition on other houses are estimates. Both handles now meet the wood. Removing hidden pier faces and embedded railing ends across 222 houses saves 7,408 triangles per profile in the villa generator, counting static boxes and quads. The globe meshes are unchanged.

## Clipped hedges between gateposts

The [lane photo](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg) shows short, straight stretches of hedge separated by light-coloured posts and gate openings. Their exact height and placement at individual villas are estimates. Each [garden border](../kangyi-villas.js) now follows the slope directly between its two posts. The bevels, end faces and texture scale are unchanged. This reduces the 222 hedges from 8,436 to 3,996 source triangles per profile.

The [villa test](../tests/kangyi-villas.test.mjs) samples 41 points per hedge. The crest stays within 14 mm of its intended height above the game terrain. The [14-lane walk](../tests/kornville-inner-walk.cjs) covered 3,582.11 m in Chromium and touch WebKit, with a maximum vertical step of 4.31 cm and no WebGL errors.
