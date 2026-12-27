# Clifford Group Centre · 祈福集团中心

[Ride west on 迎福路](https://teozeng.dev/clifford-ride/#office) from the hotel. The bike passes underneath the covered crossing and stops opposite the dark glass wing. [Look up from the fountain](https://teozeng.dev/clifford-ride/#leaf), [see the site from above](https://teozeng.dev/clifford-ride/#headquarters) or [move the divider](https://teozeng.dev/clifford-ride/layout.html#office) to compare the two plans.

## The tower and lower wing

Guangzhou’s [completion certificate for BC0104009](https://ghzyj.gz.gov.cn/ywpd/cxgh/ghxkgsgb/phgbnew/ghyshgzls/content/post_7710370.html) lists one commercial and office building with **23 above-ground floors** and 68,777 m² above grade. This supersedes the 25 floors in the game’s original office record. The four reported underground floors are outside the ride.

The [7 June 2016 approval](https://ghzyj.gz.gov.cn/ywpd/cxgh/ghzdhxg/xjxxxghnew/content/post_7615442.html) includes a [planning diagram](https://ghzyj.gz.gov.cn/attachment/6/6923/6923205/7615442.jpg). The office and podium appear in orange. The existing hotel in red gives an eastern reference. The model keeps the original tower corners from [OpenStreetMap](https://www.openstreetmap.org/way/1528500718) and fits the lower L-shaped wing around them. In the 850 × 601 diagram, pixel (492,450) falls near game (680,−917.4). The estimated scale is 0.60 m per horizontal pixel and 0.587 m per vertical pixel. The resulting footprint is about 4,307 m². The planner and street collisions follow the same perimeter.

The [building gallery](https://panyu-offices.com/building/qifu-group) shows deep blue glazing, narrow fins, a dark podium with four bands of windows above the entrance level and palms on its terrace. Compare the [entrance](https://img.peerwu.xyz/media/variants/v1/be5b516913d3b320b2c396353715acec039bd58f439c16676d9f429922201953.webp) and [tower corner](https://img.peerwu.xyz/media/variants/v1/6da770fb8298fd52626fe3dc900e5b7ddc8868ee12e089572079eadf76c38f42.webp). The 23.35 m podium height, 4.03 m spacing between upper floors, roof plant, secondary doors, lights and planting are visual estimates. The photos and diagram do not resolve every elevation or the precise floor areas.

## Entrance court and crossing

The [entrance A photograph](https://img.peerwu.xyz/media/variants/v1/b75d93e35c867e187c2b587562efe0e2d3041daea6e43e036fe6ab5a4601965b.webp) shows a curling gold leaf, a silver drop and concentric pools. The entrance island in the plan lines up with a small bright feature near (698,−969) in [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). The model places the sculpture there, with an estimated 4 m pool radius and a crown 3.86 m high. The fountain and tower views use late-morning light so the sun clears the hotel. The larger circle to the south sits on the lower roof. Its use is unclear.

## Under the bridge on 迎福路

[Overhead imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427192) shows a narrow green cover crossing the road south of the office. A projection on the planning diagram matches its north end. The game models a 35.8 m crossing to the club. The span, supports, roof and landing heights are estimates. Clearance checks apply to the simulation only. The bridge has no playable upper path. The site uses original geometry and procedural materials. No third-party photography or map tiles are embedded.

[Look up from the road](https://teozeng.dev/clifford-ride/#officelink) or [ride west](https://teozeng.dev/clifford-ride/#office) about 45 m from the start. Both 3D modes include the bridge. Compact mode uses simpler buildings at each end. The [westbound Baidu panorama](https://map.baidu.com/@12617288.28,2612336.15,19z#panoid=09004800122101261333364655A&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) shows two dark reflective bands with an open gap between them. [Closer to the span](https://map.baidu.com/@12617278.09,2612336.29,19z#panoid=09004800122101261333382785A&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP), pale strips interrupt the narrow gold-brown slats underneath. [Looking east](https://map.baidu.com/@12617264.25,2612336.46,19z#panoid=09004800122101261333400795A&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP), the same pattern is visible above the balustrade. The panoramas date from 26 January 2021.

The [bridge model](../office-link.js) keeps the centre line at x = 679.75 m. The two rows of 22 panels on each side, the spacing of the slats and the shape of the supports are estimates. The street photographs also show a doorway west of the bridge and a zebra crossing farther west. Their positions still need checking against the game’s two carriageways.

## Checks

```sh
node --test tests/office-*.test.mjs
CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs '#office'
```

The tests check the source outline, unchanged road coordinates, ground clearance, the connected wall and roof surfaces, door fittings, fountain geometry, planting, bridge supports and camera timing.
