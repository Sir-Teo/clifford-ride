# Alumni assembly details · 校友会成立大会

[View 7](https://teozeng.dev/clifford-ride/#school/stage/7) follows the audience angle in the supplied fourth photograph. The red marquee runs past both edges of the 4∶3 frame. Warm glints show through the burgundy and green curtain folds. The projection includes the school crest and ribbon, books with curved spines, birds, a leafy canopy and small red and purple hand shapes behind the table. The lettering, colours and artwork are drawn locally.

The table has eleven settings with folded cards, slim microphones and red-capped water bottles. Each card reads 校友代表 and Alumni. On the apron, 23 pots sit between the two monitors. The photo gives the overall spacing and relative heights. The exact counts, reverse faces of the cards, microphone design and leaf shapes are estimates. The game includes no attendee names, portraits or photograph files.

[View 8](https://teozeng.dev/clifford-ride/#school/stage/8) looks across the blue audience chairs. Their colour, rounded backs and open handholds follow the [side view](https://www.125school.com/Uploads/Ueditor/image/20200805/1596610416583096.png) from a [Grade 7 reception report credited to 祈福英语实验学校](https://www.125school.com/xuexiao259/huodong/2147.html). This was a separate event. The 84-chair arrangement leaves the central and side aisles open. The [stage notes](school-stage.md) describe the evidence for the venue.

## Rendering across the court

The [near model](../school-assembly.js) shares vertices along the chair backs and leaf ridges. Only the exposed surfaces of the legs, bottles and pots are drawn. Compact mode also combines the straight sections of the pleats. From across the court, the [distant model](../school-stage.js) draws the stage fittings in one batch of 994 triangles. It keeps both full-resolution displays from the active graphics profile. At that distance the chair backs, seats and legs share the same batch and add 1,512 triangles. Close up, the renderer skips rows behind the camera while the walking surface always uses the detailed chairs. The stage and chairs together save six draw calls and up to 26,440 triangles in full mode or 20,686 in compact mode when viewed from across the court.

Run `node --test tests/school-assembly-props.test.mjs tests/school-assembly.test.mjs` to check the place cards, bottle tops, chair openings, walking paths, sightlines and drawing costs in both graphics modes.
