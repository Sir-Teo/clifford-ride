# 祈福湖 · Side steps at the boat jetty

[Walk northeast from the centre arch](../index.html#bike/561.9674/795.0988/0.785398). The [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427189) and [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) Esri tiles locate the square pavilion between the plaza and the diagonal deck. Its roof hides the paving. The two 14 cm drops and 29 cm treads on either side are estimates from the [existing pavilion model](../lake-landing.js). See the [boat landing notes](lake-recreation.md#the-boat-landing) for the jetty alignment and limits of the source views.

The walking surface used to stay level across both lower treads, leaving the walker up to 28 cm above the stone. Foot height now follows each tread. Where the plaza reaches the lower step directly, the height change spreads over 54 cm so a sprint step covers at most one riser. This short transition is an approximation. The central aisle stays level and both side flights retain the **Boat jetty** label. Only the ramps and pontoons north of the pavilion use **Boat slips**.

The [geometry tests](../tests/lake-landing.test.mjs) compare the walking surface with the drawn steps and sample diagonal approaches. The two source modules grew by 176 bytes combined with gzip level 9. No geometry, materials or textures changed.

Desktop Chromium and mobile WebKit each [walked down and up both sides](../tests/lake-pier-steps.cjs), covering 24.11 m. The largest measured height change per tick was 11.18 cm. The label remained consistent and neither run reported a WebGL error.
