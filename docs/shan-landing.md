# 山泉居 · Low building on the climb to 九街

[Turn in from the climb](../index.html#survey/-1257.5/353.6/343/0/77/2.73), [look west from 九街](../index.html#survey/-1248/357/325/4/72/2.51) or [inspect the roof](../index.html#survey/-1258/335/0/-88/72/27). The roof lies on the **inside** of the bend, between the [paved climb](shan-ninth.md) and the apartments. It is on the left when travelling from 八街 towards 九街.

## Evidence

Compare the right half of column 427164 across the seam between these pairs of Esri zoom 19 tiles. The overhanging tree cover varies considerably between images.

| View | What resolves |
| --- | --- |
| [World Imagery north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427164), [south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427164) | A flat grey-brown roof and narrow light edges. A short pale strip projects at the south end. |
| [Wayback 239 north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227769/427164), [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227770/427164) | The path bends around the southwest corner. The bright projection is slightly east of the centre of the south wall. A small pale square is visible inside the southeast rim. |
| [Wayback 29260 north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227769/427164), [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227770/427164) | This oblique image shows the pale southern extension, the same southeast square and the parapets along both long edges. |
| [Wayback 45134 north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227769/427164), [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227770/427164) | More of the roof is hidden by foliage. The southern projection and the gap to the apartments are still visible. |

The tilted view, shadows and foliage limit the accuracy of registration. The model keeps the original 12.9 by 16.4 m rectangle. The southern projection occupies about three tenths of its width. I modelled it as a shallow 3.92 m canopy, centred 1.5 m east of the roof centre on the wall at z = 345.5. This suggests an entrance. The door itself is hidden. Its height, glazing, window grilles, roof fittings, railings, planted banks and retaining details are estimates. Neither the function nor the number of storeys can be confirmed. The single unnamed floor is retained. The white building to the right of the rider in the [2024 cycling preview](https://www.youtube.com/watch?v=-MLejVGgVt0&t=857s) is a different sighting and supplies no details for this facade.

## Contact and limits

The ground falls almost 5 m from the sill to the northeast corner. The [shared model](../shan-ancillary.js) carries masonry down into the hillside. At the southwest corner the roof footprint passes within 5 cm of the paved edge, so the lower trim is kept within that gap. The former broad grey strip around the entire building is now grass.

The [landing](../shan-landing.js) replaces a guessed stair farther west. With the new entrance position the centre of the raised path edge lies only about 7 cm below the threshold. A short level landing and graded connection meet five path vertices exactly. The maximum slope along any of the five approach lines is below 4.1%. Separate collision rails stop short of the path. Neither the elevation grid nor the public path changes.

[Checks](../tests/shan-landing.test.mjs) cover the original roof index, full and compact fit, both boundary polygons, all 64 paving triangles, the exposed foundations and clear entrances. The work stays at least 7.4 m inside 山泉居 and 13.1 m inside the estate. With parked vehicles present and moving traffic paused, local rides covered the whole climb, its closest pass, the landing and both approaches in each direction in both modes. All twenty runs finished 0.65 m to the right of the nominal route without retries.
