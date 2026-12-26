# Upper courtyard east of 倚湖湾

The [upper courtyard model](../east-court.js) adds one unnamed footprint at the east end of 倚湖街. It is separate from the dark L-shaped roof and the kindergarten marker farther west. The overlay preserves the source buildings, road and POIs. It switches off if a source building appears in the parcel or the surrounding road, wooded area or estate boundary changes.

## Reading the imagery

Esri World Imagery shows the pale roof across the [northwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227774/427193), [northeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227774/427194), [southwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427193) and [southeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427194) tiles. Coordinates below use metres east and south in the game. The roof edges give approximate wall positions. The capture date is unknown.

* The long roof runs from x 780 to 854 with a slight change of angle along the north edge. Its western return steps south to z 703. The model leaves the southeast corner open and follows the visible projections along the inner face.
* Blue and grey strips along the north, a smaller rectangle inside the western return and a pale southern extension are interpreted as lightweight covers. The square at the northwest roof corner has distinct parallel bands, modelled as a raised grid. The east end of the playing area shows two small groups of square frames.
* The striped green rectangle at x 814–839, z 692–706 is modelled as a small pitch. Its markings, goals, nets and surrounding seats are estimates. The blue areas are too ambiguous to establish a swimming pool.

## What is inferred

The [kindergarten’s Chinese contact page](https://www.cliffordipkindergarten.com/chinese-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87/%E8%81%94%E7%B3%BB%E6%88%91%E4%BB%AC/) gives 倚湖街48号. The [facilities gallery](https://www.cliffordipkindergarten.com/english/our-school/facilities/) shows pale framed windows, contrasting yellow trim, open steel trusses and green play surfaces in this neighbourhood. These informed the material choices. Neither source verifies the occupant of the pale complex, its exact height or its entrance. The model uses four provisional levels and omits signs and logos.

The original terrain rises roughly 14 m across the structure. [lakeTerraces](../lakeside-site.js) levels the upper site at 59.4 m, with a separate grade below at the lakeside campus. The courtyard and pitch sit 0.12 m above that surface. The approach follows the transition back to the road. The terrace elevation is a reconstruction choice.

Run `node --test tests/east-court.test.mjs` to check the source guards, full perimeter against estate and road boundaries, elevations, entrance clearance, court and indexed meshes.
