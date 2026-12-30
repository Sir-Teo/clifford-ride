# The silver sculpture at 祈福广场

[Look across the reflecting pool](https://teozeng.dev/clifford-ride/#silverpool) towards Clifford Suites. Rotate or zoom to see the two ends of the steel shell. Change the light with **T** to pick out the uplights and their reflections. This view is also available in [compact 3D](https://teozeng.dev/clifford-ride/?quality=compact#silverpool).

## Reading the photographs

The [Panyu district photograph](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) shows a high beak on the left, a broad silver sweep touching the water near the viewer and a shorter curl touching it farther back on the right. The shadows inside the two ends and the sky reflected on the front help distinguish the separate edges. A narrow dark rim surrounds the pool. Low metal barriers follow the rounded ends and small spotlights stand in the water along the long sides.

The [Bilibili aerial at 00:21](https://www.bilibili.com/video/BV18R4y1A7tP/?t=21) and [the next angle at 00:26](https://www.bilibili.com/video/BV18R4y1A7tP/?t=26) show a small bright feature inside a dark oblong on the grass island between the roads. The dark glass tower stands across the forecourt. I used the 480 × 270 storyboard previews to check the relative positions. They do not resolve the railing, the lamp count or a reliable ground scale. The video and photograph remain with their publishers.

Behind the pool, two large pinkish panels have dark surrounds and narrow lamps on the piers. Six blue lights or windows form a horizontal strip to their right. The foreground paving has a small repeating dark motif and larger diamonds, with planters near the walls. See the [mall evidence](wonderland-evidence.md) for the orientation of the tower and the shopfronts beyond.

## Matching the road and the reflecting pool

The [December 2022 approach from 福华路](https://map.baidu.com/@12617181.19,2612440.72,19z#panoid=09004800122212280834135736P&panotype=street&heading=353&pitch=0&l=19&tn=B_NORMAL_MAP) shows the reverse silhouette. From here the beak curves down to the right and the smaller arch on the left nearly touches the water. [A few metres west](https://map.baidu.com/@12617169.41,2612435.85,19z#panoid=09004800122212280916103356P&panotype=street&heading=12&pitch=0&l=19&tn=B_NORMAL_MAP) the booth clears the tail. Pairs of four floodlights, rounded shrubs, the cream attendant booth and the low clipped hedge come from these two views. The [approach to the right turn](https://map.baidu.com/@12617190.08,2612413.65,19z#panoid=09004800122212280915257206P&panotype=street&heading=340&pitch=0&l=19&tn=B_NORMAL_MAP) shows black and yellow kerbs, a blue right arrow above a no-left-turn sign, and two short delineators.

The bird sits on the island **across the road from the plaza**. Its bright silhouette crosses the dark pool in the [western half of the aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227750/427190) and the [eastern half](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227750/427191). The skewed outline matches the existing four-sided water polygon near (590, −1038). The earlier estimate put the bird about 63 m southwest on a section of the pedestrian forecourt. This section is paved again.

## The curved railing

[Look along the north rim](../index.html#survey/573/-1052/115/-10/72/5.4). Follow the island through the [00:20–00:28 aerial sequence](https://www.bilibili.com/video/BV18R4y1A7tP/?t=20). The steel shell and dark basin turn together between the roadside and the glass tower. The [district photograph](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) resolves a low rail along the narrow coping and tilted lamps within the water. The user's night photograph with the rainbow sign and slides depicts the [club canal](club-canal-lights.md), a separate site.

The model estimates a 36 cm coping before the skew of the plan. The rails now share a post at every turn and follow the centre of the coping. Narrower footplates stay on the stone, and each lens sits centrally on its inclined housing. Merging the rails along each straight run saves 92 boxes and reduces the basin from 15,800 to 14,696 triangles. Full Chromium and compact touch WebKit rendered the north edge without WebGL errors.

## What the ride estimates

The [basin](../wonderland-basin.js) has rounded corners inside the mapped outline. The raised coping and planted banks accommodate the steep terrain beside the original water polygon. The steel is about 19 m wide and 12 m high. Three curves control its two edges and crown. Its precise depth, low supports, 26 uplights, mast heights and internal twist are estimates. The rail collision follows each short segment of the curved rim.

The [junction](../wonderland-island.js) keeps the ride's narrower road, retaining the original traffic route. The striped kerb follows its east edge. The booth and floodlights sit clear of through traffic. Thirteen trees move to the sides of the junction and pool to restore the open sightline along 福华路. The [forecourt](../wonderland-plaza.js) estimates the planter locations, panel sizes and paving module. Parked vehicles, road widths, planting and the plaza geometry differ from the views.

The steel reflects the ride's sky and an approximation of the tower's window grid and tree line. The water shows a second inverted copy of the shell clipped to the skewed pool as the camera moves. Small ripples and patches of light use local surface coordinates. The reflection omits the thin rolled rim, the railing and passing traffic.

Run `node --test tests/wonderland*.test.mjs` to check the mesh winding, reflection symmetry, water level, road clearance, planting, camera framing and the rest of the shopping complex.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
