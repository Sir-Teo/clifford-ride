# Clifford School by the pool

Look north across the swimming pool for the six-storey classroom wing. Its narrow silver louvres separate tall white window frames, and thin flat roofs shade the corner towers. Walk around to the west for the shallow gable marked **国际楼 · INTERNATIONAL**. South of the main lawn, a second courtyard in the Lower Elementary building has open galleries with turquoise rails.

## Matching the buildings

[Clifford International School](https://cliffordschool.org/about-us/our-campus/) describes a six-storey building completed in 2014 and a 50 m pool with spectator seating. The school's [entrance photograph](https://cliffordschool.org/wp-content/uploads/2023/05/campus-clifford-international-school-guangzhou-panyu-china-scaled.jpg) shows the paired central frame, metal screens, gridded windows, bilingual lettering and pots along the wall.

The [Bilingual Elementary facilities gallery](https://www.cliffordelementarybilingual.com/facilities/) helps place the white wing. In [one pool view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/id483b4e696d9815f/version/1789630139/image.jpg), the stepped seating is on the right and a high teal-and-white wall rises beyond the water. The [reverse view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ic3e5f3991e434a2e/version/1789630139/image.jpg) puts the seating on the left. These directions and the roof outlines in [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) support the choice of the courtyard block immediately north of the pool.

The building identification is provisional. The gallery spans different years and several blocks share these colours. The school's published area of more than 21,000 m² exceeds what six repetitions of this mapped floor plate would give. The entrance photograph does not establish which direction the doors face. The [model](../international-wing.js) puts them on the west apron, facing the walk between the sports hall and primary classrooms. Window counts, roof heights, steps and the north and east elevations are estimates.

## Through the International entrance

The [Showcase opening](https://cliffordschool.org/wp-content/uploads/2025/03/clifford-international-school-showcase-banner.mp4#t=3) adds a view of open doors and closely spaced potted crowns. Walk east from the [forecourt](https://teozeng.dev/clifford-ride/#campus/international). The steps, open pair of doors, trophy hall, seven classrooms and [staircase](../school-stairs.js) share the estate scene. The [classroom notes](school-film.md) list the timecodes for matching the signs, displays, curtains and furnishings.

The [plan](../international-plan.js) fits these rooms in the west side of the existing footprint. The films cut between rooms. The [2026 event schedule](https://www.sohu.com/a/998368717_121293471) gives room numbers and activities. The model places 104, 105, 106 and 108 along the entrance hall, with 201, 204 and 210 above. The order and orientation of the rooms, positions of the studios, and the single flight of 22 steps rising 3.6 m are estimates. The remaining upper levels appear in the exterior only.

Turn right just inside the entrance and walk past the instruments and trophy cases. The [minimap](../school-gallery-map.js) shows open doors in turquoise and points to the stairs in gold. Opposite 108, stay right to climb or left to continue along the ground floor. At the top turn back along the gallery, keeping the windows on your left. The first room has cameras, the next has bridges and the last has the food stands. Return along the same gallery and follow the 1F sign down.

The [walk controller](../school-international.js) loads the hall and classrooms near the entrance and releases the meshes and light volumes when leaving the area. It checks whether the camera can see outdoors through the entrance and, from a classroom, through the inner door as well. When the walls hide the estate, the renderer skips the outdoor meshes. In a classroom it also skips the other classrooms. In the hall it draws classrooms whose doors fall in the camera view. Upstairs exhibits load on approach to the stairs. Both levels can be visible through the stair opening. The renderer skips the hidden level once it falls out of view. Each upstairs classroom uses at most eight mesh batches and fewer than 25,000 triangles in both graphics modes. The walker, sky lighting, weather and scene persist throughout the walk.

## Lower Elementary courtyard

The gallery's [courtyard photograph](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i55096f7262177493/version/1789630139/image.jpg) shows paired white piers, open corridors, two turquoise balcony bands, pale paving and a curved classroom wall. The [courtyard model](../lower-court.js) follows the rounded edge visible from above. Three levels are visible in the photograph. The fourth level follows the mapped school block and sits back from the columns. The repeated bays on the unseen sides, coloured noticeboards and faded play markings are illustrative.

Run `node --test tests/international-wing.test.mjs tests/school-international.test.mjs tests/lower-court.test.mjs` to check the roof and yard clearances, glazing directions, entrance steps and column collisions.
