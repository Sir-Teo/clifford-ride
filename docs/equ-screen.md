# 翠湖二十二路 · Red panels beside the south pillar

[Look across 福荫路](../index.html#survey/414.45/223.6/250/-5/53/1.92) between the three glazed notice cases and the [open gate](equ-belts.md#at-the-threshold-of-翠湖二十二路). The high hedge that repeated on both sides of the opening hid an important difference between the two sides.

## Three views on 2 May 2017

- [The westward view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021607577529B&from=PC) shows dark vertical lines across a red surface, behind the low planting and under trailing leaves. The right edge reaches the pink stone pillar.
- [From the north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021607597869B&from=PC), the same surface appears to the left of the open iron gate. [The adjoining tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_5&z=5&sid=09004800121705021607597869B&from=PC) shows the low planting curving along the street.
- [From the south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021607557219B&from=PC), a pole and trunk partly obscure the red surface. Open bars continue beyond its far end. [Looking higher](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021607557219B&from=PC), the pale edge above the foliage is indistinct.

The [2022 Bilibili aerial](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=150) resolves the nearby villa rows and school. It gives no useful view of the screen. The 2017 street images establish its position relative to the pillar but leave the material, purpose and current appearance uncertain. Its 3.6 m length, spacing of the red panels and depth of the foliage are estimates. The [model](../equ-twenty-two.js) reuses the gate's railing texture for the vertical lines. The lower planting, existing fence and clear opening stay in place.

## Access checks

Run `node --test tests/equ-*.test.mjs tests/fuyin-road.test.mjs` and `node tests/equ-gate-drive.cjs`. Starting from the linked view, cross toward (411.5, 222.45), walk through the gate to (405, 222.45) and follow the paving to (400.32, 218.94). Continue to X 397.64 and turn north on 681 to Z 208 before returning.

The 58.27 m round trip passed in desktop Chromium and touch WebKit, with a maximum height step of 9.65 cm. Cars pulled out onto 681 and 福荫路 and stopped after 10.88 m and 11.39 m respectively. The screen and its foliage use 16 extra triangles, offset by joining each of the two clipped crowns at one point. The script grew by 500 bytes gzipped. In the linked view desktop Chromium at 1060 × 642 held at 940 draw calls and 5,935,350 triangles. Touch WebKit at 390 × 844 held at 375 calls and 1,267,928 triangles.
