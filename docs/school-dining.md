# Student cafeteria

The [bilingual elementary school's facilities page](https://www.cliffordelementarybilingual.com/facilities/) mentions several cafeterias and identifies this [empty dining room](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i0fa644f2625093c9/version/1789630139/image.jpg) as the Student Cafeteria. The game models this photograph. It cannot establish which floor or building housed this room, when the photograph was taken or whether other dining rooms share the layout.

The first viewpoint looks past the stainless serving counter toward the corner windows. The photograph shows a sloping end panel carrying a printed grid, a projecting worktop on thin legs, open horizontal rails and shallow dishes above. Long pale tabletops carry regularly spaced tapered metal holders. Some seats curve up at both ends and others have round tops. Dark steel legs and lateral rails support them. The bright side wall shows paired opening sashes, an orange object on a sill, two cream floor units with horizontal grilles and smaller screened boxes suspended high on the wall.

[The reconstruction](../school-cafeteria.js) uses an estimated 11.8 × 10.44 m footprint, four table rows and a tiled floor. Table lengths, seat count, service trays and covers, fixture spacing and unseen walls are estimates. The pale inserts and orange tray interpret indistinct shapes. The grid on the cabinet is a drawing with no menu or personal information. The image is a reference only.

The six viewpoints include the serving counter and a close look at a table. The scene uses shared material batches and procedural textures. Daylight and contact shadows are painted into the floor and table surfaces.

## Sports day dining hall

[Look along the window tables](https://teozeng.dev/clifford-ride/#school/dining/1) and compare [03:42 in the sports day film](https://www.bilibili.com/video/BV1CJ41127ms/?t=222). The upload dates to November 2019 and identifies the 2018 cohort. The title notes that the colour has been reworked. The filming date is uncertain.

The camera looks along a pale tabletop past tapered steel cups. Awning windows fill the right wall. White columns, pairs of ceiling lights and two blue fixtures help place the far end. The [view across the tables](https://teozeng.dev/clifford-ride/#school/dining/2) uses [04:03](https://www.bilibili.com/video/BV1CJ41127ms/?t=243) for the upper windows, service cabinets and framed vertical notices. The chairs have curved backs and slender legs. The gallery photograph above shows fixed seats. The school describes several cafeterias, and the two sources could show different sections or furnishings from different dates.

In the [tray close-up](https://teozeng.dev/clifford-ride/#school/dining/3), look left of the milk carton for the headphones and blue flask. At [03:44–03:46](https://www.bilibili.com/video/BV1CJ41127ms/?t=224) the focus shifts from the meal to a dark earcup and then to the red and white cartons. The shape of the headband, flask lid and exact positions on the table are estimates. The headphones are easiest to see in landscape.

The [drinking station](https://teozeng.dev/clifford-ride/#school/dining/4) follows [04:42–04:43](https://www.bilibili.com/video/BV1CJ41127ms/?t=282). Beside the blue pipe, taps and red indicator, a small table has black diagonal braces, an open brown carton and a single chair. The model interprets the pale folds over the rim as paper. The same pan shows the seams between tables, paper protruding from steel cups and a dark looped bag, placed here on a chair in view 2. The meal, unbranded cartons, poster illustrations and Chinese messages are original interpretations.

### Through the second-floor doors

The dining hall opens onto the upper corridor from the [Secondary studies lobby](https://teozeng.dev/clifford-ride/#campus/high). Look through the double doors to see [the centre aisle](https://teozeng.dev/clifford-ride/#school/dining/6) between the white columns. Turn at the gap between the long tables to reach the drinking station. The return arrow follows the clear aisles around the chair backs.

* [03:41–03:42](https://www.bilibili.com/video/BV1CJ41127ms/?t=221) shows dark projections over the tall windows and small bands across the upright pipe on the nearest pier.
* At [03:46](https://www.bilibili.com/video/BV1CJ41127ms/?t=226), the carton comes into focus. The side shows rows of print above a barcode. Three pale marks sit on its red shoulder. The markings in the game are illustrative.
* At [04:03](https://www.bilibili.com/video/BV1CJ41127ms/?t=243), pairs of vertical green lines of characters fill the narrow framed notice on a white column. The wording is indistinct. The game uses original reminders about food, water and cleaning up.
* [04:42–04:44](https://www.bilibili.com/video/BV1CJ41127ms/?t=282) shows the pale lower section of wall behind the counter. The same two dark frames visible at 04:03 appear below the high windows. Their purpose, height and spacing are uncertain.

The [model](../school-dining.js) fits eight long dining tables with 144 seats and a separate service table and chair into an estimated 15.5 × 18.5 m room. The 1.76 m opening, the floor and its connection to Secondary are estimates. The film does not establish which building housed the room.

The [tests](../tests/school-dining.test.mjs) check the opening from floor trim to lintel, table details, drinking station and return bearings from all six viewpoints in both graphics modes. The column notices and carton share one texture. Omitting covered faces on the chair legs and stacked dishes keeps the room below 32,000 triangles in eight batches.
