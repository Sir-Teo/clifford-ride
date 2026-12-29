# 绿怡花园十八街

[Walk along 18th Street](https://teozeng.dev/clifford-ride/#ride18) or [start on the balcony](https://teozeng.dev/clifford-ride/#garden). Walk east for 52 metres and look to the right for the courtyard. Use **WASD** or the touch stick to move and drag to look around.

On the balcony, **Walk nearby** starts the same route in the current light. The view looks northeast across the gate towards the junction at the eastern end of 十八街. The model places 绿怡花园18街2号 on the **south side** of the street. Use the lighting control to see the gate lamps at night. **Aerial view** returns to the estate overview and ride planner.

## The 18th Street panorama

Open `#pan18` or choose **18th Street · Panorama** in the viewpoint menu. Press **Play** to follow the 8.73-second turn. Drag the time slider to compare a specific frame. Dragging the street pauses the turn so you can look around. Use **Ride 18th Street** to leave the panorama on the bike.

The [camera path](../garden-pan.js) follows the supplied phone video. The opening view lines up the arrow and speed limit above the [white saloon](../garden-saloon.js). At 3.75 seconds, the two inspection covers frame the gate approach. At 8.62 seconds the blue street plate and second pair of signs sit above the dark green SUV. The [projection tests](../tests/garden-lane.test.mjs) use the phone's 720 × 1280 frame. Wider screens show more to either side.

The camera follows the motion of 253 frames at 29 fps. Tracking corners from one frame to the next gave the turn rate, tilt and slight roll. The two poles, gate lamps, inspection covers and roof corners constrained the direction and the small changes in eye position. The model preserves the wrist correction just before the phone stops. The fitted vertical field of view is 69.92°. Translation and focal length are estimates because different combinations can put the same object in the same place on screen.

For 53 visible centres of signs, lamps and inspection covers, the mean screen distance between the model and the hand-marked positions fell from 35.6 pixels in `cf6142f` to 20.7 pixels and then 20.2 pixels in `55e1aa5` after refitting the second pole. These marks helped fit the camera. They measure the fit of these particular landmarks and cannot establish the accuracy of the entire street. The largest remaining discrepancy is about 78 pixels on the nearer gate lamp 25 frames into the recording. The gate uses the same width, posts and lighting fixtures from the street and both landings.

The [sun angle](../garden-daylight.js) places the opening saloon in shade and a strip of light behind the spare tyre. At 3.76 s both round covers lie in cool shade. By 6.38 s sunlight reaches the concrete behind the green SUV. The size and position of the taller tree on the school side are inferred from these two patches of light. The same crown casts a moving shadow in other lighting conditions. The photographer casts a shadow near the last footfall in the daylight panorama. The [road and vehicle notes](garden-traffic.md) describe the fictional registrations and the details obscured by the SUV. The recording, audio and original photographs stay outside the game.

## Six fixed views of No. 2

[Look west along 十八街](https://teozeng.dev/clifford-ride/#street18), then [turn to the verandas](https://teozeng.dev/clifford-ride/#canopies). Both views use the same eye position, about 1.72 m above the local terrain. On a phone the first view uses a 66.4° vertical field of view. The landscape crop is a little wider to include the roof and the near inspection cover.

The 8.7-second handheld pan gives a sequence of constraints.

* At the start, the white saloon sits beside the clipped corner. The paired arrow and 20 signs stand in the turf in front of the brown boards. A pile of cut limbs lies on the grass.
* At about 3.8 s the two circular covers line up along the south half of the concrete, with small square covers either side of the farther one. The gate lamps and speed hump constrain how far the road can be from the villa.
* Around 4.7 s the white SUV is beyond the hump in a west-facing row. The dark green 4×4 is closer to the camera, with the blue street name visible above its roof.
* The last two seconds reveal the scooter and two different upper terraces across the road. The [corner villas](../garden-junction-villas.js) use separate projecting frames, curtains, railings and glazed enclosures.

Fitting the lamps and the two lids brought the road about 3.3 m closer to the gate while retaining the villa roof locations and 12.23 m spacing. These angles, the width of the verge and the positions of the utility covers are estimates from perspective. The photographs and the video were taken at different times. The reconstruction gives priority to the moving view for the road and to the close-ups for the entrance. It uses fictional plates.

The street and courtyard photographs show both faces of the entrance. The [street view](https://teozeng.dev/clifford-ride/#no2) looks across the tiled apron towards the dark gate. The horizontal row of gold flowers sits below the paired handles. Look for the water pipe on the utility side and the blue number plate on the opposite pier. The unmarked concrete extends to a tiled apron with a dropped edge. The small speed hump just west of the gate uses the same tyre contact model as the larger avenue crossings.

The [paving at the bend](../garden-concrete.js) follows the supplied film. The opening frame shows a short joint beside the saloon. At 3.75–5.32 seconds a broken transverse seam passes between the two [inspection covers](../garden-corner.js), and a paler repair meets the far edge of the rougher panel. The grille slots point towards the gate. A second seam and fine broom marks are visible behind the green SUV at 8.61 seconds. The concrete continues onto a small apron under the scooter. Its extent, the cover patterns and the number of diagonal [rubber bands](../speed-humps.js) are estimates. The lettering on the castings is unreadable. Both graphics modes use the same cut lines and contact shading beneath parked vehicles.

Turn around [inside the courtyard](https://teozeng.dev/clifford-ride/#portico) to see the recessed entrance, the basketball hoop to the left, two levels of black X rails and the weathered cornice over the turquoise window. The character on the door and the left-hand Spring Festival couplet follow the photograph. The obscured right-hand text, lintel greeting and interior furnishings are illustrative. See [No. 2 and the nearby villas](garden-pan-architecture.md) for the window, roof and planting details visible from each side.

The [view through the handrail](https://teozeng.dev/clifford-ride/#terrace) uses the line between the crest and the red no-entry sign to estimate the camera position on the western landing. In the supplied landing photograph each of the three crossed panels has its own pair of uprights. Slim vertical rods descend from the short bars inside the X shapes. The [ironwork](../garden-no2.js) has a narrow lip along the handrail, collars at the square posts and a stepped centre at each crossing. Dark marks collect under the [mosaic caps](../garden-no2-finish.js). The angle, finish and portions below the photograph are estimates. The [projection check](../tests/garden-lane.test.mjs) compares the six uprights, both caps, handrail ends, crest and sign with the 1280 × 720 image. Compare the same scene [over the railing](https://teozeng.dev/clifford-ride/#garden). The newer photographs show the dark infill below the rosettes, a small latch, a round glossy crown on the left and lighter, open foliage on the right. They also show two scooters and a [white car followed by a grey car](luyi-verge.md) farther along the fence. The older view informed the near parking angle. Vehicles changed between photographs. The ride shows the white Mercedes at the gate and the black Infiniti farther along the fence.

Switch views with the menu under the house name. Drag to turn your head and zoom with the wheel or a pinch. The camera stays put when zooming. Use **Ride 18th Street** to place the bike at the start of the street. Distances between the house, gate and lane, concealed sides of the villa and the position of the landing are estimates. The source photographs and actual registration marks are omitted.

## Reading the corner plan

The [interactive corner plan](https://teozeng.dev/clifford-ride/layout.html#corner) has north at the top. The red dot marks the gate and the dark green line follows the fence beside 学院路. Select **Gate** to see the outward direction, **Parking** to compare the long axes of the vehicles with that direction, or **Plan** to hide the guides.

Tap any point to see its distance and bearing from the gate. For keyboard measurements, focus the diagram and use the arrow keys to move the target one metre at a time. Hold Shift for five-metre steps. Bearings run clockwise from north. These measurements describe the reconstruction and are unsuitable for navigation or identifying a property.

The villa faces north in the model. Its gate turns **8° east of north** towards the junction with the service lane along 学院路. The balcony looks farther east. The queue on 十八街 and the vehicles by the outer fence have different bearings.

| Vehicle | Position in the plan | Acute angle to the gate direction |
|---|---|---|
| White Mercedes-Benz GLC 350 | North curb, west of the hump | 81.3° |
| Dark green 享界 G9 | North curb, east of the hump | 80.4° |
| Yellow people carrier | Across the service lane near the fence, south of the junction | 25.0° |
| Black Infiniti QX80 | Farther north along the same fence | 6.0° |
| White car | Past the Infiniti | 7.5° |
| Grey car | At the far end of the group | 9.8° |

The angles describe each vehicle relative to the gate, independent of camera perspective. The [white GLC 350](../glc.js) uses the sloping Coupé roofline, dark roof panel and wraparound rear lamps. It has [separate tyres and rims](../glc-wheels.js). The [green SUV](../garden-4x4.js) follows the dimensions of the [享界 G9](https://hima.auto/xiangjie/g9/configuration/) and [wheel specifications](https://www.autohome.com.cn/config/spec/78750.html). The [black QX80](../qx80.js) has a taller cabin, roof rails and a mesh grille. All three models use their own axle dimensions to settle the wheels on the sloping paving. The vehicles were selected for the reconstruction. Their positions, paint and trim are estimates.

[Look west from 学院路 on Baidu Maps](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=275&pitch=0&l=19&tn=B_NORMAL_MAP). The view looks through the fence along the cross street. The paired straight-ahead signs, 20 sign, pale masonry piers, dark railings and projecting upper rooms are visible here. Each sign faces the side from which it was observed. The street map shows six footprints across the northern rows and a separate lane inside the fence. The panorama coverage line follows 学院路 and does not pass the individual villa doors. Use the street view for the boundary, the aerials for the roof groups and the balcony view for the foreground. None establishes an exact lot boundary.

[Ride past the gate from 学院路](https://teozeng.dev/clifford-ride/#xueyuan) to see the fence from the other side. The model keeps the vehicles on the residential side separate from the [public road parking](school-garage.md#south-through-the-booth). At the villa, the lower iron hoops clear the raised paving and a short sloping sill joins it to the courtyard tiles. The sill profile and finish are estimates.

## Streets and buildings

The original [layout script](../tools/layout.py) fills strips between roads spaced more than 27 and less than 58 metres apart. Both gaps between 十七街, 十八街 and 十九街 were about 60 metres. A first pass filled the empty area with 24 villas. A [wider comparison](neighbourhood-review.md) showed further gaps and a change in roof width towards the south.

For future checks, start with [中山珠海Andy仔房產’s 绿怡花园 aerial](https://www.bilibili.com/video/BV1nP4y1F7Xw/). The [Bilibili reference index](bilibili-references.md) identifies the previews showing the broad southern roofs, narrower L-shaped roofs and the running track. Those landmarks establish the row pattern. Trees obscure much of the parking and ground-level boundary, so the balcony reference is especially useful at the corner.

[The local layout](../garden-lane.js) replaces 49 generic terrace outlines and their yard treatments at runtime. Eighteen rows of six narrow villas and seven rows of four wider villas make 136 modelled footprints. A roof may cover more than one household.

[Road preparation](../world.js) adjusts both ends of each cross street and the matching service-lane nodes together. Relative to the export, 十七街 moves 4.8 m north, 十八街 moves 5.2 m north and 十九街 moves 6.3 m north. The eastern end of 十八街 also moves about 0.6 m east. The riding surface, road graph and planner use the same revised points.

The game hides the old parking pads and parked cars along the villa strip. At the featured junction, the four paved areas have matching kerb openings. Seven westbound vehicles line the north curb. The saloon on the other side sits clear of the entrance. The route planner uses the generated building footprints, including the villas.

## Height of the road and the playing field

[Look south along 学院路](https://teozeng.dev/clifford-ride/#schoolside). The school field is on the left and 绿怡花园 is on the right. The field sits on a garage. The coarse elevation grid originally averaged that raised deck into the street. From the fixed balcony camera, the deck edge appeared about 60 pixels too high compared with the supplied 1280 × 960 photograph.

The [local grade](../xueyuan-grade.js) fits the road independently of the deck. It leaves the house, gate and camera datum untouched. The [projection check](../tests/xueyuan-grade.test.mjs) uses the line through the tops of the fence panels and the near edge of the white fascia. The road at the garage is about 2.1 m lower than the raw grid. The [garage section](school-garage.md) sets the deck and the ramp clearance relative to that road. These are photographic estimates. The ride, terrain triangles and parked vehicles all use the same adjusted grid.

## The other houses on 十八街

[Look down at the roofs](https://teozeng.dev/clifford-ride/#luyiroofs) to compare the two rows. Six houses face south and six face north. The long wing projects on the west of the building on **both** sides of the road. The [roof study](garden-roofs.md) compares historical overhead imagery with the supplied photos and the aerial footage. It also identifies patched roofs and rooftop equipment in the seven broad rows south of 九街.

Street photos elsewhere in the garden show arched porticos, black diamond railings, masonry piers and carports. The eleven neighbours of No. 2 use those details in different combinations. Renovations and individual addresses remain uncertain.

* [Villa plans](../garden-villa.js) set the side of each projecting room, window divisions, roof slopes and eave heights. The street map, collision walls and planner follow the L-shaped outlines.
* [Upper floors](../garden-verandas.js) mix open balconies and glazed rooms with transoms, ironwork, flower boxes, AC units and awnings.
* [Porches](../garden-porch.js) include four solid canopies, four glazed canopies and three open pergolas. The [garden boundaries](../garden-frontages.js) follow the grade, with stepped entrance piers, paired gates and planted returns. Each path runs from its gate to the corresponding door.

## Where the house types change

[Terrace details and reference photographs](garden-terraces.md) show the iron railings, sheltered balconies and service doors used in the other detached rows.

[Ride east on 九街](https://teozeng.dev/clifford-ride/#ride9). Detached homes are on your left. On the right, each wide roof covers two street entrances and two more facing 八街.

* **96 more detached villas.** Compare [00:30](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=30) and the reverse angle at [01:35](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=95). Outside the two rows on 十八街 the model puts the long wing on the west, even when the entrance faces the opposite street. The [hip roof](../garden-row-roof.js) follows both arms, with an open valley at the inside corner. The top floor steps back about six metres from the garden. Some lower verandas have been enclosed and some roof terraces have light canopies.
* **28 broad buildings.** The [00:15 preview](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=15) and [opposite view at 02:00](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=120) show low hipped roofs, long window bands and garden fronts on both sides. An [Anjuke listing](https://gz.zu.anjuke.com/fangyuan/4841845069045766) distinguishes 田字型 and detached villas. The [southern model](../garden-block.js) interprets the wider roofs as four quarters, with one shared hip, occasional rooflights and separate entrances. The precise boundaries, number of households and modifications to each building remain uncertain.
* **208 garden approaches.** The [frontages](../garden-row-frontage.js) combine gate piers, two iron leaves, paving and steps rising from the local ground. Kerb heights drop at the same openings. The [row plans](../garden-rows.js) use representative variations in glazing, tiles, planting and gates. Only the featured address on 十八街 has a dedicated balcony reference.

The mapped cross streets skip 四街 and 十四街. The change from six to four buildings across happens south of 九街. The seven broad rows sit midway between the adjacent streets to leave a garden on both sides. These proportions follow aerial comparisons and street spacing. They are estimates.

## Balcony framing

The [balcony view](https://teozeng.dev/clifford-ride/#garden) uses a 63.21° vertical field of view. At the supplied photograph’s 1280 × 960 framing the lower corners of the gate project within nine pixels of the reference. The inferred horizon is close to one quarter of the way down the image. These measurements constrain the camera angle. The distances to the street and school, the planting and the vehicle positions remain estimates. Landscape screens retain the measured pitch and vertical field of view.

## Additional photographs of No. 2

The later user photographs 7, 8 and 9 show the balcony towards 学院路, the gate from the street and the entrance from the courtyard. They informed the geometry and lighting directly. The original files stay outside the game.

* In portrait, `#garden` tilts up and widens continuously to 78.71° at 9∶16. The nearest tower roof and the gold gate crest both fit in the frame. Low, warm light on the west wall is an artistic estimate for the daylight preset. The camera stays on the same balcony during rotation.
* The oblique 16∶9 street view at `#no2` uses both globe lights, the high corner of the villa and the small return pier to the left of the wooden screen. The 54.95° vertical field of view also keeps the traffic discs outside the crop. Four diamond panels fit between the small pier and the service cabinet. The three pale planters beside the next gate are estimates. Low hedges surround the service cabinet, with dark grout near the bases of the piers.
* The 9∶16 `#portico` view uses the hoop, the lettering above the door and the upper coping as anchors. Rain streaks deepen along the exposed crown, the shaded doors have darker finishes and a branching evergreen reaches over the west side of the step. The clear sky in this still has a lighter exposure than in the moving view. The soffit shades the counter and the doors, and the paving grows warmer and darker toward the step. These changes use the colour of the shaded plaster, door panels and paving in the second set of photos. The small objects beside the entrance and the material colours are interpretations.

The second portrait of the entrance provides a check across the full height of the house. At 720 × 1280, compare the front corner of the coping at (481, 78), the hoop at (167, 637), the base of the door seam at (432, 990) and the outer feet of the piers near (280, 1041) and (635, 1032). The last 3.55 m of the tiled court ease up to one level below the landing. The model estimates a 95 mm riser and places the meeting stile 117 mm to the right of the doorway centre. Those are inferred dimensions. The tiled court, footwear, door leaves and step are the same meshes from the gate, balcony and entrance.

Photograph 9 shows a dark seam between the two doors, shoes beside a burgundy mat, shade beneath the lintel and a pale worn edge on the step. The [landing](../garden-landing.js) uses an offset meeting stile and varying surface colour under the objects. The [balcony finish](../garden-no2-finish.js) groups dark marks along exposed joints and softens the reflection on the right slider. The difference in reflectivity and the causes of the marks are estimates. The existing inscriptions and their uncertainties above still apply.

The [gate](../garden-gate.js) uses the lighter mosaic on the piers in photograph 8, with uneven shading under the caps and at pavement level. The dark screens leave the band below the crest open. Compare the paving, the grey cabinet and the two globes at 3.75 seconds in the supplied 34395.mov. The wear and metal colours are interpretations. These material changes retain the original camera path and villa dimensions.

The [projection checks](../tests/garden-lane.test.mjs) include the globe centres, crest, lettering, hoop, tiled return, upper window and coping. In the 720 × 1280 courtyard view the visible corners of the upper coping and window fall within 12 and 21 pixels of the marked points, respectively. The photographs cannot fix the exact lens, positions of parked cars or the distance between towers. The housing block with drying laundry in photograph 3 has no confirmed street address and was left out of the camera fit.

## Visible details

* The [detached villas on 十八街](../garden-villa.js) have three levels, projecting glazed bays, two hipped tile roofs, shaded windows and balconies. The featured villa has an extra balcony overlooking the junction.
* Mixed sizes of [rose and buff paving](../garden-paving.js) run from the portico to the kerb. The rectangle sizes are estimated in 167 mm increments. A tall evergreen with coppery new leaves fills the left bed. The paving leads to a [two-leaf gate](../garden-gate.js) with a raised crown, curled ironwork, brass flowers and handles. Tiled piers support two globe lights. A hand basin faces the paving. [The beds](../garden-plants.js) include low borders, shrubs, palms and terracotta planters.
* Looking over the right gatepost, clusters of small leaves overlap above the terracotta pots. Farther back, five mature trees on the 学院路 pavement overlap the lower, spreading crowns inside the fence. The tree trunks keep their mapped positions. The crown heights and the mix of foliage are estimates from the balcony photograph. The two rows break beside the garage opening.
* [Across 学院路](school-garage.md), an elevated running track and striped football pitch overlook the garage.

The [towers across 学院路](wonderland-balconies.md) now have paired loggias, stair windows and service screens. The closed gate and solid backing follow the later pair of views. The colour of the glazing and the shape and species of the trees are estimates. The [neighboring entrances](garden-terraces.md) use local exterior photographs as a guide.

## The parked SUVs

[The white Coupé](https://www.vegasautogallery.com/imagetag/1040/7/l/Used-2018-Mercedes-Benz-GLC-GLC-300-Coupe-1631036742.jpg) illustrates the C253 tailgate seam and plate recess. It is a different engine variant. The model number follows the requested GLC 350. [Infiniti’s rear view](https://wieck-infiniti-production.s3.amazonaws.com/photos/4b94153ad7f1462bf41f6506c80da3bec026d3ef/preview-928x522.jpg) shows the lettering on the chrome crossbar and the QX80 badge below the right lamp. The game uses small raised strokes for these details and leaves both registration numbers blank.

The [vehicle glass](../garden-cars.js) combines the live sky with three 512 × 256 panoramas captured at the SUV parking positions. They share a 512 × 768 texture. The image moves across the curved glass with the camera. The stationary street image cannot reflect passing traffic or show exact parallax between the four corners of a vehicle. The shader softens small reflections with distance, and the local contribution dims with the sky light.

To update the panoramas after changing the gate, the lane or the parking poses, run a local web server in the repository. With Playwright and Chromium installed, run `node tools/garden-reflections.cjs http://127.0.0.1:8000/` against that server. Set `CHROMIUM_PATH` for a system browser. The script writes the car captures to [one 512 × 768 texture](../tex/garden-street.webp) and a view across the courtyard to a [separate 1536 × 768 window texture](../tex/garden-window.webp). Append `--window` to refresh the courtyard reflection alone. The latest captures include the higher tree by the school gate, pale tiled piers and the gold handles on the gate of No. 2. The tool hides traffic and pedestrians, then checks each view for a transparent sky and solid surfaces before saving it. The live sky supplies the colour above the roofs at every hour.

The [street plates](../tex/garden-plates.png) and [New Year papers](../tex/garden-papers.png) keep the lettering legible on devices without Chinese fonts. Both reuse the original game's glyphs. The finished 1024 × 1024 sign sheet includes the blue enamel, arrow and speed limit. Uploading it directly saves a 4 MiB drawing canvas on every startup. The 688 × 504 paper strip starts at row 520 on the ceramic sheet so the simulated weathering still lands over the inscriptions. Each image has its own local-font fallback.

To recreate both images from the drawing code with Noto Sans CJK SC and Noto Serif CJK SC installed, use the same local server and run `node tools/garden-lettering.cjs http://127.0.0.1:8000/`. Local typefaces and rasterisation can shift individual strokes. The checked-in images use lossless PNG compression. The offline build embeds both files.

## Verification

Run `node --test tests/garden-*.test.mjs tests/school-garage.test.mjs` for footprint, road connectivity, sightline, parking, sign and garage checks. With Playwright and a local server, `node tests/garden-ride.cjs` checks manual street starts and touch controls. Run `node tests/buildings.cjs` to check the 3D batches and `node tests/manual.cjs` against the source server to check outlines and parked cars.

### Private frame and photograph comparison

To capture the live player, set `RIDE_URL` to the running game or the offline HTML file URL and `CHROMIUM_PATH` to a local Chromium executable. With Playwright installed, run `node tools/pan-footage.cjs /tmp/ride-pan`. The tool starts playback, records 253 numbered 720 × 1280 frames and visits the nine distinct photo angles at their original sizes. Encode just the game with `ffmpeg -framerate 29 -i /tmp/ride-pan/%03d.png -pix_fmt yuv420p -crf 15 -an /tmp/ride-pan.mp4`.

To review the original recording beside the game, install FFmpeg with libx264 and use a Chromium browser with H.264 playback. From the project directory, first build the game and capture the frames. Set `MOVIE`, `COURTYARD` and `TERRACE` to the paths of the original clip, the portrait photo of the door and the landscape photo of the railing, respectively.

```sh
mkdir -p dist
python3 -B tools/standalone.py dist/clifford-offline.html
RIDE_URL="file://$PWD/dist/clifford-offline.html" node tools/pan-footage.cjs /tmp/ride-pan
python3 -B tools/pan-review.py /tmp/ride-pan "$MOVIE" "$COURTYARD" "$TERRACE"
node tests/pan-review.cjs
```

Open `dist/18th-street/index.html` locally. The first tab pairs the 253 frames by index. Use the landmarks to jump to a moment, then step one frame at a time. The **Courtyard** and **Terrace** tabs place each photograph over a render at the same resolution. Drag the divider or switch to either image. Each tab links to its playable view.

For all ten comparisons, add `--places "$PHOTO_FOLDER"` to the Python review command. See [the photo index](photo-views.md) for the expected files.

Keep this directory private. It contains copies of the selected photographs and a silent comparison showing the recording. Git ignores the directory. The offline game and `18th-street.mp4` only contain game assets.

### Other checks

After changing the corner geometry, run `node tools/garden-plan.mjs` to rebuild the diagram in [layout.html](../layout.html#corner). This command updates the embedded SVG. The neighbourhood comparison images have [separate rendering instructions](neighbourhood-review.md).

## How the trees change on the ride

From the [school junction](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=275&pitch=0&l=19&tn=B_NORMAL_MAP), the street trees fork below a mass of overlapping leaves. The balcony photograph shows the open trunks between the hedges and the lower branches. The [municipal street tree guide](https://lyylj.gz.gov.cn/attachment/7/7361/7361382/3034203.pdf#page=19) gives examples of spreading trees in Guangzhou. The species and pruning of individual trees here remain unknown.

Each [broadleaf model](../street-trees.js) carries a continuous tapered trunk through the largest branch. Other branches leave it at different heights. Variations of the two common forms follow the planting position. Close up, groups of folded leaves grow from the tips of twigs. The intermediate model keeps the same shoot centres. At long distances a pair of upright profiles and a top view represent each family. Individual branches can still change at this transition.

The [aerial flight](bilibili-references.md) and [overhead imagery](qianse.md) show heavier shade on the western strip and clearer patches on the southern cross streets. The six values per row in [the planting plan](../garden-lane.js) estimate crown cover above each frontage. The trees at the twelve 十八街 homes use their own positions. The city map and the photographs do not identify each individual trunk.

Along the service lane south of 十八街 the [two overhead surveys](luyi-verge.md) show dark clusters near the gaps between pairs of houses. [The planting](../luyi-laneway.js) puts 19 trees and 28 shrubs near those gaps and end gardens. The long walls between clusters stay visible. The [clearance checks](../tests/luyi-laneway.test.mjs) use the generated branch positions. Neither the planting nor the use of the lane for parking at any particular time can be counted precisely from those images.

Run `node --test tests/{luyi-laneway,street-trees,distance-canopy,school-canopy,qianse,garden-lane}.test.mjs` to check branch connections, the planting around the two streets, the plaza and the balcony sightlines.
