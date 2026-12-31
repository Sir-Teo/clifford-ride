# D区 entrances and garden walls

The [D区 street photographs](dqu-evidence.md) show the same entrance pattern from several angles. [Fang’s lane view](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/717b1847-40c3-4510-b94f-d05186dca42c/1400x1050.jpg?t=1) shows paired blue plaques, black lanterns and hedges against pale garden walls with grey-green screens. The [Leyoujia close-up](https://fang-community.leyoujia.com//pic/hsl/2018-11/14/78f90679-a56c-4844-9178-374876afbe9f.jpg) shows small tiles on the square piers, horizontal trim and a recessed dark door.

The plates in those two photos read 3 and 1, and 15 and 13. The [map data](../data/world.json) gives no house numbers for these outlines. The model uses **D区** and **祈福新邨** on the blue plates until individual addresses can be verified. Dimensions, the door grille and handles, panel divisions, weathering and night lighting are estimates. All textures are drawn procedurally. The photographs serve as references only.

## Placement

[The site planner](../dqu-site.js) groups 51 inferred pairs among 300 mapped outlines, producing 249 roof sections. The [southern overlay](dqu-south.md) adds 16 estimated sections. Six longer sections [near the nursery](dqu-nursery.md) have two entrances each, bringing the total to 271. Each [entrance](../dqu-doors.js) has a double door behind a projecting lintel, two tiled piers and a pair of tapered lanterns. The steps meet the planned threshold, and paving samples the terrain at each corner. The opening between the piers remains clear. The doors are exterior scenery.

At 257 entrances the planner finds room for a garden. The piers sit 54 cm behind the available garden boundary to leave room for the lanterns and hedge. Side walls return towards the building. The garden panels follow the grade in short sections. The [20 sections by 福临路](dqu-courts.md) and [25 by the park](dqu-park.md) have iron railings above the low walls. The remaining 14 entrances retain a shallower porch and omit the garden walls because of obstructions. The piers and garden walls add 1,570 collision segments in total.

## Rendering and verification

A single shared entrance material uses a 1024 × 1024 colour atlas and 512 × 512 relief and emission maps. The compact renderer shares the same layout at one quarter of each dimension for [20 sections by 福临路](dqu-courts.md), [25 by the park](dqu-park.md), [eight across 福宁路](dqu-funing.md) and [22 near the nursery](dqu-nursery.md). The existing night control illuminates the lantern panes, transom, nearby tile and paving. The effect adds no point lights. Geometry joins the existing spatial batches.

Run `node --test tests/dqu-doors.test.mjs` from the repository root. The tests check all 271 assemblies against one another and check box corners against the road margins. They test the remaining scenery with oriented 2.4 × 5.2 m parked-car bounds, 1.2 m square shrub bounds and 0.78 m square trunk and post bounds. These checks cover the solid boxes. Tree crowns, decorative surfaces and contacts within a single assembly are outside the overlap test. Separate checks cover collision openings, mesh indices, texture coordinates, triangle budget and material sharing.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## Walking up to the sill

[Start across from building record 1428](../index.html#bike/1102.2/-5.18/3.14) and walk south. The [desktop and mobile check](../tests/dqu-entry-walk.cjs) samples the path before the gate, the tiled pad inside, both projecting courses and the return to road 258. The avatar used to follow the terrain underneath the paving. It now rises 5.5 cm above that terrain on the approach, then follows each horizontal tread to the sill. The asphalt remains 13 cm above the terrain. The door remains closed.

The [geometry check](../tests/dqu-walks.test.mjs) covers all 271 planned pads, the 238 strips built between doors and streets, and three positions across every step. The game indexes only the entrances drawn for the current profile. If parked cars prevent the approach from being built, the shorter existing pad still supports the walker. Dimensions follow the model's estimates above.

## Lantern fittings on the tiled piers

[Approach the pair at 1428](../index.html#survey/1102.2/-5.18/180/0/68/1.64). In the Fang photograph above, the lamp over plate 1 has a dark fitting below the tapered glass and a narrow attachment to the wall. The Leyoujia view shows the space between lamp and plate. The 6.8 cm folded point, bracket measurements and repetition at the other entrances are estimates. The hood now meets at all four corners. Each lantern replaces a twelve-triangle block with four faces, saving 4,336 triangles across 271 entrances in full detail and 1,360 across 85 entrances in compact mode. The latter includes four additional roof sections on Nineteenth Street.

The tile relief now uploads as R8. Including mipmaps, this saves 1,048,575 bytes at 512 square and 65,535 bytes at 128 square before driver padding. Reading the uploaded base level in Chromium and touch WebKit gave the same red values as the canvas at every pixel. The colour and night maps keep their existing channels.
