# 祈福湖 · Side steps at the boat jetty

[Walk northeast from the centre arch](../index.html#bike/561.9674/795.0988/0.785398). The [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427189) and [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) Esri tiles locate the square pavilion between the plaza and the diagonal deck. Its roof hides the paving. The two 14 cm drops and 29 cm treads on either side are estimates from the [existing pavilion model](../lake-landing.js). See the [boat landing notes](lake-recreation.md#the-boat-landing) for the jetty alignment and limits of the source views.

The walking surface used to stay level across both lower treads, leaving the walker up to 28 cm above the stone. Foot height now follows each tread. Where the plaza reaches the lower step directly, the height change spreads over 54 cm so a sprint step covers at most one riser. This short transition is an approximation. The central aisle stays level and both side flights retain the **Boat jetty** label. Only the ramps and pontoons north of the pavilion use **Boat slips**.

The [geometry tests](../tests/lake-landing.test.mjs) compare the walking surface with the drawn steps and sample diagonal approaches. The two source modules grew by 176 bytes combined with gzip level 9. No geometry, materials or textures changed.

Desktop Chromium and mobile WebKit each [walked down and up both sides](../tests/lake-pier-steps.cjs), covering 24.11 m. The largest measured height change per tick was 11.18 cm. The label remained consistent and neither run reported a WebGL error.

## The twelve arch borders

[Look up from the plaza](../index.html#survey/569.3/802.43/315/14/59/1.68). On 2 May 2017 the [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601007149B&from=PC) shows continuous pale borders against darker masonry above all three openings. The [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021600582389B&from=PC) also shows the cream underside and a smooth crown across the central arch. This agrees with the taller middle opening in the [west lawn photograph notes](lake-view.md#red-pavilion-at-the-boat-landing). The other three faces repeat that arrangement by inference. The 27 cm trim width at the crown, 58.6 cm depth and elliptical curves are estimates.

Each border now shares vertices along its curve while keeping the edges between the face and underside sharp. The capital covers each end. Removing 192 overlapping beams and 12 projecting crown blocks reduced the arch trim from 4,896 vertices and 2,448 triangles to 1,632 vertices and 1,536 triangles. The minified module grew by 172 bytes under gzip -9. The borders still use the ivory material and the existing night lighting.

Desktop Chromium and mobile WebKit completed the [65.80 m plaza approach](../tests/lake-plaza-walk.cjs) through the middle opening and the 24.11 m side-step walk. Maximum height changes were 2.60 cm and 11.18 cm respectively, with no WebGL errors.
