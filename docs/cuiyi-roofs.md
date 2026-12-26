# 翠怡居 · Paired roof courts west of 绿怡东路

[Look across the nearer pediments](https://teozeng.dev/clifford-ride/#cuiyi) or [look south along the school](https://teozeng.dev/clifford-ride/#schoolside). In the southward photograph supplied for the project, the trees on the right divide the red roofs of 绿怡花园 from a group of much paler blocks. The nearest five-storey rows sit north of 绿怡十一街. [The street photographs and floor review](qinglu-evidence.md) explain the distinction between these blocks and the shallower four-storey rows to the south.

## Where to check the plan

[The paired outline model](../cuiyi-site.js) joins 148 map sections at their shared walls. This leaves 74 roofs in eleven rows. From west to east the rows carry six or seven roofs each. Gaps in the northwest and the single building on 绿怡十五街 are useful landmarks. The separate [No. 25 block](hongfu-site.md) keeps its own roof. The model uses the original exterior vertices and heights through the eaves.

Compare Esri World Imagery Wayback releases [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227759/427183), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227759/427183) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227759/427183). Use level 19, columns 427180–427184, rows 227756–227761. Count from the wide road in the north. The sunlit walls visible on the south of many roofs in 45134 shift the apparent position of the deck. The top view in 13192 makes the returns and offsets clearer. The release numbers identify the imagery sets. Capture dates and the present state of repairs are unconfirmed.

| Roof type | Count | Evidence and interpretation |
|---|---:|---|
| Narrow, about 20 m wide | 20 | The outer balconies project beyond short side walls. The deck remains open around a small central square. |
| Intermediate, about 23 m | 21 | Two short white lines meet the front wall. The model represents them as low returns on either side of the central stair. |
| Broad, about 26.6 m | 33 | The three eastern blocks in each row have deep notches in both ends. A 12 m centre projects towards one side. A low peaked shadow appears behind the southern projections in 45134. |

The [street corner](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/46d160d6-80c9-4594-8705-8560635e1f20/1400x1050.jpg?t=1) shows the shallow pediment, overhanging white coping and muted clay tiles. The [end view](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/53f8efa8-cc88-4391-b85c-ab4184500b9d/1400x1050.jpg?t=1) shows the stepped outline of the short ends. The [curved crown variant](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/beacd96b-26ba-470e-ba0d-5aa7e6e021c1/1400x1050.jpg?t=1) cannot be matched to an individual footprint. All 33 broad roofs use the straight profile as an estimate. In twelve cases the projecting face lies opposite the entrance selected from road access. The pediment follows the projection.

## Surface changes

[The roof table](../cuiyi-roofs.js) records eleven distinct patches by the first export index of each pair. In the [third row](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427183), the pale area on the southeast side of the second block from the east is wider in 12718. The model follows the smaller patch on record 44. Immediately to its east, the bright diagonal on 43 changes between releases. Its structure is unresolved, so that deck stays open. The [southern row](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427182) includes a blue patch on the southeast quarter of 87.

Light surfaces can indicate repairs, temporary covers or additions. Their boundaries in the model follow the parapet recesses. The 23–48 cm raised edges, square access hatches, weathering, individual colour variations and exact gable heights are visual estimates. The photos and imagery remain with their publishers.

Run `node --test tests/cuiyi-roofs.test.mjs tests/qinglu.test.mjs` to check all 74 pairs, the slab area inside each perimeter, the repair positions, tile clearances at the pediments and the shared stair locations.
