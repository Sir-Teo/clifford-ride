# Two walks from Upper Elementary · 小学高年级部

[Start on the circular lawn](https://teozeng.dev/clifford-ride/#campus/upper). Walk through the silver entrance, past the paired direction signs. At the blue and green [Reading Month displays](school-upper-foyer.md), choose a turn.

- **Left** takes you past the parent meeting notice to the [Upper Elementary library](school-stacks.md). Look down the aisle for the reading logs. Continue past the book reports to the [computer room](upper-workrooms.md) at the end of the hall.
- **Right** takes you to the lit medal cabinet and the [robotics room](upper-workrooms.md). Follow the windows past the 2026 display. Turn left and walk between the paintings to the [calligraphy studio](school-calligraphy.md). Face the gold lettering and turn left before the chest to reach the desks and tea table.
- **Straight ahead** leads to the [English classroom](https://teozeng.dev/clifford-ride/#school/classroom/1). Look back from the teaching station to see the opposite building across the lawn.

All four side rooms open onto the same tiled floor. You can keep walking through each doorway, turn around and walk back out to the lawn without opening the directory.

## What the cameras show

| Source | Detail used in the walk |
| --- | --- |
| [2018 CA film, 00:04–00:13](https://www.bilibili.com/video/BV1ft411Q7r5/?t=4) | The columns and trellis around the lawn informed the silhouettes behind the frosted windows. |
| [00:18–00:22](https://www.bilibili.com/video/BV1ft411Q7r5/?t=18) | The floor close-up gives the square tile joints and low skirting. The next shots show burgundy jambs, blue-green leaves, metal kick plates, inspection glass, a low socket and a small doorstop. |
| [01:23–01:26](https://www.bilibili.com/video/BV1ft411Q7r5/?t=83) | The dark passage has divided glazing and light above the tiled walk. The panel count and brightness in the game are estimates. |
| [祈福新邨, 00:22–00:24](https://www.bilibili.com/video/BV1n3XeBtEWA/?t=22) | The pan moves from a pink-bordered certificate to green ones. Gold discs sit low in larger round holders, with a ring of stars on the left medal at 00:23. Look across the lit shelf to see the folded ribbons in front of the pinned notices. The four open cases, spacing and placement beside robotics are inferred. The [school report](https://guangdong.eol.cn/gdjc/202603/t20260330_2725263.shtml) confirms the awards without identifying this hall. |
| [00:31–00:33](https://www.bilibili.com/video/BV1n3XeBtEWA/?t=31) | The two grey cases between the bicycle stands and the small yellow part informed the project platform inside robotics. |

## Displays from different school years

The west board follows the [2021 photograph of the blue number cards](https://www.125school.com/Uploads/Ueditor/image/20210408/1617848678843057.jpg), which reads **1,374,123**. The [accompanying article](https://www.125school.com/xuexiao259/huodong/4601.html) reports **1,374,113** minutes. The game follows the visible cards. The adjacent sheets are original interpretations of the [painting and writing display](https://www.125school.com/Uploads/Ueditor/image/20210408/1617848883621805.jpg). The east board follows the [2026 photo](https://media.nfnews.com/media-nfh/image/202604/11/7b2867486b8042e4b0031d5d87940a1e.jpeg) and [南方+ account](https://static.nfnews.com/content/202604/12/c12329001.html?enterColumnId=8991) showing **1,350,687**. Both groups held the cards outdoors. The two indoor displays bring those occasions together.

The [school events archive](https://www.cliffordelementarybilingual.com/events/) places the October 2024 parent orientation in UE105 Lecture Theater. The small notice near the library borrows the bilingual reading heading and row of coloured book spines from the [presentation screens](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ifb0f1c7effc2166d/version/1731974573/image.jpg). UE105 is a reference on that notice only.

An [April 2023 account of the school open day](https://h5.zexiao100.com/school/1118/news/14913/) describes paintings along corridors and stairs, including birds, flowers and Chinese brushwork. The frames, gold trim and ceiling track draw on the [2021 photograph of 孟丽红国学馆](https://www.sohu.com/a/493278122_120660084). The eight paintings, labels and all display layouts are original. The game contains no video frames or student photographs from these sources.

## Fit and performance

The [facilities guide](https://www.cliffordelementarybilingual.com/facilities/) identifies two elementary libraries, three computer labs across the school and a six-storey Upper Elementary building with English on floors three and four. The game brings an English classroom down to the entrance. The other room assignments, connecting halls and view through the glass are inferred. The east window steps back with the curved frontage in the building outline. These routes are for the game.

The [hall](../school-reading-hall.js) shares one texture between the projects, paintings and cabinet. A second narrow strip covers all ten windows. Together with the door signs and solid surfaces the hall uses six drawing batches and 4,568 triangles. The open case lids and folded ribbons add 82 triangles overall, reusing the original textures and batches. Across the lobby, halls and five rooms the total is 131,121 triangles in compact mode and 131,985 at full detail. These totals count every model once. They do not measure a rendered frame.

[Room visibility](../school-reading.js) accounts for diagonal views through the two side openings. The side rooms load on approach or when visible, and release as you leave. [Geometry and compass tests](../tests/school-reading.test.mjs) cover door openings, the turn past the last window and sight lines from both sides. The [browser walk](../tests/campus-walk.cjs) follows both wings all the way to the tea table, the shelves and the computer aisle before heading outdoors.

### Looking back through the doors

In [classroom view 2](../index.html#school/classroom/2), look along the left edge of a landscape screen. A narrow part of the entrance is visible beyond the teaching station. A portrait phone crops it out. The floor, jambs and silver entrance lintel now bound the outdoor rendering when the camera looks out. The teaching layer stays visible and the normal street view returns at the threshold.

[Browser comparison](../tests/classroom-visibility.cjs) renders the same instant with the entrance filter enabled, with the full estate and with only the classroom layer. It checks that the filtered image matches the full image and that removing the lawn would change the result. In desktop Chromium at 1080 × 640 the second lens dropped from 5,417,822 to 1,923,587 triangles and 1,294 to 389 calls. Looking straight out through both doors at z −200.04 dropped from 3,841,982 to 1,761,842 triangles on desktop and 611,499 to 301,907 on touch WebKit. These three views matched their reference pixels exactly. This measures geometry submitted in those views, not frame rate across the estate.
