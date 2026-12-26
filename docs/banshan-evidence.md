# 祈福·半山臻品

## Site and height

[南方网's launch report](https://news.southcn.com/node_810c33d731/9ecd05e0ca.shtml) identifies three towers and describes two lifts serving four apartments per landing in the first release. [House730](https://www.house730.com/greater-bay-area-9726/) describes three southwest-facing towers with 32–33 floors, a raised garden and two balconies per flat. The listing gives no per-tower height assignment. [The elevation model](../banshan-fronts.js) retains the export's 32 levels on each of the three clockwise outlines. A standard 3.1 m game storey puts the main roof 99.2 m above the upper landing. This is a rendering estimate.

| Export record | Label | Approach in the game | Long northeast wall |
| --- | --- | --- | --- |
| 1138 | 3栋 | Northwest return facing the school grounds | 25.7 m |
| 1139 | 1栋 | Northwest return near the end of 福宁路 | 25.7 m |
| 1140 | 2栋 | Southeast return facing the outside road | 25.8 m |

The footprints and labels come from the game's OpenStreetMap export (© OpenStreetMap contributors, ODbL). The three plans rotate with the hillside. Each has a projecting 19.7–19.8 m southwest face, a broader northeast face and four short side walls. The model checks the complete outline, label, use, zone and storey count before applying the elevation.

## From the street

- The clearest [photograph beside 毓贤学校](https://img.house730.com/2023/05/16/8797e7e5b29f4d249ab6a4b0906defc2.jpeg?x-oss-process=style/1080xauto_f2.webp) shows a white shaft divided by narrow dark vertical strips, recessed balconies on either side, horizontal openings on the end wall and open frames at the top. The game places this composition on the long northeast face based on the angle from the school. Applying it to all three towers assumes a repeated plan. The [group overview](https://img.house730.com/2023/05/16/015edf81a6134c9f8c4cbaed7bf413ed.jpeg?x-oss-process=style/1080xauto_f2.webp) helps compare the silhouettes.
- [Launch coverage](https://www.sohu.com/a/587341640_100116740) describes L-shaped glazing and dual balconies. The [two-bedroom plan](https://img.house730.com/2023/05/16/2a589fe189df4805ae9ebbbeac39808e.jpeg?x-oss-process=style/1080xauto_f2.webp) and [larger flat](https://img.house730.com/2023/05/16/bd6eca51811c4ee298aeea9abe833c3b.jpeg?x-oss-process=style/1080xauto_f2.webp) show living-room balconies, corner bedroom panes and smaller utility spaces. The game assigns two larger stacks on each long face and four narrower stacks on the returns. The precise arrangement, metalwork, condenser locations, room lighting and roof dimensions are inferred.
- The [entry illustration](https://img.house730.com/2023/05/16/739ab2d46ad149369e1e0e1c590c954c.jpeg?x-oss-process=style/1080xauto_f2.webp) depicts steps and water features. Launch materials describe a garden approximately 11 m above its surroundings. That figure does not establish a second height increment at the tower footings. The model follows local game terrain, which already falls across the sites, with the existing lobby algorithm setting the entrance grade. The exact doors and underground levels are unresolved.

[Node checks](../tests/banshan-fronts.test.mjs) cover outline matching, balcony and corner-window stacks, roof support, face orientation, ground, kerbs and lobby clearance. Run `node --test tests/banshan-fronts.test.mjs`.

## Garden and approaches

[The hillside garden](../banshan-garden.js) follows the light paving around the outside of the three towers and the terracotta-coloured paths between 2栋 and 3栋. Their general alignment and the stepped northern court were read from [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 19. The game uses its own paving and geometry. Tree cover, tower shadows and apparent roof displacement make the connections to the lobbies approximate.

Two approaches lead from the eastern pavement and turning head of 福宁路. A pedestrian loop serves all three existing entrance aprons, leaving the covered school entrance and sports courts clear. The pale and rose walks follow the local terrain. Planted circular retaining beds keep their crowns level across the slope. The northern garden has two stone terraces connected by broad shallow steps, a smaller flight towards the lower path and open slatted shelters.

The paired brass swans, small ornamental basin and warm-coloured pergolas interpret the [project illustration](https://img.house730.com/2023/05/16/739ab2d46ad149369e1e0e1c590c954c.jpeg?x-oss-process=style/1080xauto_f2.webp) and the [launch description of a swan water garden](https://www.sohu.com/a/587341640_100116740). Neither source establishes the as-built basin position or status. Bed shapes, planting, lettering and step dimensions are design estimates. The shared ground surface remains unchanged.

[The garden tests](../tests/banshan-garden.test.mjs) check paths at the three landings, school and roadway clearance, stair heights and planting positions against the game terrain.
