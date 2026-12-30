# Low survey views over 祈福湖

[Look from the road across the reflecting pool](../index.html#survey/590.28/823.28/315/-3/67/1.7). At that height the orbit view used to submit every nearby tree and palm in its distance band, including those directly behind the camera. The same happened for other local instance groups such as shrubs and lamps.

[The camera update](../app.js) now applies the existing [instance selector](../instance-view.js) to low surveys. It checks the main camera and the sun separately, keeping the rows needed for off-screen shadows. The eye can move enough to change tree detail even when the orbit centre stays put, so each band change invalidates the previous selection. The higher aerial mode, distant canopy tiles, level-of-detail distances and the number of planted trees stay unchanged. Low surveys do not use the street wall occlusion test.

## Comparing the same frame

The [browser check](../tests/orbit-instances.cjs) pauses the simulation and draws twice from the same camera with identical geometry, materials, sun position and crowd poses. The first draw restores the complete nearby bands. The second uses the camera and shadow selection. It compares the full RGBA buffer after each pair, first with freshly rendered shadows and then with the shadow map reused.

| Profile | Main camera before | Main camera after | Shadow before | Shadow after |
| --- | ---: | ---: | ---: | ---: |
| Desktop Chromium 1060 × 642 | 2,188,877 | 1,245,879 | 1,588,413 | 846,358 |
| Touch WebKit 390 × 844 | 503,366 | 355,814 | 267,440 | 260,659 |

The counts are submitted triangles on instanced meshes. Other geometry and post-processing are excluded. The two renders matched pixel for pixel in both profiles with fresh and cached shadows. The cached frame submitted no shadow triangles. A second desktop run submitted 3,752 more triangles in each of the four columns. Savings were unchanged at 942,998 main-camera triangles and 742,055 shadow triangles. These measurements are specific to this camera and give no frame-rate estimate.

With the source server running locally, run `node tests/orbit-instances.cjs` with `RIDE_URL` and `CHROMIUM_PATH` set. Repeat with `WEBKIT=1`.
