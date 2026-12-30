# Clifford Wonderland in the ride

Approach 祈福缤纷世界 from the north to see the blue glass tower, flower lights and gold entrance. Look east for the truss bridge towards the club. The [source notes](wonderland-evidence.md) distinguish the numbered apartment buildings, the commercial centre, the separate Clifford Suites building and the club across 福华路.

## What changed in the model

The [map](../data/world.json) represents the shopping centre as one solid retail building underneath 24 taller outlines. Previously the game raised a four-storey retail wall above the highest terrain point and started all the residential towers independently at street level. That buried the lowest six to eight tiers of balconies inside the shops and left the entrances on different landings.

The [building profile](../architecture.js) now matches the centre by its exact ring and applies two above-ground commercial levels. The [projection code](../tower-stacks.js) places the remaining 31 levels of each 33-storey building above the same deck. It uses the same height for both the graphics and the checks against neighbouring walls. The commercial storeys are modelled at 5.5 m each, with a 1 m parapet. The deck surface is at 41.13 m in game coordinates. The common threshold is 12 cm higher. The apartment levels retain the game's existing 3.1 m spacing. These measurements describe the model. The [project sheet](https://house.leju.com/gz/132161/xinxi/) gives a typical storey count, while the precise dimensions and individual height differences remain unknown. Retail units step down to local grade on the lower sides.

The [deck](../wonderland-deck.js) uses the light rectangular masses in the municipal filing's [aerial views](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=110) as a guide. Seven low glazed ridges, four banks of ventilation equipment and 38 small planting beds are interpretations. The game leaves at least 5.5 m in front of residential doors before the parapet or another building. Equipment and planters avoid the entrances. Interior galleries, the basement and the precise course of the canal remain unresolved. The ground boundary now follows the [two outer courts](wonderland-west.md).

The [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227754/427187) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227754/427187) Esri archive editions both show a second gridded panel below the northwest bank. At zoom 19 the separation measures roughly 140 pixels, about 39 m. The new panel is centred at X 333, Z −758. Parallax leaves several metres of uncertainty. The panel material, eastern equipment and planting counts remain estimates. The [compact roof](../compact-wonderland-deck.js) uses the same plan in one existing batch. Its flat base is 95 cm higher because it closes at parapet level. The detailed deck now carries all 266 shrubs on the raised beds.

The long elevations have pale projecting piers and dark balcony guards inspired by the [first exterior photograph](https://gz.esf.fang.com/loupan/2811172254/photo/). The [shopfront notes](wonderland-front.md) explain the tenant order at the central entrance. The [bridge notes](wonderland-bridges.md) show how both landings meet the actual wall outlines.

## The north plaza

The [district panorama](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) and the Fang gallery show the glass tower with a vertical Chinese sign beneath a striped disc. The game keeps the original outline in the export and turns record 5770 to place its long elevation along 迎福路. The rendered walls, collision polygon and compact roof use the same revised outline. See the [entrance and shops](suites-shops.md). The glass pattern groups panes into broad horizontal bands as in the photographs. The export's 24-level height remains an estimate. The model has a canopy at the east entrance, an offset sign bay on the north face and a silver ribbon in a pool nearby.

The opening report describes nine planted metal sculptures. The [plaza](../wonderland-plaza.js) gives the nine flowers heights ranging from 16 to 26 m, with cyan, amber and green lights following their ribs. The individual heights, spacing, paving, benches and shape of the silver sculpture are approximate. The renderer skips generated scenery over the plaza and clears 70 overlapping trees, shrubs and cars along the north approach. The [pickup lane](wonderland-front.md#the-north-entrance) follows the original through street.

## Reproduce the checks

Run `node --test tests/wonderland*.test.mjs tests/tower*.test.mjs` for the clearance checks. With the [local server](../README.md#run-locally) running, `CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs /tmp/wonderland` checks the actual podium mesh, the base and roof of all 24 towers and their balcony batches. It also renders the entrance, roof, bridge and Suites building in isolation. The offline planner test covers the ride from the main gate to the metro.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The linked pictures and plans remain with their publishers.

## Flower lighting on 祈福广场

At the [south edge of the court](../index.html#survey/452/-922/0/20/76/2.3), the nine flowers retain the same estimated profiles, spacing, petal texture and night colours. The metal lights have no texture map, so adjoining segments of each rib now share two corners. The leaves still repeat their texture on every panel and reuse the coordinates at the join. This avoids 11,952 point evaluations across the nine flowers.

The three light batches together use 6,048 source vertices, down from 10,368. A comparison in triangle order matched all positions, normals and colours and the textured petal UVs. The [geometry checks](../tests/wonderland-basin.test.mjs) verify the diagonal and shared edges along every rib. The same view before and after yielded byte-identical captures within each browser, with 304 draws and 855,689 triangles in Chromium and 125 draws and 226,017 triangles in compact WebKit. The [north curve drive](../tests/plaza-curve.cjs) cleared ten parking spaces in each browser.
