# Window finishes across the estate

Compare the arched upper rooms on [福华十一街](../index.html#cqu), the straight casements and service windows on [康怡三街](../index.html#kangyi), and the bowed bays beside the [月明轩 garden](../index.html#moonwalk). In the evening, look for a blind drawn partway down a group of lit panes. Its lower edge stays at the same height as you ride past.

## Evidence and limits

| View | Observable detail | How it informs the model |
| --- | --- | --- |
| Baidu [福华十一街](https://map.baidu.com/@12617004.65,2611580.37,19z#panoid=09004800121705021639199739B&panotype=street&heading=0&pitch=0), May 2017 | Dark recessed openings, alternating arched and straight heads, narrow end lights, condensers on the flanks | Retain the [different C区 rows](cqu-evidence.md) and add depth behind the bars. Keep the window finish inside the opening so painted arches cover the upper corners. |
| Baidu [western apartment end](https://map.baidu.com/@12615229.38,2611288.29,19z#panoid=09004800011705031029012979B&panotype=street&heading=270&pitch=0) and [recessed balconies](https://map.baidu.com/@12615829.57,2611201.47,19z#panoid=09004800011705031002112639B&panotype=street&heading=180&pitch=0), May 2017 | Small windows and equipment occupy narrow openings between broad pale returns. Larger balcony openings are shaded. | Retain the blank walls and the existing locations of service windows. The equipment faces have a fan, grille, separate side vents and a folded lower edge. |
| Fang [月明轩 corner bays](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/19/0fb1677e-a435-44ee-88f0-49b262069920/1400x1050.jpg?t=1) | Fine silver frames, darker transoms, green and blue glazing, some open casements, curtains at different heights and darkened projecting ledges | Keep the [curved geometry](yueming-evidence.md) and vary the glazing from room to room. Add a narrow seal, tracks, latch and runoff under the sill. Opening angles remain an approximation. |
| [Bilibili storyboard at 00:05](https://www.bilibili.com/video/BV18R4y1A7tP/?t=5) and the supplied daylight [No. 2 photographs](garden-pan-architecture.md) | Tall stacks read as continuous groups from above. At street level the sliding leaves, dark head and bright sill remain distinct. | Preserve the vertical alignment of the stacks. Change the appearance behind the frame independently of the structural divisions. |

The panoramas and [public video previews](bilibili-references.md) establish broad patterns. The room treatments, amount of wear and nighttime lighting are illustrative. The reference files stay outside the repository.

## What changes in each profile

[Compact homes](../compact-blocks.js) and [towers](../compact-towers.js) share the new [casement, sill and condenser drawing code](../facade-detail.js). The existing filtered lamp mask separates glazing from frames. The room seed selects the glass tint and how far the shade is drawn. The lamps on the gate and porch have their own controls. The home and tower colour sheets remain 512 × 512 each, with two 256 × 256 light masks. There are no extra texture fetches or draw calls.

[Full detail](../world.js) uses the same drawing code for its residential sheets. Where individual panes are already modelled, a 256 × 256 edge mask replaces the 4 × 4 white placeholder in the existing glass material. The original texture lookup shades both the reflected light and the view into the room behind the edge seal. Sixteen repeats preserve the existing room UVs. The increase is about 341 KiB of uncompressed RGBA texture storage including mip levels. A separate night adjustment varies the light coming through occupied windows, leaving the occupancy seed intact.

During a browser build, counting active building records as they emitted quads gave 3,597 compact home and 1,849 compact tower records. The full build used individual panes on approximately 3,787 records. Among the residential sheets the counts included 748 mid-rise, 200 bay, 43 high-rise and 24 city records. These are overlapping material counts. Garden walls can use the home sheet while a building uses the tower sheet, and fitted details can be emitted separately from the main shell. Specialist materials such as the mall signs retain their own treatment.

## Checks

The [finish tests](../tests/facade-detail.test.mjs) cover frame bounds, the tile repeat, shader lookups and separation of fixture lights. The [compact budget tests](../tests/compact-blocks.test.mjs) check the actual map and texture sizes.

In matched Chromium captures of six street positions, draw calls and rendered triangle counts were unchanged in both profiles. Two views were repeated at night. The test positions below use map metres, heading clockwise from north, pitch up and vertical field of view in degrees. The eye was 2.42 m above the local ground.

| x | z | Heading | Pitch | Field | Light |
| ---: | ---: | ---: | ---: | ---: | --- |
| 446 | −205 | 53 | 12 | 53 | Day |
| −336 | 649 | 123 | 16 | 49 | Day |
| −946 | 669 | 344 | 22 | 62 | Day and night |
| 102 | −212 | 290 | 19 | 60 | Day |
| 719 | −329 | 136 | 12 | 64 | Day and night |
| −377 | 851 | 337 | 18 | 48 | Day |
