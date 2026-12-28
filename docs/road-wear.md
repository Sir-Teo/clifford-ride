# Street surfaces at bicycle height

On [福怡路](https://teozeng.dev/clifford-ride/#fuyi), look down beside the first lane dash. A fine dark joint runs almost parallel to the stripe. On [学院路](https://teozeng.dev/clifford-ride/#xueyuannorth), look between the double yellow line and the school kerb. [9th Street](https://teozeng.dev/clifford-ride/#ride9) has shorter, paler concrete slabs. The wider asphalt road on the [mall approach](https://teozeng.dev/clifford-ride/#wonderland) has polished wheel paths without a rectangular joint pattern.

## References and estimates

- Baidu’s [school approach](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=358&pitch=-18&l=19&tn=B_NORMAL_MAP) shows transverse cuts, a dark narrow seam next to the dashed white stripe and a cracked repair close to a cover. The [view towards the 福怡路 speed table](https://map.baidu.com/@12615991.12,2612123.60,19z#panoid=09004800122212280901068496P&panotype=street&heading=188&pitch=-16&l=19&tn=B_NORMAL_MAP) shows a darker, coarse grey finish and more scored lines. Both panoramas date from 28 December 2022. Sun angle, shadows and camera exposure affect the apparent colour.
- The [绿怡居 lane](https://image1.ljcdn.com/hdic-resblock/6177de24-32e2-421c-afe9-efc76d0a4c2a.jpg) shows fine lines across the grey concrete and a darkened edge beside the garden wall. The [山泉居 photograph](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/13/976f8cd5-9b66-4cda-9405-833236d39ca3/1400x1050.jpg?t=1) shows paler mottled panels, a longitudinal joint and worn directional paint.
- The game estimates the panel spacing at 3 m along narrow streets and 4.5 m elsewhere. It uses the crossing model’s nominal 3.4 m lane pitch and 1.52 m tyre spacing. Concrete and asphalt assignments, exact cuts, stains, colours and weathering elsewhere are interpretations. The references supplied visual cues only. The ride still uses its own Poly Haven textures.

## Rendering and checks

[The road shader](../road-wear.js) takes lateral offset and distance along the street from the existing UV pair. It reconstructs the photographed surface coordinates from world position, so a turn preserves the texture scale. A second sample of that map supplies fine aggregate. The colour attribute’s spare 16 bits carry width, distance fade and the forecourt flag. Hand-built paving on 18th Street, plain parking pads and round street ends keep their original mapping. The gate apron uses a continuous grid of joints without lane wear.

## Junctions and edge details

The [hospital approach](hospital-crossing.md) shows a transverse line before the red crossing. The [northbound school approach](school-garage.md#the-crossing-at-鸿福路) has a white stop bar and broken lane line. The general [marking rules](../road-markings.js) use the same visual cues on 156 approaches, leaving out the hand-painted junctions, tight bends and outgoing lanes. The 26 cm width and 2.95 m distance to the crossing centre are estimates. The positions have no effect on vehicle priorities.

Dashes now end before each zebra. Each paint rectangle splits along the actual road triangles, including the diagonals of the broader compact mesh. That keeps the paint 9 mm above the street over hills and around bends. Try [the crossing by 湖景居](../index.html#station) and the climb at [毓秀](../index.html#yuxiu). The marked approaches, joint wear, darker channel at the kerb and [drainage grilles](drains.md) appear in both profiles.

Compact mode brings the footway up to walking height and lowers it at road openings and parking cuts. The main streets have shaded 1 m kerbstones. Residential lanes have a shallow bevel. With the default bays the compact road fixture uses 2,870,200 bytes across 30 kerb batches, including the grates. This covers packed attributes and indices, excluding textures.

## Residential parking

In compact mode [Zone A](aqu-evidence.md), [Zone B](bqu-evidence.md), [Zone C](cqu-evidence.md) and [湖景居](hujing-evidence.md) use the same apron boundaries as the full model. The [福祥八街 photo](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/40f7409e-82ba-49eb-85b1-b05a6d9295b5/1400x1050.jpg?t=1) shows cars parked on grey concrete up to the planting bed. The game extends that surface between the entrance paths and the kerb. The four districts share 2,729 entrance plans across both profiles. Compact replaces individual steps with slopes through the stair edges and keeps the cutouts around the trees in C区. Parking positions and ramp gradients come from the district models.

Run `node --test tests/road-wear.test.mjs tests/road-markings.test.mjs tests/drains.test.mjs` to check approach bars, clipped paint, parking aprons and drainage. With the game on port 8791 and Playwright available, run `node tests/road-wear.cjs` and `node tests/wet-road.cjs`. The first renders a 5.5 m test strip at 100 pixels per metre and checks the concrete joints, asphalt, paint wear, grille pattern and dry pixels after rain.

## Street and footway finishes across the map

The prepared map has 1,115 centre lines, totalling 252.3 km including the surrounding roads. A name can span several lines. The same classification runs for compact and full graphics.

| Surface | Lines | Treatment |
| --- | ---: | --- |
| Asphalt | 217 | 40 motorway, trunk and primary sections use a cooler grey. 177 avenue and connecting sections have a lighter base. Both show long, offset paving runs and faint seams. |
| Concrete | 716 | 303 general streets, 407 service streets, 学院路, four 福怡路 sections and the separately modelled 18th Street. Narrow service lanes have a single pair of worn tyre paths. Slab changes, transverse brush marks and darker broken lips fade into the distance. |
| Paths | 182 | 25 cycleways, 122 footways, 16 paths, seven stair lines and 12 tracks use five tints. Narrow edging courses turn with the route. Steps retain their mapped slope. |

### What the images support

- The Baidu views on 绿怡东路 [beside the crossing](https://map.baidu.com/@12616639.7,2611803.38,19z#panoid=09004800011705030938597409B&panotype=street&heading=0&pitch=-21&l=19&tn=B_NORMAL_MAP) and [at the northern approach](https://map.baidu.com/@12616637.85,2611957.11,19z#panoid=09004800011705030939244779B&panotype=street&heading=344&pitch=-21&l=19&tn=B_NORMAL_MAP) show a pale, brushed strip between darker pours. Road 580 uses an estimated 1.94 m centre pour in that stretch. Its two lengthwise cuts replace the default ones.
- [绿怡十街](https://map.baidu.com/@12616401.02,2611592.48,19z#panoid=09004800011705030945212699B&panotype=street&heading=282&pitch=-21&l=19&tn=B_NORMAL_MAP) shows small leaves on the road beside a discoloured kerb. The [环湖北路 corner](https://map.baidu.com/@12616819.15,2610948.69,19z#panoid=09004800121705021606587549B&panotype=street&heading=64&pitch=-21&l=19&tn=B_NORMAL_MAP) shows a narrow dark strip at the base of the trees. Scattered leaf shapes, sediment and kerb shadows follow the edges of the game surfaces.
- The [western commercial access](https://map.baidu.com/@12615789.04,2611914.13,19z#panoid=09004800121911041502379958V&panotype=street&heading=167&pitch=-21&l=19&tn=B_NORMAL_MAP) has a dark longitudinal joint and a narrow kerb beside the drain. [鸿福路](https://map.baidu.com/@12616490.85,2611997.94,19z#panoid=09004800122212280902365936P&panotype=street&heading=90&pitch=-17&l=19&tn=B_NORMAL_MAP) shows a wider, cooler grey carriageway.
- The [Bilibili mall walk at about 01:17](https://www.bilibili.com/video/BV18R4y1A7tP/?t=77) and [the next arcade at 01:43](https://www.bilibili.com/video/BV18R4y1A7tP/?t=103) show grey paving with dark border courses and varied flags. These storyboard frames informed the colour contrast. The 15 cm edge and 60 cm module are estimates.

These examples guide the finish by road class. They cannot establish the material, age or condition of every surface. The model keeps the previous asphalt and concrete assignments. The sealed cracks, tar repairs and leaves are illustrative. No survey imagery ships in the materials.

### Checks at riding height

The [coverage test](../tests/road-finish.test.mjs) checks both generated meshes against each street's width, distance and ground level, including the shortest paths and the special pour on 18th Street. The footway coordinates use the existing UV pair. Paths retain opaque, packable vertex colours. Road paint, grilles and local forecourts remain separate. The sealed joint and patch reuse two cells of the original repair atlas.

A local Chrome comparison used nine views per graphics level at 1024 × 630, with the eye 1.70 m above ground. Repeat the following views using clockwise headings, pitch up and vertical field of view in degrees.

| x, z | Heading, pitch, field | Visible change |
| --- | --- | --- |
| 99.6, −420 | 0, −14, 63 | A tapered repair replaces two heavy black strokes beside the drain cover. The pale strip lies beneath the existing dashes. |
| −318.9, 114.2 | 180, −16, 64 | The path has darker stone returns, individual leaves and less orange paving. |
| −127.8, −352 | 0, −12, 65 | The asphalt now has a cooler grey base and broken edges on the patch. |
| 450, −209 | 270, −12, 64 | The slab lips and shallow compact kerb are clearer next to the terrace entrances. |
| 210, −520.7 | 90, −13, 66 | The original 18th Street joint and utility covers retain their placement. |

Before and after, the standalone road build emitted identical indexed triangle positions. Compact used 311 batches and 1,340,444 triangles, full used 334 and 2,712,828. The changed UVs added 270 bytes to the compact packed buffers and zero to the full buffers. The extra shading runs on existing materials without another texture sample. These measurements cover the road build, not a mobile frame-rate benchmark. On the isolated WebGL strip, the mean red channel at the footway border was 78.5% of the interior, while the asphalt centre was 95.1% of its neighbouring samples. Rain, surface reset and the drain slots also passed.
