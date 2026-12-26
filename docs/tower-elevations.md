# Tower elevations and entrances

The original map contains 98 records in its high-rise residential class. Of those, 95 have block numbers. This pass preserves their source rings, storey counts and map labels. The [Wonderland section](wonderland-model.md) sets the 24 mall towers on a common base. The [lakeside evidence](lakeside-evidence.md) and [hotel references](clifford-hotel.md) link to the exterior photographs, reports and other records used for interpretation. The game generates its surfaces locally.

## What to look for

| Place | Change in this build | Confidence |
| --- | --- | --- |
| 天湖居, 12 numbered towers | Pale façades, green glazing in a two-storey band, white piers and layered cornices | The photographed building has this treatment. The game applies it to the top two of the existing 17 floors. The image may show one more physical level. |
| 倚湖湾, 14 towers | A recessed centre crossed by pale bridges, gold diamond, paired bowed balconies, two solid end walls and open roof trellises | The two widths follow the map. The [photographs](shore-evidence.md#倚湖湾--towers-and-clubhouse) show both curved and flatter crowns. Their exact distribution remains uncertain. |
| 祈福缤纷汇, 24 towers | Upper balconies clear the shopping centre. The tower doors open onto its roof. | The shared outline is mapped. Access arrangements, roof level and balcony placement are inferred. |
| Other numbered towers, 45 buildings | Double doors, stair treads, covered entrances, glazing and signs | Block numbers follow the map. The side with the entrance and its proportions are estimates. |
| 祈福酒店 | Four new elevations, an east entrance and a paved approach | Photographs show two elevations. The rear and opposite end repeat those details. |

Two unnamed high-rise records have since been reclassified. The game replaces record 1141 by the [glazed atrium at 天湖居](shore-evidence.md) and record 3 by [毓贤学校](yuxian-evidence.md). The [186 disagreements in the source review](floor-review.md) remain open.

## Geometry and tests

[The entrance planner](../tower-entry.js) compares wall midpoints, the nearest roads in front, and nine ground samples. It rejects entrances that would cross building outlines, mapped water or motor roads. The shared deck is a separate case. Its doors need space within the shopping centre footprint, clear of other towers. The short paved landings follow the terrain until they reach an obstacle, kerb or the distance limit. The interior visible through the doors at night is an illustrative texture. One texture holds all 36 distinct number strings. A local clearance check removes generated scenery at ground entrances while retaining objects on roads below elevated entrances. The steps follow simplified terrain and can disappear into the slope on the uphill side. Entrances are exterior scenery. The ride still uses the mapped wall for collision.

[The projection check](../tower-stacks.js) clips each bay or balcony outline against nearby walls and earlier stacks. The first floor it can occupy has to clear the obstacle including the underside of the slab. All 24 mall towers now start their apartment levels at the same roof height. Window fittings on a wall behind a projecting bay are skipped. The same test handles inward corners on a single tower.

Run the checks from the repository root.

```sh
node --test tests/tower-entry.test.mjs tests/tower-stacks.test.mjs tests/yihu-towers.test.mjs tests/hotel.test.mjs
python3 -m http.server 8791 --bind 127.0.0.1
# In a second terminal with Playwright and Chromium installed
CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs /tmp/ride-buildings
```

The browser check collects the actual rendered block plates, mall balconies and glazed roof panels. It also captures isolated architectural views. For the full street scene open the ride and use **Mall and towers** or **Lakeside towers**. The map uses simplified vegetation at a distance.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
