# The back of the school on 福荫路

Start by the [barriers on 鸿福路](../index.html#survey/409.5/-592/198/3/60/1.75), follow 福荫路 south past the [long white deck](../index.html#survey/415/-512/325/3/60/1.75) and stop by the [hedge blocks below the teaching block](../index.html#survey/414.3/-345/310/12/65/1.75). On foot, go round the barrier by 鸿福路 and walk [under the deck](../index.html#survey/402.4/-512/180/3/60/1.7). The path leaves through the [gap where the tiled wall ends](../index.html#survey/402.4/-456.8/90/0/60/1.7).

## Public sources

The two halves of this street changed at different times, so each follows its own source.

* **The deck, 2019 to 2022.** Baidu stood at the junction in [November 2019](https://mapsv0.bdimg.com/?qt=pr3d&fovy=35&quality=90&panoid=09004800121911041026182908V&heading=205&pitch=5&width=1024&height=640), [January 2021](https://mapsv0.bdimg.com/?qt=pr3d&fovy=35&quality=90&panoid=09004800122101261349410195A&heading=190&pitch=5&width=1024&height=640), [November 2021](https://mapsv0.bdimg.com/?qt=pr3d&fovy=30&quality=90&panoid=09004800122111231502270395A&heading=195&pitch=7&width=1024&height=640) and December 2022. All four look along the open side of the garage.
* **The hedge, 2 May 2017.** The only drive along 福荫路 itself shows the [hedge blocks](https://mapsv0.bdimg.com/?qt=pr3d&fovy=35&quality=90&panoid=09004800121705021610382219B&heading=262&pitch=2&width=1024&height=600), a [locked gate](https://mapsv0.bdimg.com/?qt=pr3d&fovy=35&quality=90&panoid=09004800121705021610322359B&heading=270&pitch=0&width=1024&height=600) and the [teaching block over the trees](https://mapsv0.bdimg.com/?qt=pr3d&fovy=60&quality=90&panoid=09004800121705021610221709B&heading=232&pitch=22&width=1024&height=900).
* **From above.** Esri's [April 2017](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227758/427188), December 2021 and April 2025 editions show the old tree belt, the finished deck with its pale strip, and the new trees beside the wall.
* Tencent's street view has 鸿福路 in September 2014, before the rebuilding, and nothing on 福荫路.

## Lowering the street

Baidu records a camera height with every panorama. On 福荫路 it falls from 26.2 m beside the teaching block to 23.5 m at the north end. On 学院路 it is 25.6 m at the same latitude. The elevation tiles had read the trees and terrace roofs as a ridge, which put the street level with the playing deck and hid its open side.

[The grade](../fuyin-grade.js) lowers the road by up to 4.5 m, then blends back before the clubhouse on the east and the front of 祈福缤纷世界 on the north. 鸿福路 stays level as far as the footbridge, as it does in the 2022 drive. The roof and map exports in `data/` were rebuilt with `node tools/compact-map.mjs`. The deck, courts and teaching block keep their heights. The climb between the south courts and the deck is steeper in the game than on the real street, at about 7%, because the school plinth keeps its existing level.

## What is filmed and what is fitted

| Detail | Basis |
| --- | --- |
| White slab with a deep tapered underside, square supports, joints, grey rear panels, pale cabinets | Filmed 2019–22 |
| Rails, later spiral wire, small raking floodlights and cameras on the coping | Filmed 2021 |
| Dark vehicle mouth with a yellow block and 出口 sign, striped posts, retained lawn | Filmed 2019–21 |
| Low tiled wall, tall piers, black panels, camera posts | Filmed 2019–21 |
| Length of the wall, footpath line, tree positions | Aerial 2021 and 2025 |
| Hedge blocks, dark low shrubs, grey-white piers with flat caps and round bosses | Filmed 2017 |
| Deep eave, flared piers, condensers, garden door on the teaching block | Filmed 2017, counts fitted |
| Spacing of supports, louvres, doors, pipes, hanging lights, stains | Inferred |
| Bank closing the south end under the slab | Inferred |
| Steps behind the locked gate, gap at the south end of the tiled wall | Inferred |

In 2017 a level garden path led from the locked gate to the school. The asphalt yard had replaced it by 2021. The gate is kept as a remnant and stays shut. The turnstiles and closed road end at 鸿福路 are left out because the game's road continues through the junction.

Run `node --test tests/school-east-front.test.mjs`. It checks the fall of the road, clearance under the slab, the walk from the barriers to the gap, and the public pavement.

`tests/school-east-walk.cjs` takes the walker in through the gap, down to the bank and back to the barrier lanes in a browser.
