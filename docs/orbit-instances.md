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

## Bounds for stretched trees

The renderer used to multiply a model's entire bounding radius by the largest scale on any axis. This kept tall, narrow crowns in the draw list after they had passed out of view. The instance selector now transforms the centre and three half axes of the wind-padded box directly from the stored matrix. Absolute pairwise dot products bound the cross terms in the squared length of every corner vector. The [corner checks](../tests/instance-view.test.mjs) include off-centre models, rotation, nonuniform scaling, shear and separate shadow visibility.

In a local Node comparison with 9,000 mixed transforms, the median time to refresh their bounds fell from 0.117 ms to 0.068 ms. This measures one part of a distance update. The module grew by 267 gzip bytes.

The [nine street views](../tests/render-submissions.cjs) used the same survey locations in Chromium before and after this change. With the map overview excluded, the desktop total fell from 79,654,961 to 79,645,796 submitted triangles at 8,687 calls. The compact total fell from 23,862,622 to 23,862,350 at 4,492 calls. These counts include shadows. The benchmark suppresses GPU draws and does not measure frame rate.

The [pixel comparison](../tests/orbit-instances.cjs) also ran at [the C区 row](../index.html#survey/493.2/87/155/-17/76/3.4). With fresh and cached shadows, drawing only the selected instances matched drawing all nearby instances in every channel in desktop Chromium and touch WebKit, both here and at the lake.
