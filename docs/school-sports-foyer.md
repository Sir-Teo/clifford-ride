# Recreation Center foyer · 体艺综合楼

[Start below the lettering](https://teozeng.dev/clifford-ride/#campus/sports). Take the nine steps or the ramp on the left. Walk through the open pair of doors, across the burgundy mat and toward the Cougars banner. The kit rail stands between the fitness room and the timber court on the left. Opposite it, a blue and yellow volleyball rests on the row of lime seats. Take the far right turn through the green door into the [dance studio](school-dance.md). Turn back at the barre to see the mirror and the timber court doors across the hall. From the foyer you can see across the landing to 学院路.

For the full walk, start [opposite the parked cars](https://teozeng.dev/clifford-ride/#xueyuan/recreation). Follow the west footway south to the [crossing](https://teozeng.dev/clifford-ride/#xueyuan/gatecrossing) and enter through [Gate 5](gate-five.md). Turn north along the inside of the railings. The passage in the [parking row](recreation-parking.md) leads to the outer pavement. The fence continues across it.

## What the references show

* At [08:48–08:50 in the 2019 graduation film](https://www.bilibili.com/video/BV1w4411K7jb/?t=528), a row of light and yellow shirts hangs in the right recess of the green court. The [basketball photo on the school's athletics page](https://cliffordschool.org/wp-content/uploads/2023/02/girls-basketball-clifford-international-school-panyu-guangzhou-china-scaled-600x400.jpg) gives a closer view of bright practice bibs, a hoop, teal doors and lime seats along the sideline.
* [Clifford International School Athletics](https://cliffordschool.org/student-life/athletics/) identifies the Cougars. The school's [volleyball photograph](https://cliffordschool.org/wp-content/uploads/2023/04/clifford-international-school-guangzhou-middle-school-girls-volleyball-600x450.jpg) shows royal blue shirts with dark sides, white numbers and a blue and yellow ball. These team colours and the yellow PE shirts in the film inspired the two uniforms.
* The [Recreation Center entrance](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i7434e4ec6b7af7a6/version/1789630139/image.jpg) has white metal frames and a high transom. The [09:21–09:26 entrance shot](https://www.bilibili.com/video/BV1w4411K7jb/?t=561) shows similar frames, repeated horizontal bars and several glazed leaves. The middle doors swing out and a dark red mat lies on the inner side. The shot does not establish which building it shows. The model borrows the door opening and mat from this view.
* The [March 2025 school open day report](https://www.sohu.com/a/866681099_121293471) places the Chinese and English plays on the ground floor of 体艺楼. It gives no floor for dance. The [graduation sequence at 08:08–08:11](https://www.bilibili.com/video/BV1w4411K7jb/?t=488) places the green door to the right of the mirror, with the windows opposite the bench. In the model the door stays open for walking.

The [foyer](../school-sports-foyer.js) brings sideline equipment into the connecting passage so it can be seen on the way to any of the five rooms. Its arrangement, the three-seat support, the banner, shirt numbers and the interior glazing pattern are estimates or original designs. The photographs establish no exact foyer plan. The [gym references](school-arena.md) explain the distinction between the green and timber courts.

## From the forecourt into the studio

The [stairs and switchback](../school-apron.js) finish at the same level as the [hall](../school-recreation.js). The inside face of the glazed doors is 3.45 m farther from the first pair of room doors than in the earlier separate lobby. This extra run keeps the 11.6 m width of the dance studio behind the mapped facade. The length, orientation and ground-floor position are estimates. The other four destinations still load at their own doors. Their room links return to the corresponding side of this same foyer.

## Cost and walking checks

The banner and two shirts use the bottom 128 rows of the sports noticeboard sheet. The foyer has 4,986 triangles, six mesh batches and two canvas textures in both quality modes. The studio adds 12,894 triangles and seven batches when the camera reaches the landing. Moving away from the steps releases the mirror target and studio textures. When looking out, only trees and building sections in line with the opening need drawing. The street shadow pass keeps its own view.

Run `node --test tests/school-sports-foyer.test.mjs tests/school-entries.test.mjs tests/static-range.test.mjs` to check the clear central path, all five approaches and returns, and texture disposal.
