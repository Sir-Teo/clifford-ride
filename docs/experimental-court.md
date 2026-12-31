# 祈福英语实验幼儿园 · The five-part window

[Face the presentation bay](../index.html#survey/353.7/-47.7/0/15/72/1.55) or [look from the right](../index.html#survey/355.55/-47.27/344/16/79/1.59). From the [walkable courtyard](../index.html#campus/kindergarten), follow the yellow border north along the east wall and turn left towards the tricycle.

## Matching the photographs

In [祈福新闻中心’s 21 February 2024 report](https://www.eol.cn/guangdong/gdjc/202402/t20240221_2559117.shtml), the bilingual kindergarten group ends with the caption 祈福英语实验幼儿园. The [front photograph](https://www.eol.cn/guangdong/gdjc/202402/W020240221648549543918.jpg) shows two square piers, two pink pots and the yellow floor border turning around the central bay. Look above the red backdrop. Five panes alternate between wide and narrow across the transom. A brown door and a dark blue door flank the glazing. The [dragon dance photograph](https://www.eol.cn/guangdong/gdjc/202402/W020240221648549563201.jpg) includes the rectangular white frame, projecting turquoise band and much slimmer round columns beyond the pots.

The [2021 portrait](https://www.125school.com/Uploads/Ueditor/image/20210428/1619601736395246.jpg) shows the same window rhythm, yellow edge and tricycle. The [wider shot](https://www.125school.com/Uploads/Ueditor/image/20210428/1619601724719981.jpg) shows the awards podium between broad white piers. This supports aligning the podium and tricycle under one frame. The model combines the earlier sports equipment with the clearer architectural view. It omits the seasonal decorations.

[Look beside the brown door](../index.html#survey/349.75/-52.24/16/14/47/1.6). In both February photographs a red fixture sits above a pale box with a dark inset, just outside the door frame. The model estimates its dimensions and leaves its purpose unspecified. Adjacent graduation frames at [03:28.3–03:28.95](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) show round columns and railings along another arcade. The fixture placement comes from the kindergarten photographs alone.

Five faces use the existing wall material. Removing the two railing posts entirely concealed in the square piers saves six triangles overall. The [courtyard tests](../tests/school-kindergarten.test.mjs) count 7,006 triangles in full and 7,014 in compact, excluding the ground patch and sign.

## What remains uncertain

The [2025 invitation](https://guangdong.eol.cn/gdjc/202504/t20250410_2663151.shtml) places the kindergarten inside 祈福英语实验学校. The [Esri overhead view](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427187) shows a blue courtyard, a curved western edge and two yellow peaks on a dark round pad. Compare the [Bilibili campus aerial at 02:15](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=135) and the [glazed passage at 03:28](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) for context. Neither identifies this wall.

The courtyard assignment, north-facing camera, classroom use, bilingual sign and dimensions remain estimates. The photographed white frame encloses two levels. The game keeps the adjoining building's third floor above it until the roof relationship is clearer. See [the earlier court survey](kindergarten.md) and the [other kindergarten sites](kindergarten-events.md).

## Walking and rendering

The [walk](../tests/school-kindergarten-walk.cjs) follows one character through the passage to the rear garden, back to the awards bay and around both slides. Full Chromium and compact touch WebKit each covered 110.38 m in 428 movement steps with zero WebGL errors. Six-sided collars on the play equipment offset the added columns. The result saves 60 triangles in each view using existing materials.

| Camera | Before | After | Draw calls in both runs |
| --- | ---: | ---: | ---: |
| Front, 960 × 540 Chromium | 1,766,845 | 1,766,785 | 1,079 |
| Right, 390 × 844 touch WebKit | 424,909 | 424,849 | 375 |
