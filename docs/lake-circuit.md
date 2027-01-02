# Round 祈福湖: birds, fittings and the water's edge

**Certain** means the object is plain in the linked picture. **Likely** means the object is plain and its place is matched from other features. **Inferred** means that detail is an estimate. Bearings from the May 2017 Baidu street views place roadside objects to about 3–5 m.

## Birds and fish

| Detail | Certainty | Source |
| --- | --- | --- |
| Black swans: sooty, ruffled back, red bill with a pale band | Certain | [南方+, 11 December 2020](https://static.nfnews.com/content/202012/11/c4423392.html), [广州日报, March 2024](https://gzdaily.dayoo.com/pc/html/2024-03/02/content_871_851254.htm), [February 2025](https://static.nfnews.com/content/202502/19/c11005335.html) |
| White swans | Certain | One swims in the 2020 pictures. [A 2011 report](http://news.sina.com.cn/c/2011-05-18/013822482219.shtml) counts over 40 swans of both colours |
| Seven black swans, two white and three grey cygnets, and their routes | Inferred | The pictures show a few birds at a time. No picture shows the cygnets |
| Night herons over the island at dusk in loose flocks | Certain | The 2020 pictures have about 40 in one frame. [A November 2019 report](https://news.southcn.com/node_54a44f01a2/e29f59f56f.shtml) gives 500–600 |
| Their flight line to the southwest | Inferred | |
| Egrets and night herons standing on the island beach, two courses of dark rock with weeds at the waterline | Certain | [广州日报, 10 January 2022](https://huacheng.gz-cmc.com/pages/2022/01/10/218139d174f84cc5b2d6809d9202fabb.html) |
| Carp in the shallows and rings on the surface | Inferred | |

Swans cruise, dabble and preen. The herons gather at dusk. A few cross by day, and none fly at night or in heavy rain. Day and night numbers are inferred. Reduced motion holds every bird still. Each kind is a single instanced draw.

## Fittings

| Detail | Certainty | Source |
| --- | --- | --- |
| 戏水池 / PLAY POOL board and blue bin | Certain; English words slightly blurred | Panorama `09004800121705021606510359B` |
| Blue notice on white tube legs, navy plate and pictogram plate | Objects certain. 温馨提示 is a likely reading. The body is blocks, as it cannot be read | Same panorama |
| Smaller pale-blue kidney basin | Likely; could be dry | Esri aerial at level 19 |
| 自行车道 over 单行线 ONE WAY | Certain | Panorama `09004800121705021606342699B` |
| Green gooseneck 环湖西路 plate | Certain. The English line follows the 2005 estate plan and is inferred | Panorama `09004800121705021606215029B` |
| Bowls of lime shrubs on three stone columns; cycad, split-leaf philodendron, lime shrubs and boulders over a dark purple carpet | Certain, in this order. Sizes estimated | Panorama `09004800121705021606097609B` |
| Play tower with green and red domes, orange and yellow panels, blue tube slide, philodendrons in front | Objects certain, position likely | Panorama `09004800121705021551453989B` |
| 环湖北路 wall under creeper, hanging fronds with brown trails, elephant ears, red hibiscus | Certain; height and length estimated. The openings at the three stair doors are inferred, since the game's terrace behind stands at street level. The parked cars there made way for the planting | Panorama `09004800121705021549485919B` |
| Two red 倚湖商店街 boards | Certain. The second stood near (530,885), which is inside a building outline in the game, so it is set 8 m north on the verge. That place is likely | Panorama `09004800121705021600132199B`; Baidu street view near (530,885) |
| Low fan palms at the back of a mown verge with a dark clipped hedge behind, west side of 环湖西路; broadleaf trees without palms on the east | Certain from z 400 to 690. Inferred on to z 742. Heights estimated | Panorama series of 2 and 3 May 2017 at (235,677), (235,488) and (231,416) |
| Square knot garden | Likely outline. Hedge height and inner pattern inferred | Esri aerial at level 19 |
| Lifebuoys | Object certain, positions inferred | The 2020 pictures |
| Speckled benches | Object certain, positions inferred | [Terry Fox run, 2024](https://cliffordschool.org/wp-content/uploads/2024/11/terry-fox-day-2024-7-clifford-international-school-guangzhou-china-scaled.jpg) |
| Single yellow globe lamps | Object certain, positions inferred | [Terry Fox run, 2023](https://cliffordschool.org/wp-content/uploads/2023/05/clifford-international-school-panyu-guangzhou-2023-terry-fox-run-5-scaled.jpg) |
| Four globe lamps round the pink columns on the north landing | Inferred. The film was shot by day | |
| Pools of lamplight on paths and grass | Inferred | |

The creeper wall uses leaf sprites over dark stems, so its edge is open at the coping and door jambs. Brown root hanks, drooping fronds at mid height and the leafy bank at the foot are certain. Their spacing is inferred.

## Island beach

The [January 2022 photograph](https://huacheng.gz-cmc.com/pages/2022/01/10/218139d174f84cc5b2d6809d9202fabb.html) shows almost level grey-white sand, patches of moss towards the back, scattered debris, a low dark kerb and two loose courses of angular mid-grey granite with weeds between. These are certain. The position of each patch and stone is inferred, and so are the two gaps in the rocks. `beachBed` in [lake-pier.js](../lake-pier.js) lowers the few nodes of the 12 m height grid that made a two-metre hump here.

The stones use the granular asphalt scan, because the game has no rock scan. Lamps add to the shared street-light map, and the grass now reads that map too. No real-time light was added.

Two objects are left out. Ochre jetty posts with white caps and a red notice are clear in the 2020 pictures, but not which bank they stand on. A boat-hire price list survives only as a document, and nothing shows it on a board.

The junction island at 环湖西路 and 学院路 is left out. Its surveyed place falls in the lane that game traffic uses.

## Water near the bank

The reflection material reads the distance to the bank from a 90 KB field made at start-up, so nothing is downloaded. Near the edge the olive water clears over silt and stones, and a thin lap of light moves along it. Brown-green water and red earth at the waterline are certain from the 2020 pictures. The bed, floating leaves and clumps of blades are inferred.

Run `node --test tests/lake-circuit.test.mjs tests/lake-reflection.test.mjs`.
