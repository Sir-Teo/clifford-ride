# B区 · The two signs on 福临十一街

[Ride through B区](https://teozeng.dev/clifford-ride/#bqu) or [compare the plans](https://teozeng.dev/clifford-ride/layout.html#bqu). The bike follows 610 metres of streets. It starts eastbound on 8th Street, turns south along 福临路, then returns west on 11th Street. Look left at the last pair of gates.

## Identifying the corner

A [street photograph in the 房天下 gallery](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/d75ccbd1-0efa-4dbd-8f50-7c780ad9aad9/1400x1050.jpg?t=1) shows two generations of signs side by side. The older green one reads B 第十一街. The blue one reads 祈福福临十一街. The [model](../bqu-corner.js) places them near the western junction with 福华路. The small lettering and the distance to the junction are uncertain. The photo also shows the yield sign, low rubber strip, gold scrolls on a dark gate and a canopy next to the planting.

The [same gallery](https://gz.esf.fang.com/loupan/2811514444/photo/) includes a [different intersection marked 祈福福祥十街](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/0d653399-5a33-4473-bc42-a1f8e35e8c71/1400x1050.jpg?t=1) to the east. The underlying map uses 福华十一街 across multiple neighbourhoods. The ride shows 福临十一街 between 福华路 and 福临路 and preserves the C区 name to the west. Other numbered streets in B区 use the same prefix by inference.

## Two directions from the rubber strip

[Face the gate](../index.html#fulinsigns) to compare the spacing of the plates, the yield triangle, the two leaves of the iron gate, the white canopy and the loose striped cone. Both graphics modes now draw the same two entrances. The blue plate sits farther east so the English line on the green plate stays visible from the carriageway. The trees, pots and clipped hedge leave both approaches clear.

[Look back along the road](../index.html#fulinstrip) for the dark 4×4. It sits in the first free bay east of the pair of doors. The photograph places its wheel closer to the strip, where the car would obstruct a path in the current reconstruction. The [night lighting](../index.html?time=night#fulinsigns) under the canopy and on the far verge is inferred. There is no night photograph of this corner.

From [#fulin11](../index.html#fulin11), ride 51 m west. The two signs are on the left as you pass the strip. The [terraces](../index.html#fulinarches) have longer, taller hedge runs where the parked cars and gate spacing leave room.

## From the screens on Eighth to the gardens on Tenth

The May 2017 Baidu [view north on Eighth](https://map.baidu.com/@12617306.17,2611713.35,19z#panoid=09004800121705021620077269B&panotype=street&heading=359&pitch=0) shows two glazed upper arches, four courses of glass blocks in a high white wall and a continuous low hedge. [Across Ninth](https://map.baidu.com/@12617360.99,2611669.67,19z#panoid=09004800121705021630301909B&panotype=street&heading=182&pitch=0), the wall continues in front of open arches with iron rails and tiled eaves. In the game 58 gardens along the east portion of Seventh to Ninth have taller screens. Shorter railed boundaries and more visible planting replace much of the opaque wall on the western approaches. The change of character near X 690 is estimated. The two signed entrances on Eleventh retain their separate model.

On Tenth, compare two views facing north.

- [Near local X 651](https://map.baidu.com/@12617241.49,2611625.46,19z#panoid=09004800121705021626512079B&panotype=street&heading=359&pitch=0), a framed glass cover shades two red lanterns and a row of potted plants. The front cap is lower than the door frame behind it.
- [Near local X 697](https://map.baidu.com/@12617291.76,2611625.54,19z#panoid=09004800121705021627027699B&panotype=street&heading=356&pitch=0), a paved forecourt with a dark inset sits beside a red-and-cream striped fabric awning. The left bay also has a rain shield above the arch.

Both profiles now show [these two patio types](../bqu-patios.js) at the nearest matching left and right entrances. Plot identities are uncertain by several metres. Compact mode simplifies the balustrades and door recesses. The light at night and the individual plants are inferred. No street photographs are embedded.

The [reduced terrace geometry](../bqu-compact.js) follows the full model's upper setback in all 1,773 A and B homes with matching roof rings. To check the evidence, rotate from the central arch toward the gable, looking for a wall or room behind the roof terrace. Front views alone often hide that room. The photographs do not justify changing every home to two floors. Storey counts follow the existing plans and remain estimates for individual properties.

Run `node --test tests/bqu-*.test.mjs tests/aqu-*.test.mjs tests/compact-{blocks,frontages}.test.mjs`. The checks cover the stepped fronts, party walls, parking clearance, gate openings and both roof and façade budgets. Compare the glazing and planting in game near (701, −331) facing east, then (651, −249) and (701, −249) facing north in daylight and at night.

## Reading the roofs

The [Esri World Imagery mosaic](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227763/427192) covers columns 427190–427194 and rows 227759–227766 at zoom 19. Eleven strips of back-to-back houses follow twelve street axes. Short, separated roofs appear across the northern and southern strips. The long roofs through the centre have transverse divisions and narrower house fronts. The northeastern corner steps back to clear the curve. The southern gardens change depth as 绿怡南路 cuts diagonally along the edge.

The [plan](../bqu-site.js) replaces 611 generic outlines and 574 old gardens. Of 293 roof groups, 190 are modelled as detached homes, 70 as pairs and 33 as longer terraces. This gives 738 separate entrances. [房天下](https://m.fang.com/xiaoqu/strategy/gz/2811514444.html) lists 738 homes, while [都市圈](https://gz.dushiquan.net/xiaoqu/10105/) counts 743 buildings. These totals cannot resolve the divisions beneath each roof. Tree cover, projecting upper floors, additions and the alignment of the aerial view can shift an edge by several metres.

## From plans to façades

- [Left-hand](https://imgwcs2.soufunimg.com/viewimage/house/2021_12/03/ee5ccc90-e02b-4d06-ab4e-82948cc9f23e/1400x1050.jpg?t=1) and [mirrored](https://imgwcs2.soufunimg.com/viewimage/house/2021_12/03/e5aa4011-1be9-4dc7-ba09-872d6684fb6c/1400x1050.jpg?t=1) plans show a narrow entrance beside a broad window and an upper terrace. A [third plan](https://imgwcs2.soufunimg.com/viewimage/house/2023_04/25/16527f88-1ef8-494c-b216-689717d53d81/1400x1050.jpg?t=1) measures about 5 by 11.64 metres. The game uses three main floors and 11.4 metres of depth, with individual stepped foundations.
- [Two adjoining entrances](https://imgs.soufunimg.com/viewimage/house/2011_11/15/gz/1321341917959_000/1400x1050.jpg?t=1) share a tiled canopy and a recessed stack of air conditioners. One arch is glazed and another open. [Larger houses](https://img7.jiwu.com/xiaoqupic/20/0192/192361_m.jpg) have wider arches and glass-block panels along their boundary walls. The model varies the fittings between houses. The photographs do not identify each plot.
- [Lane photographs](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/2b6dbfbf-5cd2-459c-8410-a57bebb93123/1400x1050.jpg?t=1) and [a second view](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/82c259c1-e569-402c-b0db-fae247e0d6b1/1400x1050.jpg?t=1) show unmarked carriageways and angled parking. The 180 parked vehicles are a sample fitted to keep the centres of the lanes clear. Exact car positions and planting are estimates.

The source photographs span several years. No flight by [Andy](bilibili-references.md) specific to these B区 rows was verified. The model uses original geometry. Source photographs and map tiles stay with their publishers.

## Tiled arch geometry in A区 and B区

The full model has 997 arched openings in A区 and 820 in B区. Each keeps its existing 18 facets under the curved lintel, including the individual normals and darkening toward the recessed side. Above each curve, two triangle fans share the crown. This reduces the planar section from 72 vertices and 36 triangles to 21 vertices and 19 triangles. Across both districts the model saves 92,667 vertices and 30,889 triangles before packing. No survey positions or inferred opening sizes changed.

The [arch checks](../tests/bqu-block.test.mjs) compare every sample, projected area, winding, normal and seeded mosaic coordinate against the previous geometry. From [Third Street](../index.html#survey/740/-493/0/14/80/2.7), full Chromium retained 632 draw calls and fell from 1,801,476 to 1,799,827 visible triangles. The compact frontage uses its own geometry. WebKit stayed at 330 calls and 568,299 triangles with identical screenshots. The [three garden links](../tests/estate-bqu-walk.cjs) still supported the 246.93 m walk in both profiles.

## Street names across the villa districts

Search, the painted map and the walking labels use the same [street sections](../villa-streets.js). On 11th Street the name changes from 福华 in [C区](cqu-evidence.md) to 福临 at 福华路, then to 福祥 at 福临路. The breakpoints follow the model’s junctions. The photographs support individual signs, including those on [8th and 10th Streets in A区](aqu-evidence.md). Extending the prefixes to the other parallel rows is an inference. On 17th and 18th Streets the eastern stretch keeps the imported 福华 name in [D区](dqu-evidence.md). The two 福华 stretches have separate search results.

Garden walk, promenade and bridge labels describe the modeled surfaces. Their boundaries follow the paving and deck outlines and are approximate.

## Walking between the A区 and B区 gates

[Look north at the mirrored pair on 福祥十一街](../index.html?quality=compact#survey/870.17/-208.344/0/-4/60/1.62) or [face the B区 entrance](../index.html?quality=compact#survey/835.78/-211.8/0/-6/60/1.62). The [A区 entrance photograph](https://imgs.soufunimg.com/viewimage/house/2011_11/18/gz/1321593534802_000/1400x1050.jpg?t=1) shows the square centre pier, adjacent paths, ironwork and clay hood. The gate in the B区 sign photo above is closed. Opening the garden gates is a gameplay choice shared with full detail. The house doors stay closed. Gate angles, the 42 cm shared pier width and the light positions are estimates.

The compact model turns 1,771 pairs of leaves inward, keeping the two custom entrances at the 福临十一街 signs. The 1.32 m paths pass between the leaves. One tiled post serves each of 758 mirrored pairs, with 163 narrower posts at row ends. The gate lights keep their original switch states. The hoods and metalwork follow the higher paving elevation under each leaf, important on the sloping A区 streets.

The [walk across 福临路](../tests/ab-gate-walk.cjs) visits seven gates and checks the street and zone names. Both profiles covered 133.73 m in 555 movement updates, with a maximum height change of 2.08 cm. The [clearance check](../tests/abc-gate-clearance.cjs) samples the live scene at 15 points per gate. A 38 cm radius cleared all 35,445 samples on the 2,363 A, B and C centrelines in each profile. This checks the immediate gate area, without claiming that every parked vehicle leaves a straight path from the road.

The [budget test](../tests/compact-frontages.test.mjs) now includes A and B paving alongside the C approaches and compact blocks. The blocks alone grow from 352,292 to 362,876 vertices. Counting the [removed landings](ab-aprons.md) and [shared arch corners](bqu-compact.md), the combined geometry drops from 506,488 to 495,796 vertices and from 273,785 to 268,531 triangles. Five compact views across the two streets ranged from 3,832 fewer to 3,646 more submitted triangles, with unchanged or lower draw counts. The gate artwork reuses the existing colour and emission sheets.
