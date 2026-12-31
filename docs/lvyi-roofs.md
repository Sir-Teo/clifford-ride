# 绿怡居 · paired roof terraces

Looking [south along the school](https://teozeng.dev/clifford-ride/#schoolside), the white apartment rows beyond the red villa roofs continue into the distance. The deeper five-storey blocks occupy the north end. The shallow four-storey group starts on the other side of 绿怡十一街. [Look more closely at the first two rows](https://teozeng.dev/clifford-ride/#lvyi). See the [street photographs and floor evidence](qinglu-evidence.md) and the [entrance and foundation model](luyi-site.md).

## Reading the overheads

In [Esri World Imagery Wayback](https://livingatlas.arcgis.com/wayback/), compare editions 45134 and 13192 at zoom 19, columns 427181–427183 and rows 227761–227766. The roof edges shift between editions by roughly a third of one narrow section. Start from the ends of the rows and count the pale returns on either side of the dark deck.

- [Northern end, 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427182) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427182) show the change from deep blocks to shallow rows. Just south of the change the middle run has three wide roofs. Look for the small area of blue on the eastern half of its centre roof. It straddles the join with the [next tile to the south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227762/427182).
- [Middle run, 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227764/427182) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427182) show the repeated small pale square on dark, exposed roofs. On the narrow plan, two stepped outlines share a terrace. The model puts a low rectangular cap over the seam where the square is legible. Its function is uncertain.
- [Southern end, 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227765/427182) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427182) have two conspicuous blue patches near the east end of the middle group. A pale one spans two halves in the north row, with a smaller cobalt patch to its south. These correspond to sections 466 and 470, then 474 in the [game export](../data/world.json).
- The [elevated Jiwu photograph](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) shows the central clay strip terminating against two square wings. The [end view](https://img13.jiwu.com/xqablum/20/201805/015/158393_m.jpg) shows a lightweight frame. Their precise street locations remain uncertain.

## Model and limits

The [roof builder](../lvyi-roofs.js) groups 348 mapped sections into 174 terraces in 20 rows. Each mirrored pair shares one roof height. Up to 38 cm of adjustment to the wall above each fourth storey accommodates the local grade. This preserves the original footprints, entrance levels and landings. Pairing describes roof geometry and leaves the number of households open.

The two outer wings frame a recessed or partial-width clay hood. Low cream coping follows the other corners. The larger, more distinct patches informed 25 low sheet covers, including four blue sections. Other colour changes appear as 50 lighter and 18 darker sections of exposed deck. The 71 small square caps are a visual estimate. Roof finishes, sheet heights, support spacing and hatch dimensions are interpretations. Bright patches can also be waterproofing, sun glare or uncovered repairs. Wayback numbers identify editions and do not establish capture dates.

Run `node --test tests/lvyi-roofs.test.mjs tests/luyi-site.test.mjs tests/qinglu.test.mjs` to check the paired levels, entrance clearances, fascia directions, sheet edges and triangle winding.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The game contains no source photographs or satellite tiles.

## Looking down the street

The trees visible between roofs in both overheads form bands of shade along the lanes. The [canopy model](../qinglu-canopy.js) retains street trees, varies their height according to the space beside the nearest wall and adds trunks in the larger openings. The mature crown widths and the positions of individual trunks are estimates. On [十街](https://teozeng.dev/clifford-ride/#lvyi), look for paths that turn slightly near the lane to pass between the shrubs. The [entry notes](luyi-site.md) cover clearances across the district.

## Compact views over the terraces

[Look south across the narrow pair](../index.html?quality=compact#survey/-60.4/-253/180/-19/66/17) and [compare the wider recessed frontage](../index.html?quality=compact#survey/79/-253/180/-12/66/14). The [elevated photograph](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) shows a short orange tiled slope above the central balconies, leaving the square wings pale. The precise pitch and colour remain estimates. The two halves follow the surveyed footprint, even where the front edges are slightly skewed.

The compact renderer uses the same 136 recessed spans and 212 partial spans as the full model. The [geometry checks](../tests/luyi-compact.test.mjs) compare the partial spans directly against the full mesh, follow the recessed corners and check both slopes against the street direction. The 25 sheet covers and 71 small caps remain in place.

Sharing the coping corners and using the existing roof texture brings compact roof vertices from 11,568 to 11,056. Closing the new slopes increases roof triangles from 6,192 to 8,008. Six 390 × 844 WebKit views held at 259, 255, 206, 325, 61 and 116 draw calls, with 576–1,608 more triangles submitted per view. In full detail the builder omits the covered tops of supports and cap bases, reducing its own triangle count from 19,010 to 18,432. These counts exclude the full renderer's separate wall trim.
