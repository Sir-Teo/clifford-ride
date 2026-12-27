# The shopfronts at 祈福缤纷世界

From 市广路, look south towards the apartments. The [Panyu district panorama](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) shows a wide yellow entrance just to the right of the glass tower. A diagonal screen sits in a gold frame. A red stepped motif climbs the left end, coloured panels mark the opposite end and a striped circular emblem sits beside the centre lettering. The Burger King panel is just east of the entrance. Farther west a red KFC awning projects over the windows. These signs represent the photograph's date. The [evidence notes](wonderland-evidence.md) give the orientation, address evidence and sources for the commercial storeys.

[The exterior model](../wonderland-front.js) places the entrance at approximately X 491 m on the north side of building 925. Two offset ranks of slats make the diagonal pattern. A narrow canopy shades four pairs of doors facing a tiled apron. The game supplies its own lettering and a simplified striped disc. The model uses no pixels from the photograph.

The retail shell has one long edge here, so the two central shop sections of a four-section screen give way to glass. Flanking shops still follow the terrain. The upper windows, projecting brick and ochre panels, striped awning and dark ribbed corner take their cues from the photograph. The east and north walls use the original shop atlas between the entrances. The individual shop widths, glazing and paving are estimates. The game has no interior route through these doors.

## Across the field from Clifford School

The [school photograph](https://cliffordschool.org/wp-content/uploads/2023/05/campus-soccer-field-clifford-international-school-guangzhou-panyu-china-scaled.jpg) on the [campus page](https://cliffordschool.org/about-us/our-campus/) looks north from above the near goal. The long faces of 21座 and 23座 provide a horizontal scale. The [school view](https://teozeng.dev/clifford-ride/#schoolpitch) uses the centres of the two goals to check the camera against that photograph at its original aspect ratio. The bridge meets the building at about X 353 m. The end nearer the camera shifts to the right in perspective.

Working east from the bevel, [the south elevation](../wonderland-south.js) follows the black band with yellow arches, brick uprights, striped fabric shades and a bank of blue fins. [Street panoramas](wonderland-food.md) resolve the large sign above the red canopy as 祈福食街, Clifford Food Street, with a 5 below the English lettering. Beside it the peach portal marks a vehicle entrance. Allow several metres of uncertainty along the frontage.

On the 2560 × 1704 field photograph, examine the strip between rows 738 and 800. West of the bridge, the first and third openings in the red wall carry pale panels. The third has coloured wedges at its left edge. East of the bridge the turquoise panel spans a wider opening, followed by a broad brick pier and two recessed windows. Two groups of small pale boxes with dark circular centres rise above these walls. The model interprets the boxes as outdoor condensers. Their mounts, number of fans, panel construction, lettering and artwork are estimates. Ride west from [鸿福路](https://teozeng.dev/clifford-ride/#wonderland) and turn right to see the turquoise board after about 40 m and the pale panels after about 125 m.

The [public transit directory](https://moovitapp.com/index/zh-cn/公共交通-祈福新村-Guangzhou_广州-site_39368289-3421) helps identify local business names. The January 2021 street view places 72街 inside the opening. The [later street views](wonderland-food.md#gate-6-and-the-old-stop) place a tea shop behind the shelter east of entrance 6. The category signs, merchandise, lighting and interiors are illustrative. The views through the glass use a [shared atlas](../wonderland-window.js) with parallax. The shops remain closed to through traffic.

[The façades of 20座 through 23座](../wonderland-skyline.js) use the paired dark balconies, lighter enclosed windows, projecting uprights and stepped screens that can be counted above the field. The [view from 十八街](https://teozeng.dev/clifford-ride/#garden) also exposes the shorter sides of these towers. The pale stairwell walls of 21–23座 flank a narrow stack of inset openings. The west wall of 23座 stands so close to 22座 that only its southern part can carry projecting detail. At 20座, a second run of balconies sits on a shorter wall behind the main window bays. The two staggered west walls of 24座 have horizontal strips of glazing.

The model now treats 18 faces on eight towers individually. The two pairs of stepped outlines along 学院路 have similar plans. The 19座 and 20座 window patterns inform the estimates for 9座 and 10座 farther north. The [Fang gallery](https://gz.esf.fang.com/loupan/2811172254/photo/) also shows broad piers, narrow side openings and deeply shaded balconies. The exact placement of windows on these flanks, the depth of each recess, the height of the lightweight screens, blinds and laundry are estimates. The left edge of the balcony photograph has more open sky than the corresponding view in the model. All the towers retain their mapped corners, lobby storeys and [structural roof heights](wonderland-model.md).

## Towards 学院路

[Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) shows a short branch from 学院路 between towers 10 and 19. At approximately Z −747 m the opening is about seven metres wide before the kerbs flare towards the avenue. The [west wall](../wonderland-west.js) follows this break in the roof shadows. The shutter, entrance hardware and glazing are inferred. The approach ends at the existing outline.

On [鸿福路](../hongfu-road.js) the stripe pairs between carriageways lead to the [Hongfu tunnel descent](hongfu-tunnel.md). Street panoramas resolve the ambiguity of the overhead view. The short zebra near 学院路 stays on the upper road. The white edge lines, skewed slowing marks and 客车专用 lettering follow the sloping deck.

## Checking the model

Start the [guided ride](https://teozeng.dev/clifford-ride/#wonderland) or choose the [shopfront](https://teozeng.dev/clifford-ride/#shopfront), [school crossing](https://teozeng.dev/clifford-ride/#southbridge), [service entrance](https://teozeng.dev/clifford-ride/#westdrive) or [night view](https://teozeng.dev/clifford-ride/#eastbridge). The two [bridges](wonderland-bridges.md) have different structures and signs.

Run `node --test tests/wonderland*.test.mjs tests/hongfu-road.test.mjs tests/school-sports.test.mjs` for geometry, shop and camera checks. With the [local server](../README.md) running, `CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs '#wonderland'` checks the guided ride through arrival.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
