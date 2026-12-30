# The gold grille on 祈福迎风中街

[South garden walk](../index.html#survey/-1105/372.97/89/0/39/1.57) · [North garden walk](../index.html#survey/-1105/280.6/89/0/40/1.57)

Photo 1 from the three-image street sign set shows a gold diamond with a curled bird below three petals. Black diagonal bars leave the centre open, and short rectangular returns meet the uprights. The pink piers have pale horizontal bands and a cap that flares out above the top band. The clipped planting in front has a dark green back, a narrow grey-green middle and a low yellow-green edge.

## Locating the photograph

* Look east in the [3 May 2017 view from the south garden walk](https://map.baidu.com/@12615317.47,2610958.61,19z#panoid=09004800011705031025480489B&panotype=street&heading=90&pitch=-4). Both posts stand clear of the path with three bollards between them. [Looking back from farther south](https://map.baidu.com/@12615317.48,2610944.57,19z#panoid=09004800011705031025461689B&panotype=street&heading=90&pitch=-4) reveals the row of diamonds above the hedge, plus light and dark planting at the path corner.
* [The other entrance](https://map.baidu.com/@12615314.88,2611057.4,19z#panoid=09004800011705031026047619B&panotype=street&heading=90&pitch=-3) gives a clearer view of the gold motif, the dark vertical edge bars, the bands on the piers and the repeating caps. The [pool crossing](https://map.baidu.com/@12615316.61,2610986.39,19z#panoid=09004800011705031025532849B&panotype=street&heading=90&pitch=-3) has a different treatment with an open view over the clipped bed.
* [Esri overhead](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427166) and the [tower comparison](breeze-photo.md) locate the gardens on the east side of the street. The camera track is offset several metres from the game. The implementation follows the existing gate and crossing positions. More than one panel fits the supplied view and the photograph has no verified capture date.

## Fit and checks

The new profile repeats on the fixed panels next to the two entrances. The folded gates, bollards, collision boundaries and openings retain their original layout. The panel dimensions, the number of bars, colours and changes in planting height are estimates. Each grille uses 72 double-sided metal strips and two horizontal bars. Its metal and stone reuse existing materials. No photograph ships with the game.

The planting along the street has a rounded yellow-green border curling down beside the paths, a sage shoulder and a taller green back. Four runs share one hedge material. Each run follows the grade at the piers and shares a cross section between adjacent bays. The planting uses 858 triangles, down from 900 with three box-shaped rows.

Both garden openings were walked in and out in full Chromium and compact WebKit at 390 × 844. The largest measured height change was under 1.7 cm and the same walker remained active. Facing south along the footway, the WebKit frame took 249 draws and 799,634 triangles. The [east-facing view through the grille](compact-sightlines.md#the-view-through-the-garden-gates) includes the towers and a much longer stretch of the estate.

## Panel joints

In Photo 1 the wing turns up towards the right edge of the diamond. The three petals have sharp tips and the ribbon continues around each bend. Matching the ends of neighbouring strips now closes the small wedges of sky that appeared at those turns. The emblem retains its existing 32 strips including the diamond.

The [north opening](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031026047619B&from=PC) and [south opening](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031025480489B&from=PC) show the pale collar with a dark line below. The 20 mm shadow line is estimated. Drawing the three stone joints only on the visible sides leaves each pier at 100 triangles including its new shadow line, down from 104. The path openings and collision widths are unchanged.

## Folded leaves at both garden openings

[Look north inside the south entrance](../index.html#survey/-1097.03/366.99/0/-4/55/1.54). In the May 2017 [lower south view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031025480489B&from=PC) the folded leaf at right carries a gold outline above short vertical bars. The [upper tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031025480489B&from=PC) shows the diagonals. Photo 1 resolves the bird and three petals on the nearby fixed grille. The four folded leaves now use that same profile facing the path. Repeating it across both entrances and using thirteen short rungs per leaf are estimates. The [north view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031026047619B&from=PC) shows the bollards more clearly than the leaves.

At this camera the change saved 376 triangles on each profile. Draw calls stayed at 753 in full Chromium and 238 in compact WebKit. Both completed the [288.38 m walk](../tests/breeze-landing-walk.cjs) through both openings and three departures from the photographed row. The original collision widths remain in place.

## Diamond corners

[Face the folded leaf](../index.html#survey/-1097.03/366.99/0/-4/55/1.54) to see all four tips clearly. Photo 1 shows a continuous gold outline. The [left](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705031026047619B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031026047619B&from=PC) tiles of the north opening show that outline continuing between the piers. The 48 mm strip width is estimated. The four diagonal bands now share their inner and outer corners, closing the notches at the tips.

The [grille](../breeze-fence.js) uses the shared double-sided metal material. Removing duplicate back faces saves 144 triangles per crest panel, or 4,464 across 25 fixed bays, four folded leaves and the two [fire gate](breeze-fire.md) leaves. The [geometry tests](../tests/breeze-fence.test.mjs) check corner continuity and duplicate faces. The 288.38 m garden walk and three car departures passed in full Chromium and compact touch WebKit.
