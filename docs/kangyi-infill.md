# Two long roofs between 康怡一街 and 湖景一街

The [supplement](../kangyi-infill.js) adds two unnamed buildings south of 康怡一街, on either side of the projected line of 青怡路. The original 92 康怡居 walk-up outlines and their counts stay unchanged.

## What the maps show

[Esri World Imagery, west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427177) and [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427178), together with the tiles immediately south, show two continuous red roof fields with dark margins, pale edges, small repeated bright marks and four projections along each northern rim. A pale rectangle interrupts the western field near its eastern end. The game recreates these features with geometry. The capture date is unknown.

The [OpenStreetMap street segment](https://www.openstreetmap.org/way/1289129623) passes [number 7](https://www.openstreetmap.org/way/1427835417) west of the gap and [number 5](https://www.openstreetmap.org/way/1427835421) east of it. They have consecutive odd numbers. The [area query](https://api.openstreetmap.org/api/0.6/map?bbox=113.3185316,22.9575702,113.3213609,22.9578862) returned no corresponding footprints for the intervening roofs at review time. The available evidence leaves their addresses, function and ownership unresolved.

## Placement in the ride

The coordinates below are approximate local metres, with positive Z pointing south. The model uses a depth of 13.6 m along Z and adjusts for the apparent northward displacement of the roofs by comparing them with the neighbouring outlines. Allow roughly 1–2 m of uncertainty.

| Building | Northwest corner (X, Z) | Northeast corner (X, Z) |
| --- | --- | --- |
| West | −366.1, 816.3 | −304.4, 815.8 |
| East | −301.0, 815.8 | −239.3, 815.3 |

- The 3.4 m gap and both street alignments remain open. The model leaves the small dark rectangle farther west of number 11 unresolved.
- Six storeys at 3.1 m each are a visual estimate borrowed from the [neighbouring walk-ups](kangyi-evidence.md). The neighbouring OSM ways specify four levels. Neither source measures the two new buildings directly.
- The game interprets the northern projections as stair stacks with green glass, the repeated bright marks as paired vents and the pale rectangle as a small rooftop enclosure. Entrance locations, window bays, south-facing balcony rails and finishes are inferred. The cream trim and glass draw on the [local gallery](https://m.kfang.com/gz/xiaoqu/111929.html).
- Each doorway has a short flight of steps fitted to the local ground. The vegetation filter clears the buildings and approaches while keeping the tree belt along 湖景一街.

The supplement checks the district, both flanking outlines and the three adjacent streets. A changed signature or a new footprint overlapping either site disables the pair for review. The [Node tests](../tests/kangyi-infill.test.mjs) check these safeguards, the two roof profiles, road and neighbour clearances, step heights and vegetation.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
