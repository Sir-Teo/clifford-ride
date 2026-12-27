# The A区 and B区 roofline

Looking past the courts from [the school field](https://teozeng.dev/clifford-ride/#schoolfield), the closest pitched roofs are in C区. Projecting the terrace sites into the same camera puts B区 in front of A区 farther east. Both eastern districts use the [same house builder](../bqu-block.js).

The [oblique view of A区](https://image1.ljcdn.com/hdic-resblock/2945b427-8d01-434e-9457-8e8847f660fe.jpg) shows warm clay, narrow pale party walls, darker eaves and a distinct ridge on each run. The model uses that construction in both districts. The [A区](aqu-evidence.md) and [B区](bqu-evidence.md) notes describe the evidence for the building positions and house divisions.

## Reading each slope

[The survey](../terrace-roofs.js) gives each estimated house two finish codes in compass order, north then south. Each line follows one street frontage in site index order. A change in the side of the street swaps the front and rear slopes. Mirroring the private stair leaves the compass order intact.

| District | Houses | Clay on both sides | One side covered | Both sides covered | Likely roof openings |
| --- | ---: | ---: | ---: | ---: | ---: |
| A区 | 1,035 | 929 | 34 | 72 | 72 |
| B区 | 738 | 660 | 17 | 61 | 29 |

For a visible example, follow the northern row of the first B strip east from 福华路. The third pair has a pale western half. On the fifth pair the pale half is on the east. Farther east, one of the detached houses has a much lighter south slope.

I compared three Esri World Imagery views at zoom 19, across columns 427191–427198 and rows 227757–227766. The reference tiles for [World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227760/427192) and [Wayback 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227760/427192) matched at that location. [Wayback 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427192) and [Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427192) supplied the other two views. Release identifiers do not establish exact capture dates.

1. Project each ridge centre at 4.67 m from the back of the house. Align each view separately by the local concentration of red tile. The offsets below are east and south in source pixels, about 0.275 m each.
2. For each slope, sample the middle 52% of the house width over 11 pixels centred eight pixels away from the ridge. Compare the median green channel and the excess of red over green to the district-wide reference for that compass orientation, pooled across A and B for each view.
3. Require a bright, low-chroma signal in at least two views for a sheet cover. The pale and buff classes exceed 1.24 times the reference green and stay below 0.65 times the reference red excess. The greyer cover class exceeds 1.07 times the green with less than 0.47 times the red excess. Dark and uncertain surfaces retain tiles. The model adds slight seeded variation to weathering, coping and tile alignment.
4. Look for compact dark areas bounded on four sides by brighter roof in multiple views. Exclude party walls, ridge caps, eaves and sheet finishes. The survey records one approximate east and south offset in metres for each retained feature. The model interprets these as raised hatches with folded metal edges.

| Strip numbers | World Imagery | 45134 | 13192 |
| --- | --- | --- | --- |
| A 1–5 | 0, −17 | −6, −3 | 1, −5 |
| A 6–8 | 0, −15 | −6, −1 | 1, −3 |
| A 9–13 | 0, −13 | −6, 1 | 1, −1 |
| B 1–5 | 0, −13 | −7, 1 | 1, −1 |
| B 6–8 | 0, −14 | −5, 1 | 2, −2 |
| B 9–11 | 1, −11 | −4, 3 | 3, 0 |

The survey estimates visible finishes. Bright repairs, painted tiles and covers can look alike. Small dark areas may be vents, roof windows or shadows. Tree cover, off-axis views and approximate divisions under shared roofs can shift a feature to an adjacent house. The source imagery stays with the publishers.

Run `node --test tests/terrace-roofs.test.mjs tests/aqu-block.test.mjs tests/bqu-block.test.mjs` to check coverage, orientation, edge clearance, geometry bounds and triangle counts.
