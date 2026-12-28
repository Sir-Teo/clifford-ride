# Two long roofs between 康怡一街 and 湖景一街

The [supplement](../kangyi-infill.js) adds two unnamed buildings south of 康怡一街, on either side of the projected line of 青怡路. All 92 original 康怡居 outlines remain in place, including [two smaller louvred buildings](kangyi-ends.md).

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

## The walk behind the eastern block

The [Kfang garden photograph](https://image2.kfangcdn.com/prod/garden/c76b4cab573f46409e5241aaff9b1be4.jpg-f800x600w) shows brown perforated paving around a winding grey-green strip with narrow red borders. A row of two-wheelers stands by the iron fences. A slotted channel runs along the planting edge. The [paired balconies](https://image3.kfangcdn.com/prod/garden/0da8780730de44e79870dbc8632d544b.jpg-f800x600w) and [end wall](https://image1.kfangcdn.com/prod/garden/eb4acd0c8aa248169a229fa5a2fac38d.jpg-f800x600w) give examples of curved slab edges, shared piers and compressor shelves.

These pictures do not establish a particular street. The [modelled walk](../kangyi-walk.js) is an illustrative placement under the tree belt at the east block. It runs about 34 metres east, then curves through a gap in the palms to meet the 湖景一街 pavement. The clear strip, scooter parking, drain and fence fit between existing buildings and street furniture. The 79 mm raised paving follows the slope. Materials, individual balcony alterations, planting and scooter positions are inferred. The public-road network stays unchanged.
