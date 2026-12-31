# Lower Elementary gymnasium

Cross the Lower Elementary courtyard and follow the short passage to the teal double doors. Enter on the centre line and walk toward the stage. From the [court](https://teozeng.dev/clifford-ride/#school/gym/1), look for the green exit light under the black display. The compass steers around the benches and back through this doorway to the courtyard.

The bilingual elementary [facilities gallery](https://www.cliffordelementarybilingual.com/facilities/) labels two photographs **Lower Elementary Gymnasium**. These show a separate setting from the badminton hall.

* The [court-level view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i682fd0b4b9c0ade7/version/1789630139/image.jpg) anchors the amber surface with overlapping white, dark and red lines, green portable basket, vertical teal wall pads, athletic posters, high windows, open roof trusses, dark ducts, pendant lights, recessed viewing window and black display.
* The [elevated view toward the stage](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i6aa15e07e0a9b81b/version/1789630139/image.jpg) locates three parallel badminton layouts relative to the centre circle and raised platform. The stage has a painted school entrance under a blue sky with a Chinese flag above it. The wall banners, cart and mats at left, and mobile standards at right are based on this photo.

## Removable stage

In the elevated school photo, a seam runs across the pale deck. The front sections are broad, with narrower panels and darker ends behind them. The event screen in the public account photo below hides much of this surface. The model uses three front panels and six rear panels. The exact cuts, shades and pattern of dark bracing beneath the lip are estimates. The footprint and 0.789 m deck height stay fixed.

Sharing each frame across a broad section removes 648 triangles. In view 2, desktop Chromium and mobile WebKit both went from 21,848 to 21,200 triangles at 13 draw calls. The module grew by 102 bytes with gzip -9 and uses the same textures.

## Right of the stage

The [first photo](https://oss.gz-cmc.com/pgcr/root/xinxishibao/upload/news/image/2026/09/30/8caec8ed932f4c419974eb7268beca9a.jpg?x-oss-process=style/content) in the [30 September 2026 信息时报 report](https://xxsb.gz-cmc.com/pages/2026/09/30/d86f25503c1944ffa234b78d7dc7538c.html) carries the 祈福新邨 public account watermark. The teal pads, upper windows and 运动 健康 快乐 banner match the school gallery. In [view 2](https://teozeng.dev/clifford-ride/#school/gym/2), look just left of 运动 for the black box on the pier. Walk close to the right-hand steps to see the low green marker on the same pier. The platform partly hides it from the far end.

The model interprets the box as a speaker angled toward the court and the marker as an exit sign. Their dimensions, tilt and mounting heights are estimates. The tiny lettering is unreadable, so the sign reuses the door artwork. The screen, blue mat and desks in the event photo are omitted.

## The end wall and doorway

At the right edge of the court photo the scoreboard is only a little wider than the doorway. Below it, the projecting ivory wall ends above a narrow recess. A dark seam divides the teal pads about halfway up. Follow this seam around to the basket to see the green sleeve around its sloping support. In the [model](../school-gym.js) three pads flank each jamb. The second recess and opposite basket follow the visible side by symmetry. The display, posts and doorway dimensions are estimates. The [passage](../school-court-links.js) and both open leaves are a reconstruction for the walk. One leaf appears closed in the photograph.

The [2018 film at 01:52](https://www.bilibili.com/video/BV1ft411Q7r5/?t=112) cuts from the lawn to a different gym. The next three seconds show yellow basket supports, two doorways and a reflective board floor matching the [Recreation Center](school-arena.md). The [2019 graduation footage at 12:24–12:32](https://www.bilibili.com/video/BV1w4411K7jb/?t=744) shows gym pulleys too closely to locate them. The two school photographs remain the basis for this court. All lettering, sports illustrations, the flag and the school entrance are drawn locally. Small lettering, translations and equipment positions are approximate.

[新快报’s report on the seventh elementary football league](https://www.xkb.com.cn/articleDetail/371193) gives the event theme 足球梦·少年行. The football posters in the passage use that title. Their designs and placement are original to the game.

## Viewing window

Look above the black display at the right edge of the school’s court-level photo. A dark grid crosses a bright blue patch in the window. In the game a single shaded panel behind the bars represents reflected light. Its shape, brightness and position are estimates and stay fixed as you move. The September event image faces the other end of the court. The adjacent CA film frames at 01:53–01:55 show the other gym, so the doorway and display in those frames do not establish the shape of this window.

The bars meet inside the surrounding frames. Removing the concealed ends and replacing two reflection panels with one saves 362 triangles across the room. The module grew by 220 bytes with gzip -9. View 1 kept 13 draw calls on touch WebKit and 17 on desktop Chromium.

## Ribbed ceiling

In the court-level photograph, fine parallel ridges run behind the deeper trusses above the high windows. The 祈福新邨 event photo confirms the room by the stage and window layout but shows little of the ceiling. The adjacent CA film frames at 01:53–01:55 show yellow basket supports in a different hall. The 38.5 cm spacing, 4 cm underside and sloped edges of each rib are estimates from the school photo.

The roof closes the backs and both walls hide the ends. Using three exposed faces per rib saves 354 triangles across 59 ribs and adds 137 bytes to the module with gzip -9. [View 3](https://teozeng.dev/clifford-ride/#school/gym/3) rendered in 13 calls on both desktop Chromium and touch WebKit, including when looking straight up.

## Walking and rendering

The [round trip from the lawn](../tests/lower-gym-walk.cjs) crosses the Lower Elementary entrance steps, gallery, atrium and gym threshold to the right pier and back. The walking surface blends the approach into the fixed porch and passes through the centre of the first tread. Each rise spans 30 cm of travel. The visible steps are unchanged. At 50 ms per tick, Chromium and touch WebKit each covered 186.66 m with a maximum height change of 14.54 cm.

The floor spans 33.1 by 22.8 m. The doorway is 1.89 m wide by 2.4 m high at local x = 0 and z = 11.4. The court turns half a revolution in the game so this opening faces north. The [checks](../tests/school-gym.test.mjs) cover the opening at ankle and eye level, the lintel, padding, side recesses, routes from all five views and the path to both baskets.

Both graphics modes use eight room batches and 18,272 triangles. The speaker and marker add 14 triangles and share existing materials. The seams use flat panels. Roof braces meet their chords without hidden end faces. The five local textures total 364,801 pixels before mipmaps, including a 4 × 64 mask that keeps the court lines legible at shallow angles.
