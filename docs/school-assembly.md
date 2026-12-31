# Alumni assembly details · 校友会成立大会

[View 7](https://teozeng.dev/clifford-ride/#school/stage/7) follows the audience angle in the supplied fourth photograph. The red marquee runs past both edges of the 4∶3 frame. Warm glints show through the burgundy and green curtain folds. The projection includes the school crest and ribbon, books with curved spines, birds, a leafy canopy and small red and purple hand shapes behind the table. The lettering, colours and artwork are drawn locally.

The table has eleven settings with folded cards, slim microphones and red-capped water bottles. Each card reads 校友代表 and Alumni. On the apron, 23 pots sit between the two monitors. The photo gives the overall spacing and relative heights. The exact counts, reverse faces of the cards, microphone design and leaf shapes are estimates. The game includes no attendee names, portraits or photograph files.

[View 8](https://teozeng.dev/clifford-ride/#school/stage/8) looks across the blue audience chairs. Their colour, rounded backs and open handholds follow the [side view](https://www.125school.com/Uploads/Ueditor/image/20200805/1596610416583096.png) from a [Grade 7 reception report credited to 祈福英语实验学校](https://www.125school.com/xuexiao259/huodong/2147.html). This was a separate event. The 84-chair arrangement leaves the central and side aisles open. The [stage notes](school-stage.md) describe the evidence for the venue.

## Checking the fourth photograph

The screen fills about seven tenths of the width of the supplied 4∶3 view at its upper edge. The books clear the left end of the foliage. The rightmost leaves nearly meet the monitor. The screen and plants follow these landmarks in the photograph. The deeper blue in the projection, stronger ridges on the apron and pools of light in the green valance are colour estimates. In the [March 2025 performance photo from 祈福新邨](https://q8.itc.cn/images01/20250304/a06a9d99b8f345a3b51060a3c9b18681.jpeg), the lamps barely project below the lower hem. The small inset downlights in the model follow this second angle.

The [2023 open day account](https://h5.zexiao100.com/school/1118/news/14913/) places performances on the first floor of 体艺楼. The [2026 graduation report](https://xxsb.gz-cmc.com/pages/2026/06/18/0bfe93535bef44bbbd692ec66a8b991c.html) shows another use of the gym. The chairs and running carpet vary by event. Neither report confirms which room hosted the alumni meeting.

## Rendering across the court

The [near model](../school-assembly.js) shares vertices along the chair backs and leaf ridges. Only the exposed surfaces of the legs, bottles and pots are drawn. Compact mode also combines the straight sections of the pleats. From across the court, the [distant model](../school-stage.js) draws the stage fittings in one batch of 972 triangles. It keeps both full-resolution displays from the active graphics profile. At that distance the chair backs, seats and legs share the same batch and add 1,512 triangles. Close up, the renderer skips rows behind the camera while the walking surface always uses the detailed chairs. The stage and chairs together save six draw calls and up to 25,520 triangles in full mode or 19,738 in compact mode when viewed from across the court.

Run `node --test tests/school-assembly-props.test.mjs tests/school-assembly.test.mjs` to check the place cards, bottle tops, chair openings, walking paths, sightlines and drawing costs in both graphics modes.

## Rear edge of the audience seats

The [Grade 7 photograph](https://www.125school.com/Uploads/Ueditor/image/20200805/1596610416583096.png) shows the blue chairs across the timber floor. The [CA pan at 01:54.4, 01:55.1 and 01:56.4](https://www.bilibili.com/video/BV1ft411Q7r5/?t=114) shows the court in sporting use. Neither resolves the seat edge profile. The darker rear edge is an estimate.

At close range a separate strip stood 11 mm behind each seat. The colour now sits on the rear face, level with both sides. This saves 168 triangles and 336 vertices across 84 chairs in either profile. The source module grew by 65 gzip bytes. The aisle and handhold checks include a ray through each seat edge to catch detached strips.
