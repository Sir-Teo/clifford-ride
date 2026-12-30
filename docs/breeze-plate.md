# 祈福迎风中街 · the turquoise sign by the palms

[Look up from the pavement](../index.html#survey/-1106.68/354.7/113/31/47/1.21) in landscape orientation. For the [roofs behind the sign](../index.html#survey/-1111/355.7/94/21/64/1.62), step back towards road 20. From the zebra at Z 334.5, take the east landing and turn south along the pavement. The post stands on the left after about 22 m. Continue another 11 m to enter the garden between the bollards.

The supplied landscape Photo 2 shows a cyan board reading 祈福迎风中街 and QIFU YINGFENG ZHONGJIE. Both ends of the cream strip read 晋景路 and JINJING LU. The white arrows point outwards. The post continues into a ribbed collar across the centre of the strip. The model follows this front face. The reverse is plain because the photo gives no view of it.

## Location and limits

* [Amap](https://www.amap.com/place/B00140I7TC) identifies the development. The [晋景路13号 plaque](yuxiu-evidence.md) on the nearby school approach and [晋景路11号 address](hilltop.md) provide local context. The arrows are reproduced as photographed. They do not rename an entire map road.
* The [3 May 2017 panorama opposite the outer parking bays](https://map.baidu.com/@12615316.61,2610977.41,19z#panoid=09004800011705031025512819B&panotype=street&heading=90&pitch=14) shows the palms in front of the crescent. Compare [one station south](https://map.baidu.com/@12615316.62,2610970.6,19z#panoid=09004800011705031025498899B&panotype=street&heading=88&pitch=12) and [north at the crossing](https://map.baidu.com/@12615316.61,2610986.39,19z#panoid=09004800011705031025532849B&panotype=street&heading=75&pitch=8). Farther north [the shelter](https://map.baidu.com/@12615315.75,2611006.77,19z#panoid=09004800011705031025570819B&panotype=street&heading=90&pitch=5) enters the foreground. The [earlier photograph and aerial comparison](breeze-photo.md) place the open slatted roof frames in the order 3, 5, 6 and 7 from left to right across this view.
* [The next camera south](https://map.baidu.com/@12615317.47,2610958.61,19z#panoid=09004800011705031025480489B&panotype=street&heading=89&pitch=18) shows the tower balconies on the right and the palm canopy in front of the trellises. Looking southeast from the southern end of the parked row puts the nearest palm at the left edge of the sign and opens a view of the towers above it, as in Photo 2. Farther north, the palm fronds hide most of those roofs.
* The street images do not resolve the sign itself. Its date and exact position remain uncertain. Local coordinates use the crossing and bays to account for the roughly 3 m offset of the panorama track. The post at X −1103.98, Z 356.20 faces west across road 20. Its width of 2.85 m and bottom edge about 2.16 m above the pavement are estimates. The face and both arrows share a turquoise paint colour adjusted for the shade in the street view.

## Crossing and checks

At the zebra, an 8 cm gap between the pavement and the walking surface caused a 19.85 cm step. The landing and its walkable edge now overlap the pavement by 1 cm. The [street tests](../tests/breeze-kerb.test.mjs) sample both sides, verify both arrows and lettering and check clearance past the pole. All 32 Breeze tests passed.

Four continuous round trips passed on compact WebKit (360 × 780) and four on full Chromium (1060 × 642). Each started on the western pavement, crossed the zebra, passed the post and entered the southern garden through a different gap between the bollards before returning on foot. The largest step was 9.67 cm at the eastern road edge and WebGL reported no errors. Looking south from the eastern landing, the complete scene used 975,622 triangles and 293 calls on compact and 4,679,400 triangles and 632 calls on full. The plate uses six boxes, 24 folded panels and one generated sign face, about 1.6 kB gzipped. No photo or separate texture downloads are required.

## Letter spacing and shade

Photo 2 gives a more reliable reference for the lettering than the distant street views. Mapping the four visible corners to the existing 984 × 300 drawing places the two arrow centres near (58, 251) and (922, 255). The centres of 晋, 景 and 路 fall near x 150, 263 and 374 on the left, and 611, 721 and 826 on the right. The two captions now have wide Chinese spacing and a shorter Latin line underneath. Each arrow sits inside a fine dark rim. Small shadows beneath the upper lettering and a pale edge under the strip approximate the photographed relief.

I rechecked the three May 2017 Baidu views linked above. The parked row, crossing, palms and roof frames agree with the setting. None establishes the exact post position or date. The [aerial near the bays](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427166) and [tower photograph](https://imgs.soufunimg.com/viewimage/house/2011_10/26/gz/1319615888768_000/1400x1050.jpg?t=1) support the surrounding layout. The pole, cars, palms and towers retain their existing positions.

At the [street camera](../index.html#survey/-1106.68/354.7/113/31/47/1.21), the plate fell into deep shade. The face now uses the existing daylight and night material settings separately. A small daylight contribution keeps the turquoise and white visible under the palms. The [night view](../index.html?time=night#survey/-1106.68/354.7/113/31/47/1.21) retains its previous reflection strength. The photograph shows daylight only.

For a repeatable comparison, I sampled the plain blue area to the left of the first character, x 38–108 and y 55–181 on the drawing. The table gives median RGB values from the reference JPEG and daylight screenshots. The readings depend on camera exposure and tone mapping.

| Image | Before | After |
| --- | --- | --- |
| Photo 2 | 42, 120, 151 | same reference |
| Full Chromium, 1100 × 670 | 15, 40, 70 | 48, 123, 152 |
| Compact touch WebKit, 844 × 390 | 15, 40, 70 | 49, 124, 153 |

Both profiles passed a continuous walk down the pavement past the plate, through the south garden bollards and back. I checked daylight, dusk and night views with no WebGL errors. At the fixed daylight camera, triangle counts and draw calls were unchanged at 1,960,071 and 307 on full, 860,645 and 275 on compact. The change adds about 220 bytes to the separately gzipped module and reuses the existing canvas dimensions and meshes. All 42 Breeze tests passed, including [the caption, collar, clearances and 31 nearby parking positions](../tests/breeze-kerb.test.mjs).

## Post and collar

On Photo 2, follow the ridge on the cyan shaft up into the cream strip. Each of the four dark lines between the five silver bands bends over that ridge. The previous flat bands almost disappeared in bright sun. The [folded post](../breeze-plate.js) continues the same ridge up the centre of the collar, inside the existing collision footprint. The depth of the fold and the black finish in the seams are estimates. Compare [the other side of the approach](../index.html#survey/-1106.5/358/55/23/38/1.2). Neither the photo nor the adjacent 2017 views resolve a different roof framing pattern beyond the [existing open trellises](breeze-photo.md).

Full Chromium and compact touch WebKit showed the four seams and both direction arrows by day and at night. All 39 Breeze tests passed. At 720 × 444 in compact Chromium, the fixed daylight comparison went from 620,496 to 620,472 triangles with 216 calls in both cases. The 12-triangle reduction appears in both the daylight colour and shadow passes.

## Paint and post

The supplied close-up of 祈福迎风中街 shows uninterrupted cyan between the ribbed collar and the lower sleeve, with a narrow mark near the upper left of the plate. The mark is painted into the existing sign texture. A single folded surface replaces the extra mid-post joint, saving 20 triangles. The height of the lower sleeve remains estimated.

## Upper lettering

In supplied Photo 2, the board corners lie near (160, 322), (929, 529), (951, 779) and (132, 635) in the 1280 × 960 image. Projecting these onto the 984 × 300 drawing places the upper Chinese lettering around x 140–882 and the Latin line around 145–872. Both centres fall slightly to the right of the post. The two lines now share x 508. The fixed pitch approximates the even spacing visible around the I in QIFU. The precise font and margins remain estimates.

At the pavement camera above, with the same twelve 50 ms steps and a cached shadow map, full Chromium at 1100 × 670 stayed at 492,732 triangles in 204 calls and touch WebKit at 844 × 390 stayed at 233,030 in 176. The isolated module grew by 79 bytes gzipped. The [288 m pavement and garden walk](../tests/breeze-landing-walk.cjs) and all three parking departures passed in both profiles.
