# Finding the garden entrances at 康怡居 and 蝶舞轩

[Open the map](../index.html#explore/-288.6/621.3/4.2) and search for **康怡三街12栋**, **康怡居三街12号** or **Kangyi 3-12**. The pin stays on the house. The bike starts beside the fitted garden path on the parallel lane. **Kangyi 2-26** and **Diewu 7-11** demonstrate two entrances on named streets.

## Address evidence

The game uses the outlines from the [building ledger](footprint-sources.md). The original export omitted house numbers on these 160 buildings. [The shared address list](../garden-addresses.js) joins the street and house number tags from [OpenStreetMap changeset 171611383](https://www.openstreetmap.org/changeset/171611383) to the same source ways. These are map records. Independent checks of every doorplate and stair position remain open.

| Address street | Buildings | Example source |
| --- | ---: | --- |
| 康怡一街 | 16 | [7](https://www.openstreetmap.org/way/1427835417) |
| 康怡二街 | 20 | [26](https://www.openstreetmap.org/way/1427835466) |
| 康怡三街 | 20 | [12](https://www.openstreetmap.org/way/1427835453) |
| 康怡五街 | 18 | [19](https://www.openstreetmap.org/way/1427835438) |
| 康怡六街 | 6 | [1](https://www.openstreetmap.org/way/1427835491) |
| 康怡径 | 4 | [2](https://www.openstreetmap.org/way/1427835497) |
| 蝶舞七街 | 18 | [11](https://www.openstreetmap.org/way/1427835501) |
| 蝶舞八街 | 20 | [2](https://www.openstreetmap.org/way/1427835530) |
| 蝶舞九街 | 20 | [20](https://www.openstreetmap.org/way/1427835576) |
| 蝶舞十街 | 18 | [2](https://www.openstreetmap.org/way/1427835569) |

All 160 outlines are inside the estate and the map polygon labelled 康怡居. The address tags use 蝶舞 on 76 of them. The street names take precedence over the broad district label. The six-floor estimate for the 156 residential models follows the [ground photographs and aerial comparison](kangyi-evidence.md). Some source ways list four floors. Search marks the model height as approximate.

[The two sixth-street rows](../index.html#explore/-420/479/4.9) contain one unresolved duplication. The [southern block](https://www.openstreetmap.org/way/1427835492) and the [northern block](https://www.openstreetmap.org/way/1427835495) both carry 6 in the source. **Kangyi 6-6** lists both. Select **Kangyi 6-6 North** or **康怡六街6栋（南排）** to distinguish them. These qualifiers describe their relative position. Neither is part of the posted address.

## Blue plates over the gates

The [康怡居 front photograph](https://image5.kfangcdn.com/prod/garden/a99e737860b143efa37765aaaa59b191.jpg-f800x600w) shows a small blue plate centred over a dark iron gate. The characters are too small to read. The model uses the map names and numbers on 154 residential gates. It leaves the two conflicting sixth-street records unnumbered. The white border, two lines of type, 35 × 17 cm size and repetition across both neighbourhoods are estimates.

Compare the [central stair at 康怡一街8栋](../index.html#survey/-236.269/774.5/179.236/4/34/2.496) and [the recessed gate at 蝶舞十街11栋](../index.html#survey/-336.885/148.392/180.274/4/34/2.584). At 39 trees the low crown reached across a gate or its short approach. The fitted branch rotations and silhouettes retain each trunk. The [geometry checks](../tests/garden-plates.test.mjs) cover both tree detail levels in each graphics mode.

## Four exceptions with louvres

The map identifies [康怡三街1栋 and 26栋](kangyi-ends.md) and [蝶舞八街2栋 and 26栋](diewu-ends.md). Their use remains uncertain. These four buildings have lower roofs and four bands of grilles. The entrances use the north path to the closest lane. Only a small landing is visible on the south side. Search for **Diewu 8-2** to see the [east building](../index.html#explore/-181.7/288/4.6) or **康怡三街26号** for the [west building](../index.html#explore/-442.2/623.2/4.6).

## How the bike finds the right side

At build time the 3D doorway planner finds the selected stair, its outward normal and the end of the path. The lightweight map stores the path end to the nearest centimetre and the ID of its approach. The map projects from there onto the lane, which can be much closer to the entrance than the road in the address. These paths and doors are fitted to the model. The route graph is unchanged.

Before choosing a direction the builder checks the clearance used by the ride, including the angle and length of nearby parked vehicles. It can switch to the other side on a two-way lane when the usual starting position is obstructed. One-way restrictions still apply. The six [opposing approaches on 康怡六街](kangyi-upper.md) use the lane between their doors. The direction places the rider on the side nearest the selected garden path. This keeps the starts for the two records marked 6 on opposite sides, 2.2 m apart.

The [map tests](../tests/kangyi-map.test.mjs) check source links, site limits, search, the two copies of number 6 and each start against the modelled walk. The [browser test](../tests/qingyi-addresses.cjs) drives away from every start here and in 青怡居 in both graphics modes. The [mobile check](../tests/explorer.cjs) opens both sixth-street results and tests the displayed names and riding positions.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
