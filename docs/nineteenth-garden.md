# The palm walk off 第十九街

The road through this part of the game is 绿怡南路. The street-view survey calls the same continuous stretch 第十九街. The model follows the palm-lined southern edge between 福华路 and 福临路 and the paved walk at its centre. I could not verify a name for this garden.

## Evidence

- Baidu, 2 May 2017, [looking along the verge at x641](https://map.baidu.com/@12617230.91,2611256.49,19z#panoid=09004800121705021653150499B&panotype=street) shows tall palms over a low clipped hedge, a strip of open lawn and a grove behind. Car spaces are angled along this stretch.
- [The west view of the entrance](https://map.baidu.com/@12617327.73,2611256.45,19z#panoid=09004800121705021653327009B&panotype=street) and [the view from the east](https://map.baidu.com/@12617336.26,2611256.41,19z#panoid=09004800121705021653340329B&panotype=street) show a broad light-coloured apron, a chartreuse bed, wine-coloured outer hedges, ball topiary and two openings. There is a pair of wheeled bins at the end, yellow hatching and short striped posts in front.
- Esri World Imagery [west of the axis](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427192), [east of it](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427193) and by the [oval](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427193) show the fan tapering to a path between two planted strips. A broader paved area surrounds a small turquoise oval. Use the game origin 113.3230° E, 22.9652° N and compare both sides of the tile seam at x733. The entrance spans roughly x723–747. The oval is about 12 by 6 metres near x735, z136.

## Interpretation and checks

The 2017 survey line is up to six metres south of the game road here. The planting follows the mapped kerb. The walk and oval use the aerial alignment. Street parking is still parallel to keep a clear lane on the ten-metre road. The approach moves two cars to nearby gaps, shifts one lamp along the verge and replaces 32 broadleaf trees with palms. There are no references for the exact palm count, interior planting, night lighting, post count or paving material. The blue oval is modelled as a level shallow basin without jets. The side trails are omitted and the wider woodland beyond the garden is approximate.

Run `node --test tests/nineteenth-garden.test.mjs`. The test samples both approaches around the three beds, the narrow central walk, level water above the sloping plaza, the two parking changes and the guard against missing road data. Browser views in compact and full include the west approach from x664, both directions across the street, the walk from x735 z102 and the basin from x735 z126. The evening comparison uses the ordinary street lights.

In a separate browser check, the bike started on the carriageway, facing south at x727.9 or x741.9, z87.4. Simulated W/A/D inputs carried it between the beds to x734.9, z129 in both profiles. The runs ended before the pool rim, with no collision correction in any of the four runs.
