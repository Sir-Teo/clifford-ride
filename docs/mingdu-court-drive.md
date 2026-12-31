# 祈福名都 · From the rear bays to 晋福路

From [the northern parking row](../index.html#survey/-639/-325/320/4/75/2.1), follow the broad driveway southeast between the towers. At the yellow and black speed hump, continue south and turn west behind the gatehouse. Take the opening beside the fountain under the higher lintel. The test drive turns west onto 晋福路.

## What the imagery shows

The [Guangdong postal register, entry 265](https://gd.spb.gov.cn/gdsyzglj/c106014/c106019/202502/e55679edfd514972b87d537a9c36931e.shtml) identifies 祈福名都 at 晋福路30号. The [parking photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_03/28/59d81b2f-33b2-49ad-9062-14619ae80440/1400x1050.jpg?t=1) shows nose-in parking, planted edges, a broad concrete drive and a striped hump near 7栋. The [26 March 2019 entrance photo](https://imgwcs2.soufunimg.com/viewimage/house/2019_03/28/ba9fa2fe-0c6d-47fc-a45e-e2226a692b22/1400x1050.jpg?t=1) shows the lowered western barrier, raised eastern barrier, fountain and signboard. The model retains those barriers. Present-day exit rules are unverified.

| Feature | Esri World Imagery | Wayback release 29260 |
| --- | --- | --- |
| Diagonal parking below the fenced sports courts | [Row and turning space](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227760/427173) | [Earlier parking pattern](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227760/427173) |
| Southeast driveway between residential buildings | [Tree-covered bend](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427174) | [Paved junction](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227761/427174) |

The game uses local metres east and south of 22.9652° N, 113.3230° E. The parking row and tower outlines anchor the alignment. The release number identifies the imagery edition. Tile capture dates, hidden bends beneath tree cover and individual bay occupancy remain uncertain. The [street references](mingdu-evidence.md) help locate the gate. They do not establish a vehicle exit through the northern courts to road 782.

## How to check it

The [drivable surface](../mingdu-court.js) follows existing 5.32–5.98 m wide lanes and the gate apron. It leaves the smaller paths, moon terrace, stairs and intervening ground toward road 782 outside the driving network. It adds no drawn surfaces, model files or textures.

Run `node --test tests/mingdu*.test.mjs` to check the [strip and exclusion boundaries](../tests/mingdu-court-drive.test.mjs). Run `node tests/mingdu-court-drive.cjs` against the source server for the [27 departures](../tests/mingdu-court-drive.cjs). A steering calculation supplies the controls through the shared bends. The browser replays the entire manoeuvre from each parked position with collisions enabled and through traffic paused. Both profiles stopped on road 20 with the player able to exit, 163.97–210.96 m from the starting bays in straight-line distance.


## Western parking row

The [west aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427172) and [adjacent view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427173) show nose-in parking along the diagonal beside the star and moon court. The outline used by the broader map survey cuts across this driveway. The 15 western cars join the same internal drive as the 12 eastern cars and use the same gate onto 晋福路. The steering test straightens the rack while stopped before following the long diagonal. Exact steering inputs are specific to the game's model.

The March 2019 parking photograph above shows pale concrete and a curved black and yellow rubber strip. The two strips in the game use a 5 cm rise with short ramps and a flat crown, with wheel support following that profile. Their dimensions and positions are estimates. The two surfaces and end faces use 200 triangles in place of 384 for the former boxes. The broad lanes use the existing road material and the garden walks keep their tiled paving.

## Finding a tower from the street map

Search for **祈福名都7栋**, **名都7栋** or **Mingdu 7**. The [rear lane](../index.html#explore/-671.03/-296.77/4) follows the parking row about 36 metres from the centre of the building. The old nearest street was 133 metres away on the opposite side of the court boundary.

The [street map export](../tools/pages/map.mjs) takes four broad lanes directly from the [courtyard model](../mingdu-court.js). The link through the east side of the gate follows the [driving check](../tests/mingdu-court-drive.cjs) beside the fountain. Its centreline and width are estimates. These links support free walking on the map and leave the vehicle and fixed-stop route graphs unchanged.

The [address check](../tests/neighbourhood-map.test.mjs) pairs each of 95 existing numbered roofs with its neighbourhood in the estate survey. English results use the local map name followed by the tower number. A tower search selects the original roof and a nearby street or courtyard path. The start indicates where to begin walking and does not identify a specific lobby. The [browser check](../tests/qingyi-addresses.cjs) tests movement from those starts with moving traffic removed.
