# 海晴居 · Six garden entrances south of the drive

[West end](../index.html#survey/-762/312/168/10/65/1.84) · [Entrance canopy](../index.html#survey/-729/323.1/161/10/64/1.91) · [Balcony railings](../index.html#survey/-674.1/312/179/10/60/1.76) · [East end](../index.html#survey/-637/310/221/20/65/1.97)

The last east–west lane between 457 and 458 is road 459 in the model. The six entries facing it from the south are row F, indices 64–69. These indices identify scene records. Assigning a real door number to each would need separate confirmation. The six footprints are inside both 祈福新邨 and 海晴居.

## Observations

Baidu photographed the lane on 3 May 2017. Turn south in each panorama and compare the gaps between buildings.

| Camera, west to east | Details visible from the road |
|---|---|
| [West end](https://map.baidu.com/@12615687.94,2611022.02,19z#panoid=09004800011705031000487379B&panotype=street&heading=180&pitch=2) and [first gap](https://map.baidu.com/@12615697.36,2611020.97,19z#panoid=09004800011705031000517669B&panotype=street&heading=180&pitch=2) | A low garden wall under the tree canopy and separated blocks with tall, narrow window bays. |
| [Second garden](https://map.baidu.com/@12615707.57,2611020.56,19z#panoid=09004800011705031000548039B&panotype=street&heading=180&pitch=2) | Short dark steps with pale edges, two broad lamp piers, a covered walk and white rounded balcony edges on either side of the entrance recess. |
| [Third garden](https://map.baidu.com/@12615737.78,2611020.85,19z#panoid=09004800011705031001007629B&panotype=street&heading=180&pitch=2) | A cream fabric awning with a scalloped edge on the right as one approaches the door. Additional clothes rail on the balcony above. |
| [Central front](https://map.baidu.com/@12615776.71,2611019.87,19z#panoid=09004800011705031001074939B&panotype=street&heading=180&pitch=2) and [adjacent door](https://map.baidu.com/@12615798.04,2611020.02,19z#panoid=09004800011705031001113489B&panotype=street&heading=180&pitch=2) | Timber patio frame, short red tiled hood, dark ring in the bar across the passage, black iron garden fence, potted plants and washing. |
| [East garden](https://map.baidu.com/@12615827.17,2611019.41,19z#panoid=09004800011705031001172979B&panotype=street&heading=180&pitch=2) | Open entrance and fewer visible steps, pale frame over a patio, drying rails and laundry. |

The Esri [western](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427171) and [eastern](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427172) roof views and the [Wayback tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227769/427172) provide the plan and roof spacing. [The wider district survey](haiqing-evidence.md) covers other references including the channels and gardens.

## Interpretation and checks

The [street faces](../haiqing-south-front.js) and [six forecourts](../haiqing-south-entry.js) use the existing six-storey rings in both graphics modes. The paired railings, canted bays, low walls, capped piers and red hoods repeat across the row. Tree cover obscures parts of the western end. Glazing, rail curvature, materials, dimensions, exact shade locations and placement of potted plants and laundry are estimates. Parking visible in 2017 may have changed. This pass leaves all vehicle positions and the road unchanged.

The game terrain rises behind the gates, particularly at the west end. Each garden starts with three or four visible risers as in the street views. Where the simulated level difference demands more steps, the additional flight is an estimate inside the garden. The west gate is recessed farther to preserve a tree. The riding surface interpolates the treads and follows the paving triangles out to the footway. A generated pair of bins formerly obstructed the second walk in full graphics mode.

[The tests](../tests/haiqing-south-entry.test.mjs) check the two boundaries, the six exact shell matches, patio clearances, rider heights, gate walls, vegetation, parked cars and the bin location. The ride check covers both directions of 457–459 and the six approaches from 459 with a 65 cm rightward offset in both graphics modes.
