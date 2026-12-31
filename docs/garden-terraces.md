# 绿怡花园 · The detached rows

[Ride 九街](https://teozeng.dev/clifford-ride/#ride9) and look left as the bike heads east. Six detached houses face this side of the street. On the opposite side, four broader roofs cover homes with entrances on both 九街 and 八街. The [garden lane guide](garden-lane.md) explains the transition and the separate reconstruction of 十八街.

## Reading the roofs in both directions

In [Andy’s 00:25 aerial preview](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=25), count from the broad roofs to the first group of six. At [00:40](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=40) the long arm of each L is on the left, with pale or darker coverings over parts of the terrace on the right. At [01:50](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=110) the camera is looking back. The temporary green mesh on an end house helps match the two directions. At [01:55](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=115) the wider roofs come back into view.

The [96 recurring detached houses](../garden-rows.js) keep the projecting room on the west even when the entrance faces the opposite direction. The third-floor terrace occupies the eastern recess. Some terraces are entirely open. Others have sloping blue-grey panels, a pale canopy or a short red-tiled shade. Their different depths leave strips of exposed terrace visible from above. The samples are [storyboard previews](bilibili-references.md) from a video published on 24 May 2022. They support the broad pattern. Individual roof finishes, enclosure types and present-day alterations remain estimates.

## Checking the middle rows from above

Start with the [two northern rows](garden-roofs.md) and continue south in the [Esri Wayback viewer](https://livingatlas.arcgis.com/wayback/). Compare zoom 19, columns 427184 and 427185, tile rows 227757 through 227763. The [row table](../garden-rows.js) counts from zero at the north, with six entries per row from west to east. Rows 1 and 2 have their own detailed models on 十八街.

- In [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427184) the first house of row 3 has a deep pale patch. In the [eastern tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427185) compare the fourth house’s dark rectangle with the last house’s pale one. The different colour and extent of these patches also show up in [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427185).
- In [row 11](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427184) the two pale rectangles beside one another help distinguish this row from its neighbours. The deeper pale areas are modelled as five enclosed upper terraces across the garden. Shorter patches have light canopies. An overhead view cannot settle whether a canopy has glass walls below it.
- Compare the dark rectangles with a bright bar on the west side of the street between rows 7 and 8 in [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427184), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427184) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227760/427184). The northern one is on the first house. The southern one is on the second. They resemble the tilted collectors visible in Andy’s aerial of the broad houses. Both racks face south, with the northern legs raised on the roof. The equipment type and dimensions are estimates.

## From the street

The [58 / Anjuke gallery](https://mfang.58.com/gz/xinfang/xq100452648/) mixes detached homes with apartment views. These four exterior photographs informed the details.

- [Corner view](https://pic1.ajkimg.com/display/ajk/4f4e39e4b4d8edfc20d05874b445e4d6/800x600.jpg) shows an almost blank return, a little square window, a low tiled entrance hood and a long line of iron diamonds above a solid ground floor. Selected end houses use this combination.
- [Garden elevation](https://pic1.ajkimg.com/display/ajk/434f0a7a2211b281f83d9c6718334c10/800x600.jpg) shows a short upper railing turning the corner, a banded white cornice, a pair of globes on capped piers and bright flowers arching over a clipped hedge.
- [Lawn and driveway](https://pic1.ajkimg.com/display/ajk/179fe70c41895d8d5844cd075b2c686b/800x600.jpg) shows a paved approach to one side of a lawn. Another three-level house with an arched entrance stands across the street. [A side garden](https://pic1.ajkimg.com/display/ajk/13571aea62a048e001498ff3893700c3/800x600.jpg) shows a square pier, a low terracotta cap and planting tight against the boundary.

The photographs establish useful details without establishing the street number, compass bearing or date of each house. The model assigns the sparse side walls to a selection of exposed eastern ends. The [open ironwork](../garden-terraces.js) wraps back to the recessed doors, while glazed verandas retain their masonry bases. [Gate treatments](../garden-row-frontage.js) vary along the street. The original approach paths, street lines, surveyed outlines and both custom rows on 十八街 stay in place.

On the [十八街 ride](https://teozeng.dev/clifford-ride/#ride18), watch for the first pair of round gate lights on the left. The [garden elevation](https://pic1.ajkimg.com/display/ajk/434f0a7a2211b281f83d9c6718334c10/800x600.jpg) inspired the two rising rails, dark service panel, low clipped hedge and flowering branches at this entrance. Three of the eleven [neighbouring gardens](../garden-frontages.js) have opal globes and four have flowering shrubs. Their locations, planting and stone finishes are illustrative. The gate openings still follow the dropped kerbs.

On eleven exposed ends the lower balcony turns the corner at the eastern wall. A recessed pair of doors opens onto the side deck above the solid ground floor, facing a long return of diamond ironwork. The [school view](https://teozeng.dev/clifford-ride/#schoolside) also shows the backs of alternating rows. The uneven window sizes, small service lights, condenser brackets, plant pots and exact positions of the piers there are illustrative.

Run `node --test tests/garden-*.test.mjs` to check both orientations, roof geometry, gate clearances, terrace rails, approach paths and the balcony view.

## Through the garden gates in compact mode

[Look towards a deep setback](../index.html?quality=compact#survey/185.41/-456.95/178/-6/68/1.63) and [compare the short climb on 九街](../index.html?quality=compact#survey/147.7/-121.25/176/-14/68/1.6). The [lawn photograph](https://pic1.ajkimg.com/display/ajk/179fe70c41895d8d5844cd075b2c686b/800x600.jpg) shows pale paving inside the iron gate and a low border alongside the grass. The lengths, taper and door offsets are estimates based on the modelled plots. The private gates remain closed.

The compact paths previously ended two metres inside the gate. The 14 paths on 九街 now meet the lowest stair. The other 194 reach the house wall on the same centre line as the detailed entrance. Compact mode simplifies these private approaches to a single sloping surface. The [garden tests](../tests/garden-sixth.test.mjs) sample the triangles against the terrain and the [porch test](../tests/garden-ninth.test.mjs) checks both paving corners against each bottom tread.

The apron and path share their two gate vertices and the existing weathered concrete texture. Each pair of adjoining gardens shares one internal wall, removing 56 overlapping surfaces. Together these changes save 640 vertices and 112 triangles in compact mode. Five mobile WebKit views used the same number of draw calls as before. The [944.79 m walk](../tests/garden-row-walk.cjs) visits the 62 gates along 六街 through 九街 and returns via the west lane.
