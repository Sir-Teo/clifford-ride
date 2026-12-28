# Finding the garden entrances at 康怡居

[Open the map](../index.html#explore/-288.6/621.3/4.2) and search for **康怡三街12栋**, **康怡居三街12号** or **Kangyi 3-12**. The pin stays on the house. The bike starts beside the fitted garden path on the parallel lane. **Kangyi 2-26** and **Diewu 7-11** demonstrate two entrances on named streets.

## Address evidence

The game uses the outlines from the [building ledger](footprint-sources.md). The original export omitted house numbers on these 90 homes. [The map builder](../tools/pages/kangyi.mjs) joins the street and house number tags from [OpenStreetMap changeset 171611383](https://www.openstreetmap.org/changeset/171611383) to the same source ways. These are map records. Independent checks of every doorplate and stair position remain open.

| Address street | Buildings | Example source |
| --- | ---: | --- |
| 康怡一街 | 16 | [7](https://www.openstreetmap.org/way/1427835417) |
| 康怡二街 | 20 | [26](https://www.openstreetmap.org/way/1427835466) |
| 康怡三街 | 18 | [12](https://www.openstreetmap.org/way/1427835453) |
| 康怡五街 | 18 | [19](https://www.openstreetmap.org/way/1427835438) |
| 康怡六街 | 6 | [1](https://www.openstreetmap.org/way/1427835491) |
| 康怡径 | 4 | [2](https://www.openstreetmap.org/way/1427835497) |
| 蝶舞七街 | 8 | [11](https://www.openstreetmap.org/way/1427835501) |

All 90 rings lie inside the estate and the mapped 康怡居 area. The eight on 蝶舞七街 retain that address despite the zone line. The game's six-floor estimate follows the [ground photographs and aerial comparison](kangyi-evidence.md). Some source ways list four floors. Search marks the model height as approximate.

[The two sixth-street rows](../index.html#explore/-420/479/4.9) contain one unresolved duplication. The [southern block](https://www.openstreetmap.org/way/1427835492) and the [northern block](https://www.openstreetmap.org/way/1427835495) both carry 6 in the source. **Kangyi 6-6** lists both. Select **Kangyi 6-6 North** or **康怡六街6栋（南排）** to distinguish them. These qualifiers describe their relative position. Neither is part of the posted address.

## How the bike finds the right side

At build time the 3D doorway planner finds the selected stair, its outward normal and the end of the path. The lightweight map stores the path end to the nearest centimetre and the ID of its approach. The map projects from there onto the lane, which can be much closer to the entrance than the road in the address. These paths and doors are fitted to the model. The route graph is unchanged.

Before choosing a direction the builder checks the clearance used by the ride, including the angle and length of nearby parked vehicles. It can switch to the other side on a two-way lane when the usual starting position is obstructed. One-way restrictions still apply.

The [map tests](../tests/kangyi-map.test.mjs) check source links, site limits, search, the two copies of number 6 and each start against the modelled walk. The [browser test](../tests/qingyi-addresses.cjs) drives away from every start here and in 青怡居 in both graphics modes. The [mobile check](../tests/explorer.cjs) opens both sixth-street results and tests the displayed names and riding positions.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
