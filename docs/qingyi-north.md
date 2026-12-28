# 青怡居 · North and east of the kettle circle

[Approach 七街](../index.html#survey/-315/-277/0/-6/64/2.14) · [East along 六街](../index.html#survey/-283/-243/90/-4/70/2.1) · [Looking back at the fountain](../index.html#survey/-315/-304/180/-7/67/2.21)

The [kettle](qingyi-circle.md) and [residential gate](qingyi-sixth.md) locate the site. The area from (−344, −345) to (−251, −224) is at least 193 m inside the estate. The east approach here ends before reaching the booth. No close Baidu view was available on the northern arm. The [walking video published July 2025](https://www.youtube.com/watch?v=KLUIBBCgL94&t=108s) provides a ground comparison through its preview frames.

## What the overheads show

* Esri Wayback [13192 at the fountain](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427178) shows two narrow yellow bands across the road to the east. [Release 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427178) shows the same pair. They are indistinct in [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427178).
* The same views show a second yellow pair at the north edge of the tile. Continuing north, [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427178), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427178) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227760/427178) show fewer vehicles on the east than in the fairly continuous [western perpendicular row](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427177). The 13192 view has a short transverse path through the gap in the blocks at 七街.

## Estimates

In the raw tile coordinates the northern yellow patch falls at z ≈ −289 to −293 m across releases. The game uses d = 13.5 m on road 77, or z ≈ −290.8 m. The easterly pair sits at d = 16.5 m on 78, near x = −263 m. A 5 cm rise and the individual painted teeth follow the [southern approach](qingyi-second.md). The 1:48 and 1:50 previews show long yellow triangles in two rows on a dark strip on the north arm. The count, height and the use of similar teeth on 六街 are estimates.

[Compare the table](../index.html#survey/-313.68/-286.9/1/-9/77/2.06) · [Round cover](../index.html#survey/-313.19/-297/1/-16/71/1.76) · [Path marker](../index.html#survey/-312.6/-317.83/21/-7/67/1.78)

Eight oblique templates give way to sixteen parked vehicles. In the [1:54–2:10 previews](https://www.youtube.com/watch?v=KLUIBBCgL94&t=114s), both rows are perpendicular. The fronts sit over a darker grid. A [street photo showing the green 7 sign](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/e393c506-a2ee-493e-961a-9c102edae629/4000x3000.jpg?t=1) resolves open blocks with short white marks at the edges of the east stalls. Both sides reuse the 山泉居 block texture. Extending this treatment to the west is an estimate. A red car is visible at the right by the table. A single cover appears on the right half of the road. It replaces the generated left-hand lid at 26.52 m, with the lateral offset estimated at 1.49 m. At [2:12](https://www.youtube.com/watch?v=KLUIBBCgL94&t=132s) a low yellow and dark marker appears at a shady right turn. That cut is a plausible match to the 七街 passage. Neither its exact location nor its dimensions can be read from the shot.

Counts, placement within the stalls, vehicle colours and the clipped planting are estimates. The model retains both mapped road lines, grades and widths. The [paving model](../qingyi-north.js) widens the driveable area by 1.07 m on either side of the north arm while leaving the street-name pole and inferred 七街 passage clear. The straight kerbs retain any sampled change in height over 1 cm.

Run `node --test tests/qingyi-*.test.mjs tests/speed-humps.test.mjs tests/road-wear.test.mjs tests/parking-pose.test.mjs` for ride surfaces, separation of parked vehicles from road paint, compact kerbs and tyre contact.
