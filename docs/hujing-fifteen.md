# 湖景居 · 湖景十五街 at 湖景路

[Look into Fifteenth from 湖景路](../index.html#survey/115.67/444.45/285/-5/61/2.42) or [approach the plate from the south](../index.html?quality=compact#survey/114.8/449/320/-4/59/2.35). Follow the west pavement past the bicycle and turn west at the two blue bins. The black and yellow strip crosses the narrow side street. The broader table on 湖景路 is a separate feature.

## Matching the north corner

* On 3 May 2017 the [Baidu camera looking west](https://map.baidu.com/@12616658.03,2610875.49,19z#panoid=09004800011705030935443049B&panotype=street&heading=280&pitch=-6) saw a dark canopy above the sloping white return. The [near corner](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030935443049B&from=PC) shows a bicycle against the wall, a red hydrant at the hedge break and the two bins. The villa path [715](lakeview-crosswalks.md) lies opposite.
* The [next camera south](https://map.baidu.com/@12616658.04,2610862.08,19z#panoid=09004800011705030935417359B&panotype=street&heading=325&pitch=-5) shows the [turquoise 15 plate](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800011705030935417359B&from=PC) facing across the lane behind a red disc. The [lower view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705030935417359B&from=PC) shows the alternating black and yellow blocks. The similar [corner two lanes south](https://map.baidu.com/@12616658.06,2610803.1,19z#panoid=09004800011705030935327229B&panotype=street&heading=270&pitch=-5) has a different tree position.
* The [Bilibili flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=34) from 24 May 2022 shows the tree-lined divide between the villa plots and the apartment rows at 00:34–00:39. Those frames establish the broader alignment. The street details are too small to corroborate.

The BD-09 Mercator camera positions project to roughly (114.1, 443.6) and (114.1, 456.0) in the estate grid. The existing map junction at (116.3, 445.4) and the terrace return at (108.7, 440) determine the fit. The fitted sign replaces the generic eastern blade on the opposite side of the lane. Small lettering follows the [26 plate](hujing-shop.md). The red disc depicts the 2017 scene. Road direction remains as mapped. Canopy depth, rubber strip position, tree height, exact object spacing and movable items are estimates. The verge keeps the bins short of the footway so the walk stays open.

## Checks

[Geometry tests](../tests/hujing-fifteen.test.mjs) cover the replacement sign, tree and walking gaps, the 3 cm strip and the compact wall. The corner adds 1,860 raw triangles on desktop and 1,870 on mobile before allowing for the removed generic blade. The ten extra mobile triangles cover the standard glass return with the sloping white wall. The new module compresses to about 1.6 kB.

Both Chromium and touch WebKit walked from (111.45, 427.5) on the west footway to (111.45, 445.4), turned onto Fifteenth, passed the strip and returned from (92, 445.42). The 74.7 m round trip in each profile recorded no measurable drift or graphics error. The maximum step was 10.94 cm at the kerb.

## Looking down at the corner

[Face northwest from 湖景路](../index.html#survey/113.72/444.1/310/-18/58/2.1). The 3 May 2017 [near frame](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030935443049B&from=PC) shows a rectangular slotted drain in front of the bins. The [southern angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705030935417359B&from=PC) separates the pale mark on the deeper blue bin from the larger dark panel on the lighter one. Both bodies narrow at the base. The game keeps the bins on the verge, turns the labels toward the approaching cameras and leaves their wording unresolved. The taper, label sizes and inlet placement relative to the game kerb are estimates.

The lid covers the four tapered faces, and the two thin labels replace boxes. Including the inlet in the existing kerb material, the change saves 26 triangles on each profile. The [current test](../tests/hujing-fifteen.test.mjs) counts 1,570 on desktop and 1,580 on mobile including the shared bicycle model. The corner module grew by 389 bytes gzipped. All 53 湖景居 and eastern verge tests passed. The 74.70 m walk above took 291 steps in each profile, with a maximum rise or fall of 10.94 cm and no WebGL errors.

## Hedge at the return

[Face the north pier from the lane](../index.html#survey/112.7/448/323/12/66/2.13). In the [south camera's lower tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705030935417359B&from=PC), the clipped hedge steps up to a square end immediately west of the white wall. The [tile above](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800011705030935417359B&from=PC) shows the dark canopy on slender uprights. In the [view from the east](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030935443049B&from=PC), pale ribs are visible underneath. These are adjacent views of the same May 2017 corner. The model estimates hedge heights at 0.61 and 1.45 m. The rib spacing and finish are inferred.

The hedge follows the garden wall without changing the collision line. The canopy uses a double-sided metal sheet and flat ribs, keeping solid sections at the rims. The [walk to the raised strip and back](../tests/hujing-fifteen-walk.cjs) took 296 steps over 74.70 m in both Chromium and mobile WebKit. Maximum height change was 10.94 cm with zero WebGL errors.

With the surrounding streets held constant the corner saves 16 triangles in each view. Draw calls stayed at 1,245 on Chromium and 1,261 on mobile WebKit.

## Bicycle below the white tiles

[Look towards the bicycle](../index.html#survey/110.9/438.51/270/-18/49/.97). The [front half](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030935443049B&from=PC) and [adjoining tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030935443049B&from=PC) show a low dark frame, curved guards and a carrier above the rear wheel. The [south view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705030935417359B&from=PC) places the handlebars beside the blue bins. The bicycle was present on 3 May 2017. Its finish, saddle, 68 mm guard width and 13 mm gap above each tyre are estimates.

The [shared step-through](../cuiyi-south-details.js) keeps both tyre contacts on the sloping verge. Six thin faces per guard follow the wheel and lean with the frame. The [corner test](../tests/hujing-fifteen.test.mjs) counts 1,434 triangles on desktop and 1,444 on mobile, saving 120 per profile. The source module grew by 261 gzip bytes. Looking west from the bicycle's street side, draw calls remained at 710 in Chromium and 155 in compact WebKit. Both completed the [74.70 m return walk](../tests/hujing-fifteen-walk.cjs) in 296 steps with a maximum height change of 10.94 cm and no WebGL errors.
