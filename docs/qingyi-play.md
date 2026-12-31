# 青怡居 · playground behind the avenue fence

[See the slide](../index.html#survey/-177.36/-285.3/292/-6/51/2.23) · [Approach the steps](../index.html#survey/-185.4/-280.65/9/-7/62/2.35) · [From 祈福大道](../index.html#survey/-158.49/-286.22/282/-5/35/2.35)

The play tower is between 六街2栋 and 七街1栋, inside the railing visible from the [palm row](qifu-palm-row.md). Its footprint sits over seven metres inside the 青怡居 district. The whole site including the fence and trees fits more than 352 m inside the 祈福新邨 boundary.

## Reading the views

Five cameras travelling south on 3 May 2017 show the same small yellow roof.

* [By the open apron](https://mapsv0.bdimg.com/?qt=pdata&pos=3_2&z=5&sid=09004800011705030947064949B&from=PC), it peeks through trees behind the white pillars. [Just north of the yellow crossing](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030947046659B&from=PC), the stairs appear to the left of the posts, with a green panel behind the dark ironwork. The [lower view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030947046659B&from=PC) shows the curve in the wall behind the covered car.
* The [view from the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030947027329B&from=PC) and the [next view north](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030947003189B&from=PC) show the red supports, the yellow crown and the blue slide descending towards 七街. [From the entrance to 十二街](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030946590599B&from=PC) the roof remains visible between the end of the apartment block and the planted edge.
* In the [aerial view](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427180), canopy obscures most of the ground. The white boundary curves from the [entrance](qingyi-sixth.md) towards the avenue.

## Estimates and checks

Intersecting the five sight lines after aligning the carriageway puts the roof near X −184.5 m. Varying the common heading correction from −12° to −9° moves the estimated centre from Z −287.2 to −289.0 m. The [model](../qingyi-play.js) uses Z −288.16. The trees and grille obscure the lower parts. The rail spacing, six treads, curved slide profile, canopy height, mat outline and colours are approximations. No public road or break in the wall has been added.

The [tests](../tests/qingyi-play.test.mjs) check the sloping pad and landing, the continuous fall of the chute, clearance to the existing trees and buildings, the connection to both ends of the railing and all three forecourt spaces. The ride checks run in both directions around the equipment and beside the fence.

## The garden side

The [garden photo](https://pic1.ajkimg.com/m/c4734d64769747bca6d68def6274c431/1200x900.jpg) in the [青怡居 gallery](https://mfang.58.com/gz/xinfang/xq100452926/huxingtu/) appears to show the same blue chute, red legs and stairs facing the other way against the white pillars. The [west view](../index.html#survey/-191/-286/72/0/51/1.76) takes its yellow panel and handrail from this angle. The green infill toward the avenue follows Baidu. The address and date of the gallery photo are uncertain. The [service court](qingyi-seven-end.md) rises behind the slide.

## From the patio to the chute

[Look across the side of the slide](../index.html#survey/-189.9/-286.5/74/-4/60/1.65). The left edge of the garden photograph shows the blue lip curling down into a short, nearly horizontal runout. In the [lower view at the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030947027329B&from=PC) and [one camera north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030947003189B&from=PC), the slide falls to the right when seen from the opposite side of the fence. These angles support the direction of the slide. They leave its thickness, underside, foot supports and exact shade of blue uncertain.

The chute now uses a continuous blue shell. Its nine sections share edges, closing the visible slits between the earlier straight lengths. The lip tapers towards the end and both short feet reach the sloping mat. The shell takes 248 triangles in place of 288. Crossed faces on the 193 thin fence uprights save another 1,544 triangles while retaining the same solid wall. In the side view above, mobile WebKit submitted 1,448,585 triangles across 607 draws, down from 1,450,793 across the same 607 draws.

The [garden walk](../tests/qingyi-play-walk.cjs) starts from the lawn survey, passes the tree, circles the slide and stairs on the pale mat, and retraces the route. Desktop Chromium and touch WebKit both covered 75.72 m with a maximum step of 6.01 cm.

## Rail and post cost

The 40 round posts, collars, stair uprights and feet now use six sides for the slender rods and eight for the wider pieces. All retain their positions, radii and closed ends. The largest distance from a flat face to the model’s ideal circle is under 5.2 mm. This describes mesh precision only. The real dimensions remain estimates from the views above.

In the [side view](../index.html#survey/-189.9/-286.5/74/-4/60/1.65) the change removed 464 triangles from each frame, with draws unchanged at 1,358 in full Chromium and 597 in compact WebKit. Both browsers repeated the 75.72 m garden walk with no WebGL errors.

## Daytime play

[Look west across the mat](../index.html#survey/-173.65/-288.85/276/-5/59/1.82). The [lower frame at the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030947027329B&from=PC) and the [view behind the covered car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030947046659B&from=PC) show the ironwork and portions of the equipment. Neither establishes a route or an attendance count. The adult and child are fictional. They appear in dry daylight and leave the stair approach and slide exit open.

The child's 4.2 m straights run along the east side. The [clearance check](../tests/qingyi-play.test.mjs) samples the turns and straights every 15 ms, including both 39 cm sidesteps. Each sampled foot position has a 24 cm margin on the mat and stays over 80 cm from the adult. The [browser test](../tests/estate-life.cjs) locates the two figures in the rendered crowd, checks movement over 0.6 seconds and verifies that both disappear at night and in rain. Their main camera rows account for 14,948 triangles in full Chromium and 2,298 in compact WebKit. They share the existing crowd meshes.

## Under the yellow canopy

[Look up from the garden side](../index.html#survey/-187.12/-288.16/90/12/44/1.26). The street views establish the yellow roof but leave its underside hidden. The model assumes a solid underside. An unintended 8 cm opening at the centre exposed the brighter interior of the cap. Twelve pairs of triangles now meet at the centre, covering the entire 24-sided outline with 24 triangles instead of 48. The roof silhouette, post positions and walking clearances are unchanged.

## Yellow roof above the play tower

[Look up at the slide from the avenue side](../index.html#survey/-179/-286/292/1/41/1.71). The 3 May 2017 views [near the crossing](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030947046659B&from=PC), [at the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030947027329B&from=PC) and [one camera north](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030947003189B&from=PC) show a yellow crown curving down to a darker rim. Branches obscure the peak. The [garden photograph](https://pic1.ajkimg.com/m/c4734d64769747bca6d68def6274c431/1200x900.jpg) helps locate the stair side but leaves the roof hidden. The smooth shoulder and rounded peak at 3.263 m above the pad are estimates. None of these views clearly resolves a separate knob.

The shell now closes at a single point and shares vertices around seven rings. Removing the overlapping sphere and cylinder brings the crown from 708 to 336 triangles, and saves 16 bytes under gzip -9 for the module. At the avenue-side position above, compact WebKit submitted 363,147 triangles instead of 363,519 across the same 150 draws. Desktop Chromium held at 510 draws during concurrent garden edits. Both completed the [75.72 m walk](../tests/qingyi-play-walk.cjs) with a maximum step below 6.01 cm and no WebGL errors.
