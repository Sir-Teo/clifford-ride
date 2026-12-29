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

## Daylight and night

In direct sunlight the original pale face almost disappeared behind the white lettering. The [plate](../breeze-plate.js) now has a matte finish and a deeper blue, with slightly larger secondary text. Only this face changes. It retains a faint [night reflection](../index.html?time=night#survey/-1106.68/354.7/113/31/47/1.21) for legibility. The supplied picture shows daylight, so the night brightness is an estimate.

At the first camera above, a representative background pixel in the 720 × 444 compact daylight render changed from RGB (193, 228, 230) to (55, 126, 161). The equivalent sample in the supplied image is about (54, 135, 156). These are samples from the lower third of the brightness distribution within the blue area. Full Chromium and compact touch WebKit showed the lettering and arrows by day and at night. The daylight and night treatments of the lettering are unchanged in the subsequent post revision.

## Post and collar

On Photo 2, follow the ridge on the cyan shaft up into the cream strip. Each of the four dark lines between the five silver bands bends over that ridge. The previous flat bands almost disappeared in bright sun. The [folded post](../breeze-plate.js) continues the same ridge up the centre of the collar, inside the existing collision footprint. The depth of the fold and the black finish in the seams are estimates. Compare [the other side of the approach](../index.html#survey/-1106.5/358/55/23/38/1.2). Neither the photo nor the adjacent 2017 views resolve a different roof framing pattern beyond the [existing open trellises](breeze-photo.md).

Full Chromium and compact touch WebKit showed the four seams and both direction arrows by day and at night. All 39 Breeze tests passed. At 720 × 444 in compact Chromium, the fixed daylight comparison went from 620,496 to 620,472 triangles with 216 calls in both cases. The 12-triangle reduction appears in both the daylight colour and shadow passes.
