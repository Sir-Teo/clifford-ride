# Shiguanglu · 市广路站

[Guangzhou’s opening report](https://www.gzwxb.gov.cn/context/contextId/205829) lists Shiguanglu among Line 22’s four original underground stations. The [municipal planning bureau](https://ghzyj.gz.gov.cn/xwzx/gzdt/content/post_11151378.html) identifies the station on Line 22. The [mapped station](https://www.openstreetmap.org/node/9625872462) supplies the English spelling. The game retains its existing Places landing and discovery ID.

## What appears on the street

The map export includes [way 832854204](https://www.openstreetmap.org/way/832854204/history) as building 6. It is a station tagged `layer=-1`. Its 190.5 × 31.7 m footprint runs beneath the northern carriageway of 市广路. The original game drew it as a two-storey shop block, added walls across the road and darkened the ground above it. The surface pass now omits that volume. The station interior remains underground and is not playable.

The three exit nodes below belong to the exterior edges of their respective entrance buildings. [The game](../metro.js) places the doors at these nodes and orients each canopy using the opposite short edges. It suppresses the generic apartment or office geometry on these footprints and keeps the entrance colliders. Positions use the game's local east and south axes in metres. The decimal precision describes the transform only.

| Door | Entrance node | Shell way | Record | East | South |
| --- | --- | --- | ---: | ---: | ---: |
| A | [9143482243](https://www.openstreetmap.org/node/9143482243) | [989257486](https://www.openstreetmap.org/way/989257486) | 34 | 998.79 | −981.25 |
| B | [9143482244](https://www.openstreetmap.org/node/9143482244) | [989257487](https://www.openstreetmap.org/way/989257487) | 35 | 796.79 | −973.01 |
| C | [9671332205](https://www.openstreetmap.org/node/9671332205) | [1052362731](https://www.openstreetmap.org/way/1052362731) | 37 | 970.89 | −899.26 |

The old C canopy extended into the southern carriageway. The new canopies have bilingual street-facing panels, separate line and exit badges, glazing, roof ribs, handrails and tactile paving. The shape, finishes, lettering and precise architectural details are illustrative. No claim about current lift availability or accessible routes is made. These are the three entrances in the local map snapshot.

## Bus 312

The existing red bus depicts the earlier 祈福新邨 terminus. [Guangzhou’s notice, item 11](https://jtj.gz.gov.cn/zwgg/ywgg/ggjt/gjxldzgg/content/post_11058335.html) moved the terminus to 金山谷花园总站 from 24 October 2026 and added 地铁市广路站 in both directions. The mapped [north](https://www.openstreetmap.org/node/4547499986) and [south](https://www.openstreetmap.org/node/4547499985) bus platforms are separate from the metro entrances. The existing bus artwork is retained as a period detail. Its simulated traffic movements do not model a live route.

## Replay the checks

The four original polygon rings and the station name must all match before the overlay activates. A future export with a changed record falls back to generic geometry for review. The original data, indices and building seeds stay intact.

```sh
node --test tests/metro.test.mjs
python3 -B tools/check_metro.py west.osm east.osm
```

The first command checks the pinned source IDs, alignment, fallback, road clearance and obstructions without XML files. The second checks the station layer, entrance membership, street level, label and local coordinate transform against [local OSM XML](building-evidence.md). It makes no network requests. An updated source may require a fresh comparison.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
