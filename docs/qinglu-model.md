# The three neighbourhoods west of 绿怡东路

Start on 青怡路 and look into the private passages. The pale entrances have blue plates and lanterns, with bowed balconies on both sides of a glazed stairwell. Cross 祈福大道 to see the shallower four-storey rows. North of 绿怡十一街, look for deeper buildings with a single roof and an entrance shared between two halves.

The [field references](qinglu-evidence.md) link to the source photographs, local descriptions and property counts. The game uses original geometry, canvas patterns and textures. The reference photographs stay with their publishers.

| Neighbourhood | Exported outlines | Modelled entrances | Storeys | Basis for placement |
| --- | ---: | ---: | ---: | --- |
| 青怡居 | 166 | 166 | 5 | Block labels and opposite rows |
| 绿怡居, southern rows | 348 | 348 | 4 | Street exposure, shared walls and front clearance |
| 翠怡居, northern rows | 148 | 74 | 5 | Shared walls and the nearest suitable frontage |
| Total | 662 | 588 | | |

## What changes at street level

- **青怡居** uses the exported street and block labels on 166 individual plates. A shared texture sheet holds the lettering. Each porch sits beneath a flat projecting cap. The rails use a floral pattern. [Address rows and paths](qingyi-lanes.md) explains how nine inferred passages meet the mapped roads. These paths are scenery. Route planning, one-way restrictions and Cruise use the existing road network.
- **绿怡居** has green glass balconies, clay tiles and a curved fanlight over the door. The [row model](luyi-site.md) suppresses windows on shared walls. It places 305 approaches on the street side and 43 at the rear where front clearance is tight. These are possible access points. A street associated with a row does not establish a postal address.
- **翠怡居** has projecting piers, paired balconies with diamond rails, circular ornaments and a tiled canopy. Of the 74 modelled entrances, 62 face named streets and 12 face unnamed lanes. A photograph shows two numbers at a single doorway on street sixteen. We have no way to assign those numbers to a particular polygon. The model leaves the numbers off.

## Joining the northern pairs

[cuiyi-site.js](../cuiyi-site.js) requires a shared long edge with matching endpoints in opposite order. It joins the two exterior rings and removes the intermediate point where each nearly straight façade meets the seam. A midpoint tolerance limits this simplification. The tests compare the combined area to both original areas for every pair. Each result keeps both original record indices in `members`. The floor, roof, stair, collision outline and window spacing are calculated once for the joined building.

The five-storey interpretation conflicts with all 148 four-storey map tags. The photographs, transaction examples and descriptions favour five. The calculation of 74 stairs × 5 storeys × 4 homes gives the reported 1,480 homes, but portal counts vary and there is no verified schedule of addresses. Only the runtime model changes. The [source ledger](footprint-sources.md), export and [comparison of the original counts](floor-review.md) remain reproducible. The isolated rectangle at record 843 and the separately named 绿怡花园 retain their previous models.

Porch positions, step counts, storey heights, materials, roof treatments and balcony variations are estimates. Street-facing photographs give examples of each design. They cannot establish the finish of every wall or which individual buildings have since been altered.

## Reproduce the checks

Run `node --test tests/qing*.test.mjs tests/luyi*.test.mjs` for the source and geometry checks. With the game served on port 8791 and Playwright available, run `CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs /tmp/qifu-buildings`. The browser test renders the building batches, checks the plate count and traces 748 entrance approaches against generated collision walls, including the [160 earlier walk-ups](diewu-model.md).

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
