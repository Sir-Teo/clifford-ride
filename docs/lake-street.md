# The pale L beside 湖景一街

Look south from the street at the southern end of 康怡居, west of 祈福大道. A broad approach leads to five steps beneath a shallow canopy. The path on the left bends past the planted strips and continues behind the long wing.

## What the aerial shows

[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427179) shows a light parapet around a flat L-shaped roof. The short arm faces the road. The long arm extends south on the east side. There is a small raised rectangle close to the northwest corner and a pale grey surface in the southwest recess. The [next tile east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427180) and [southern return](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427180) show the curved path and four evenly spaced cross paths. A shorter connector sits immediately north of those four. The capture date is unknown.

The upper roof measures roughly 21 by 47 metres overall. Its north arm is about 13 metres deep. The model shifts the apparent roof about one metre east and two to three metres south to allow for the viewing angle. The lower grey surface looks like a joined roof. The ride represents the exterior as two adjoining outlines, with two levels under the upper roof and one under the lower one. The outlines describe a single site. No address or use has been verified.

## Where the model estimates

The aerial leaves the storey count, appearance of the walls, glazing and location of the entrance open to interpretation. The model uses light plaster, framed glazing, shallow sills, a silver seamed roof over the lower section and a small shelter over the north door. High windows on the uphill side follow the rise in the terrain. Plants and path edging are approximate.

The [model](../lake-street.js) keeps the street and ground elevations unchanged. The [tests](../tests/lake-street.test.mjs) compare the plan to the rendered outlines, check the two bends and each step, and verify clearance from the road and adjoining lawns. A new building survey overlapping the site disables this addition.


## Checking the eastern paths

In the two eastern tiles, the northernmost narrow strip is about 23 pixels from the next, compared with 35 to 41 pixels between the following strips. At roughly 0.275 metres per pixel, the model uses a 6.85 metre gap and then gaps of about 9 to 11 metres. The ends meet the straight part of the curve. The [crossing tests](../tests/lake-street.test.mjs) check a clear line across every strip, from the wing to the eastern boundary.

A continuous dark edge in the aerial separates the ends of the paths from the adjacent parcel. The game represents it as an iron fence with low masonry between square posts. The exact construction, planting, drainage slots and stair nosings are estimates. The [southern tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427179) confirms the bend at the foot of the long wing.
