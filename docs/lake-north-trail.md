# 祈福湖 · From the three canopies to the northwest pool

Walk west from the [north entrance](../index.html#northbank) and pass the [three canopies](lake-north.md) on the left. Follow the ochre path past the [red tile shade](../index.html#survey/353.4/390.5/219/-5/61/1.67) to the [pool](../index.html#survey/292/392/243/-5/60/1.75). The paving used to end at (359.7, 395.05). The new stretch meets the pool ring at (278.86, 398.3), spanning 80.84 m east to west. It stays inside the park, clear of traffic on 环湖北路.

## Reading the views

Baidu photographed this stretch from 环湖北路 on 2 May 2017. The views below run east to west. Several show two lines of paving at different depths.

| Street view | Detail used |
| --- | --- |
| [At the sign](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607161939B&from=PC) and [looking west](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607161939B&from=PC) | A bicycle pictogram on the nearer line. The red gable is farther downhill towards the water. |
| [Eastern camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607147909B&from=PC), [the other end of the ridge](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607147909B&from=PC) and [western camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607127569B&from=PC) | A narrow terracotta saddle roof, pale ends and two visible posts. People pass between the posts and the low hedge on the lake side. |
| [Westward bend](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021607108719B&from=PC), [under the trees](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607088509B&from=PC) and [opening in the planting](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607069679B&from=PC) | Sections of warm paving behind the planting, partly hidden by cars and trunks. |
| [Pool approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607057369B&from=PC), [near the sign](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607032359B&from=PC) and [at the pool](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607012199B&from=PC) | The lower path curves through lawn and clipped shrubs. The pale blue basin appears beside a pedestrian. |

The two principal camera positions convert from Baidu coordinates to (356.43, 372.89) and (341.55, 373.01) in the local grid. Sight lines converge near (349, 396), with several metres of uncertainty. [Esri Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227770/427187) shows a pale strip close to the south edge of the tile, around z 400. [Neighbouring north-bank metadata](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.327039%2C22.961678&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) dates the image at the entrance to 6 April 2022. The roof is obscured by tree cover.

The [model](../lake-north-trail.js) places a 4.36 × 2.08 m open shade beside the lower path. Exact dimensions, the hidden stretches, the connection to the east side of the pool and the hedge breaks are estimates. The sign is shown on the higher bank. The continuation of the upper path is omitted pending a reliable alignment. The photos do not establish present access or cycling rules.

## Checks and cost

Choose **Walk** from the red tile shade view. From (353.4, 390.5), walk diagonally downhill across the grass to (348.96, 394.7). Pass between the two posts and turn left on the ochre path. The grass approach is an estimate through a gap in the modelled planting. The street views show vegetation in front of the shelter and leave the precise access from the road uncertain.

Run `SHADE=1 node tests/lawn-walk.cjs` with the local source server. The [walk from the camera](../tests/lawn-walk.cjs) to (365, 395.6) and back covers 53.81 m. The largest height change per tick was 9.91 cm on desktop Chromium and compact WebKit.

[The browser walk](../tests/estate-north-trail.cjs) follows the path in both directions with a detour between the posts, a lap of the pool and a turn at the lake rail. Full Chromium and compact touch WebKit both covered 418.69 m with a largest height change of 3.67 cm per tick and no WebGL errors. [Geometry checks](../tests/lake-north-trail.test.mjs) sample the centre and 83 cm to either side.

The eastern camera shows overlapping rows of red tile. The roof uses five courses on each slope, with a narrow dark lip under each row. The seam ribs show only their two sloping faces and eave ends. This brings the trail and shelter from 1,878 to 1,718 triangles with the same materials. The module is about 2.2 kB gzipped. The existing path clearance filter omits 14 generated trunks along this stretch.

## Bicycle board above the lower path

[Look south between the palms](../index.html#survey/365.9/379.6/180/-8/65/1.6). The [frontal panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607161939B&from=PC) shows a bicycle in the upper of two pale fields, a dark frame, a shallow point and two legs. In the [view from farther east](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121705021607180999B&from=PC), the sign stands in front of a low hedge with the red roof well beyond it. The [opposite angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021607147909B&from=PC) shows the silver canopies behind the sign.

The [middle camera](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800121705021607161939B&from=PC) sits about 9.5 m east of the red roof camera in the local grid. Its heading of 90.85° puts the bicycle close to due south. The east and west views give approximate bearings of 235° and 142°. The rays disagree by several metres in depth. The model places the sign near (365.86, 383.34), between the avenue and the lower paving, clear of the existing palm. The hedge length, dimensions and dark markings are estimates. No text, cycling permission or route beyond the visible patch can be established.

Removing hidden caps inside the two shade posts saves 80 triangles. The sign, face and hedge add 76. In the linked view, compact touch WebKit at 390 × 844 went from 573,911 triangles and 199 calls to 574,103 and 201. Desktop Chromium at 1060 × 642 went from 3,140,318 and 449 calls to 3,139,032 and 450. Other districts changed in parallel, so these are whole-view comparisons. Both browsers passed the 418.69 m through walk again, with a maximum step of 3.67 cm.

## Gable ends and ridge

[Look up from the grass](../index.html#survey/353.4/390.5/219/3/50/1.67). The [eastern view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607147909B&from=PC) and [adjoining panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607147909B&from=PC) show a red ridge projecting above the pale end and a narrow strip below the last tile course. The [western approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607127569B&from=PC) confirms the opposite pitch. The game estimates the curved cap at 12.2 cm radius. The underside is shaded in the photos. Its pale finish and 13 cm depth are inferred.

The new soffit meets both gables, closing the dark slit above the columns. A single rounded cap runs across the ridge. Replacing the six overlapping boxes reduced the shade from 462 to 444 source triangles. The minified module grew by 296 bytes under gzip -9. In the linked view desktop Chromium submitted 229 fewer triangles and compact WebKit 39 more, including concurrent scenery changes. Calls held at 381 and 168 respectively. Both completed the [418.69 m walk](../tests/estate-north-trail.cjs) with no WebGL errors and a maximum step of 3.67 cm.
