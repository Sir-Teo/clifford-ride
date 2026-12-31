# International Building entrance · 国际楼

[Start outside the International Building](https://teozeng.dev/clifford-ride/#campus/international), walk through the open central doors and turn left towards 104. Look for the dark clock case high on the left. The mobile board below it lists the four ground-floor classrooms. The welcome poster and the guidance tables are on your right.

## The guidance booth · 升学指导咨询台

The [March 2026 Showcase programme](https://www.sohu.com/a/998368717_121293471) lists the guidance booth separately from admissions. The [booth photograph](https://q9.itc.cn/images01/20260319/5a3d7352a39243a6a24748c57dd9469d.jpeg) carries the **公众号 · 祈福新邨** watermark. The article credits **祈福新闻中心**. This is a public republication. The original WeChat post could not be independently checked.

The photograph shows stacks of literature below a large placement chart. Its navy column headings group 2003–2016 together and show subsequent years separately. The blue bottom band has a yellow rule. The game uses the visible chart format with abstract marks in place of institution names, crests and placement data. The booklet covers reuse the gallery's drawings.

## Returning to school

The school’s [30 August 2022 bilingual report](https://cliffordschool.jimdoweb.com/2022-08-30-welcome-back-clifford-students/) includes three more details.

- [Covered passage](https://image.jimcdn.com/app/cms/image/transf/dimension=2048x2048:format=jpg/path/s66f33e8f656e93c9/image/i7119f92190d1604a/version/1661824379/image.jpg) shows a dark-rimmed clock projecting from the wall. The reverse dial, size and time shown are estimates.
- [Welcome display](https://image.jimcdn.com/app/cms/image/transf/dimension=2048x2048:format=jpg/path/s66f33e8f656e93c9/image/i64d9132744a52765/version/1661824379/image.jpg) shows a wire grid, dark sheet, multicoloured block letters, bunting, a globe and stacked books. The model uses original lettering and illustrations.
- [Class lists](https://image.jimcdn.com/app/cms/image/transf/dimension=2048x2048:format=jpg/path/s66f33e8f656e93c9/image/i02819d604cbda467/version/1661824379/image.jpg) shows blue sheets and coloured round magnets. The game uses Open Day room numbers and grades to keep student names out of the scene.

The [hall model](../school-welcome.js) combines different events. The photographs do not establish the exact floor, distances or positions of these fittings. Both existing library scenes depict the bilingual programme. The [International elementary library](https://cliffordschool.jimdoweb.com/2022/09/09/looking-back-at-week-2-%E6%9C%AC%E5%91%A8%E5%9B%9E%E9%A1%BE/) has a distinct layout.

## Magnets on the mobile board

Stand between the board and the welcome display and face the entrance wall. In the [2022 class-list photograph](https://image.jimcdn.com/app/cms/image/transf/dimension=2048x2048:format=jpg/path/s66f33e8f656e93c9/image/i02819d604cbda467/version/1661824379/image.jpg), blue, red, yellow and green magnets sit high on the first four sheets. The first two also have green and orange magnets near the bottom. The game wraps that sequence onto two rows, with room numbers 104, 105, 106 and 108 from the [Open Day programme](school-open-day.md). Sheet proportions, offsets and the position of the board are estimates.

In the [graduation film at 03:34.28, 03:34.90 and 03:35.44](https://www.bilibili.com/video/BV1w4411K7jb/?t=214), the large fixed display stays centred behind the doors. That sequence establishes the entrance axis only. The [division and event guide](wechat-sources.md#division-and-event-searches) distinguishes the school gallery from the 祈福新邨 Showcase report.

The new spacing saves 40 triangles and 52 vertices. Both settings use 26,380 triangles in seven meshes for the ground-floor hall. The minified gzip module grew by 18 bytes. The [hall checks](../tests/school-welcome.test.mjs) cover the magnets, room plates and passage beside the board.

## Looking back through the doors

[Enter the atrium](../index.html#school/well) and look south across the red mat. The central pair opens onto 小广场. The fixed panes beside them have solid backing in the model. Outdoors, the recessed Secondary entrance stands 43 m from these doors. An oblique view can reach the far sill of the teaching block in compact mode.

The [International gallery](../school-international.js) now passes the doorway bounds to the existing street renderer. This affects ground-floor views from 2.5 to 8 m inside, within 8 m of the entrance axis. The camera keeps its normal view near the threshold. The renderer uses a 162 m exterior range only when the projected opening fits within the opposite six-storey facade, with room for both ends of the teaching block. The range and margins are rendering choices based on the game geometry. Shadow casters remain available.

[The browser check](../tests/international-visibility.cjs) compares the same scene with and without doorway filtering. At 4 m inside on the centre line, daytime Chromium went from 3,297,864 triangles in 658 draw calls to 1,527,438 in 433. Portrait WebKit went from 763,438 in 298 to 223,468 in 178. These are frame counts for that view. Nine comparisons in each browser included daylight, night, the threshold and the offset sightline through the opposite entrance. All colour values matched.
