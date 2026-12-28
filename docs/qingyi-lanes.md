# 青怡居 entrances and private passages

## What is mapped

The [footprint ledger](footprint-sources.md) places 166 outlines, originally assigned five storeys each, in zone 6, after a 7 m northward adjustment during export. Each carries a distinct building label such as 五街12栋. Grouping by the street part of these labels gives nine pairs of rows. Every even-numbered address lies north of its corresponding passage, every odd one south. The two sides have different counts on some streets.

| Address row | 一 | 二 | 三 | 五 | 六 | 七 | 八 | 九 | 十 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Outlines | 16 | 19 | 20 | 20 | 14 | 20 | 20 | 20 | 17 |

The export includes the 青怡路 spine, its traffic circles and the eastern arm of 青怡六街. The six addresses facing that arm use the existing road geometry. See the [architectural references](qinglu-evidence.md) for photos, a street plate and the uncertainty around total block counts. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## What is inferred

[The site model](../qingyi-site.js) estimates the other nine passage centre lines in game coordinates between the facing rows. The western arm of 六街 ends at the large circle. The first three streets and 五街 stop short of the angled eastern ends where the walls converge. On these eight bent footprints, the straight street-facing section is roughly 9.9 m wide. Using it keeps the door out of the narrow space between the diagonal wings. The remaining plans comprise 109 long, 41 notched, five compact and [three lower rectangular outlines](qingyi-low.md).

[The path renderer](../qingyi-lanes.js) gives these passages worn asphalt with flush concrete strips. The estimated 4.6 m overall width follows the local service-road convention. Each 1.88 m tiled footpath continues the two edges of the entrance pad to its passage. The mesh follows the terrain more closely at abrupt grade changes. Props and bay markings conflicting with the strips are filtered at render time. The inferred geometry adds no routes, junctions or access rights. Exact entrances, surfacing and street widths still need on-site verification.

Run `node --test tests/qingyi-site.test.mjs tests/qingyi-lanes.test.mjs tests/qingyi-low.test.mjs` to compare the site selection with the full ledger, trace the 163 walk-up approaches and three low doorways and check paving clearance, parking conflicts and road graph preservation.
