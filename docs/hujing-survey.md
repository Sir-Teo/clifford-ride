# 湖景居 · Roof terraces

The [Lake View street plan](hujing-evidence.md) has 366 stairs. Above each stair, two flats share the roof. The [survey](../hujing-survey.js) places **75 distinct patches** on the 732 half-decks. Of these, 36 face north and 39 face south. Their fitted rectangles range from 6 to about 46 m². Several extend across almost the entire usable width of one flat. A few are small, isolated squares.

| Appearance | Halves | Interpretation |
| --- | ---: | --- |
| Pale | 65 | Light roof sheet or similarly bright resurfacing |
| Blue | 5 | Blue to grey-blue panel |
| Dark | 5 | Bounded dark area, possibly a screen |
| Open | 224 | Relatively consistent surface with no strong outline |
| Unknown | 433 | Changes between views, shadows, trees or uncertain edges |

Height, material and use remain estimates. A flat repair can resemble a raised cover, especially in direct sun. The clearest green patches meet tree canopies at roof edges, so no rooftop gardens are assigned. Both open and uncertain readings leave the deck free of added cover. The detached roofs north of 湖景二十六街 fall outside this count.

## Comparing three views

The [oblique view](https://image5.kfangcdn.com/prod/garden/5807074d2347495f9c93e7853c1bbc65.jpg-f800x600w) helps distinguish the rear court from the street. The [corner photograph](https://image1.kfangcdn.com/prod/garden/0d4a67ceea084a69bcd4d64439ff98ac.jpg-f800x600w) shows the separation between the flat decks and red front awnings. For individual readings, the table links to Esri World Imagery Wayback tiles. Compare the same roof outlines across the columns. Each image is 256 pixels square with north up.

| Feature in the 2025 view | [2025-04-02][m25] · 12718 | [2022-04-06][m22] · 13192 | [2021-12-10][m21] · 45134 |
| --- | --- | --- | --- |
| Strip 1, bottom right. The pale rectangle on the west of stair 11 persists. A similar patch at bottom left on stair 7 appears only in 2025. | [2025][a25] | [2022][a22] | [2021][a21] |
| Strip 12, near the left edge in the upper third. A small pale square sits on the east of stair 178, separate from the large panel to its west. | [2025][b25] | [2022][b22] | [2021][b21] |
| Strip 15, lower left. The blue cover on the east of stair 240 reads much greyer in 2025. | [2025][c25] | [2022][c22] | [2021][c21] |

Numbers identify zero-based stair indices in [hujingSites](../hujing-site.js). Each strip spans two rows separated by a narrow service court. The street addresses of individual flats remain unverified.

## Registration

At level 19, [World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and archive 12718 matched pixel for pixel across all 60 tiles in columns 427180–427184 and rows 227766–227777. These count as one view. The linked source metadata gives capture dates for Maxar or Vantor imagery. Spot checks at 113.323° E and 22.964°, 22.961° and 22.958° N agree for each release. Reported source resolution is 0.46–0.50 m, with horizontal accuracy of 5–8.47 m. The display grid samples about 0.275 m per pixel. The game stores approximate local readings only.

1. Take the origin 136 pixels east and 59 pixels south of the northwest corner of tile 427180, 227766. For the 2025 view, undo the 2.1 m street registration shift and project each roof position in metres to column `X = (s.x − 2.1 + u + 144) / 0.27491`. Keep the gradual eastward drift in the southern rows.
2. Find the centre of each rear court using the two parapets. At column 640 the 22 centre rows from north to south are `197 317 437 557 678 799 920 1067 1187 1306 1428 1548 1669 1790 1911 2032 2153 2273 2394 2515 2635 2756`. At column X add `0.003 × (640 − X) + s.side × (1.75 + v) / 0.2735`. Positive v goes out towards the street. Positive u points east on either face.
3. Compare the green channel of roof strips by cross-correlation on the west and east sides separately. Matching a given 2025 position in 2022 takes 2–3 pixels east and 13–14 pixels south. In 2021 use 6–8 pixels west and 11–12 pixels south. Approximate shifts and off-axis views can move a border by several pixels.
4. Sample the interior of each half-deck on a 0.25 m grid with a three-by-three box average. Keep 1.75 m clear of the stair centre and the outer 13% clear of the side returns. Measure between 1 and 5.25 m from the rear wall. Clipping the candidates here keeps them clear of hatches, vents and the tiled lip.

## Reading a patch

These thresholds screen RGB values on a 0–255 scale. The columns follow capture dates. They reflect the different light and colour balance in each pass.

| Signal | 2025 | 2022 | 2021 | Other conditions |
| --- | --- | --- | --- | --- |
| Pale | G > 174 | G > 189 | G > 178 | −23 < G − R < 12 |
| Blue | B − R > −13 | B − R > 4 | B − R > 4 | B > G − 14 and G > 75 |
| Dark | G < 103 | G < 99 | G < 109 | −14 < G − R < 7 and B ≤ G + 1 |
| Green | G − R > 4 | G − R > 9 | G − R > 9 | G − B > 13 |

A cell must agree in 2025 and at least one earlier view. Dark cells require all three. A candidate rectangle must span at least 2 × 1.75 m, cover at least 6 m² and have support in at least 80% of its cells. Search at half-metre steps and include the deck limits. Score each supporting cell as +1 and each gap as −3. Keep the highest scoring rectangle per half and review the three crops side by side.

Of 115 candidates, 40 were set aside after review, especially unbroken dark decks with no distinct panel boundary and irregular patches next to trees. Other halves remain uncertain where one signal occupies more than 27% of a view, mean green varies by more than 42 between views or its latest spatial standard deviation exceeds 33. Quarter-metre edge increments keep the model consistent. The imagery cannot locate an edge that precisely.

Run `node --test tests/hujing-survey.test.mjs` to check the strip counts, bounds and reference positions.

[m25]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.323%2C22.961&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json
[m22]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.323%2C22.961&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json
[m21]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2022_r15/MapServer/4/query?geometry=113.323%2C22.961&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json
[a25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427183
[a22]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227766/427183
[a21]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427183
[b25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427182
[b22]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427182
[b21]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427182
[c25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227773/427183
[c22]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227773/427183
[c21]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227773/427183
