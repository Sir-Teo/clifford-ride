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

## Comparing the two graphics modes

[East along 二街](../index.html#survey/-449/-22/89/-4/56/1.9) · [The 八街 crossing](../index.html#survey/-315/-401/90/0/64/2.22) · [West along 十街](../index.html#survey/-312/-551/278/-4/66/2.19)

Both modes draw the same nine strips, 2,244.06 m end to end. The enclosing rectangle from (−456, −557) to (−175, 49) lies over 51 m inside the estate. On each passage the bike follows the paving 88 mm above the underlying terrain. The main road wins where the surfaces meet. There are openings in the kerb on both sides of 十街 and at the south end of the circle on 一街. Only the detailed fronts get a tiled footpath in compact mode.

The [passage checks](../tests/qingyi-seventh.test.mjs) compare triangle coordinates and indices, sample either side of each drainage strip and test the kerb at every junction. Local rides used five starting lines spaced 0.485 m apart in each direction on every passage, with moving traffic paused.

## Finding an entrance

In [Explore](../index.html#explore/-292.47/-325.95/4.1), search for **青怡七街12栋**, **Qingyi 7th Street · Block 12** or **Qingyi 7-12**. The pin stays on the roof while the bicycle starts on 七街. At [六街](../index.html#explore/-314.4/-243/2.8), the fountain separates the short western passage from the mapped eastern drive. Search for **Qingyi 6-12** to start west of the fountain or **Qingyi 6-8** to start east of it. The handrail and balcony estimates are covered in [the western windows](qingyi-west-homes.md), [street ends on 七街 to 九街](qingyi-wings.md) and [east gate](qingyi-east.md) notes.

The numbered rows follow the 166 addresses in the original map. Search uses the 青怡居 boundary to distinguish short addresses shared with other districts. The [map checks](../tests/qingyi-map.test.mjs) exercise every address, all nine centre lines in both directions, the handlebar map and the two sides of 六街. This adds local paths to Explore while keeping them out of the shuttle and trip networks.

Run `node --test tests/qingyi-site.test.mjs tests/qingyi-lanes.test.mjs tests/qingyi-low.test.mjs` to compare the site selection with the full ledger, trace the 163 walk-up approaches and three low doorways and check paving clearance, parking conflicts and road graph preservation.

The [browser check](../tests/qingyi-addresses.cjs) launches all 166 addresses in each graphics mode using the generated map. With moving vehicles paused, it checks the correction applied on arrival and rides ahead for 1.5 seconds to catch blocked starts. Run `node tests/qingyi-addresses.cjs` with Playwright and `RIDE_URL` pointing at the local game. See also [the 十街 court](qingyi-tenth.md) for the crossing at the north end of 青怡路.
