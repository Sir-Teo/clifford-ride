# Garage ramp beside 倚湖湾 16座

From the lake road, take the [brick crossing](../index.html#survey/622/733/95/3/71/1.94) onto the [private drive](yihu-link.md). The [garage ramp](../index.html#survey/638.4/736/167/-9/62/2.25) is on the right across from the first row of parked cars. The two rows of iron grating mark the start of the descent. The rideable surface ends at the dark portal.

## Street evidence

Three adjacent Baidu views from 2 May 2017 cover the entrance. The [downhill view](https://map.baidu.com/@12617227.92,2610559.34,19z#panoid=09004800121705021601287069B&panotype=street) shows the white retaining walls, a darkened band along the foot, brown coping and blue notices of different proportions on either side. There are five red circles and a yellow plate on the far lintel. The interior is in deep shadow.

The [oblique view](https://map.baidu.com/@12617236.84,2610556.26,19z#panoid=09004800121705021601306979B&panotype=street) shows transverse grooves, a drain across the full entrance, a blue sign on two posts and a tiled enclosure with dark louvres. The [approach past the hydrant](https://map.baidu.com/@12617245.19,2610553.22,19z#panoid=09004800121705021601326719B&panotype=street) places the opening on the side opposite the parked cars. The wall notices and warning signs use their visible outlines and colours. Their wording, symbols and any posted limits are too small to transcribe.

## Estimated geometry

Intersecting sight lines from the two closest cameras gives a mouth roughly 6.3 m wide near (641, 743) in game coordinates. In the downhill view the portal spans about 9.7°. Assuming the walls run parallel, a clear width of 6.16 m gives a distance of about 36 m from the camera to the portal. The drain is roughly 8 m from the camera.

The [model](../yihu-garage.js) crosses the drain near (641.1, 743.0) and runs 27.6 m at a bearing of 174° to (644.0, 770.4). The [slope](../yihu-garage-plan.js) drops from 23.86 to 19.44 m on the centre line. The grade eases in over the first 3 m, holds at 18% and eases out over the last 3 m. The street crossfall fades over the first 18 m. These elevations, the precise alignment, heights of walls and opening, rib spacing and planting are estimates. The photos provide no reliable layout for the garage beyond the portal.

## Two-post notice at the drain

The [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021601287069B&from=PC) shows a thin pale line inside a blue rim, two rows of light markings and a generous gap between them. The [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021601306979B&from=PC) puts it directly in front of the louvred enclosure. The [model close-up](../index.html#survey/643.9/740/158/-8/47/1.57) retains the two posts and estimates a 0.90 × 0.58 m panel from the front proportions. Seven groups of strokes per line suggest the spacing. They do not transcribe the text.

One blue panel and 74 flat paint rectangles replace 44 boxes, reducing the board from 528 to 160 triangles. The standalone minified module adds 98 bytes gzipped. No additional textures or materials are needed. The [walk check](../tests/yihu-link-walk.cjs) covers 128 m including the descent and return in desktop Chromium and touch WebKit.

## Retaining wall coping

The [downhill detail](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021601287069B&from=PC) shows a dark line under the brown cap. The [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021601306979B&from=PC) shows the edge projecting past the white wall beside the drain. The model estimates 45 mm of projection on each face and a level first 9 m before the cap slopes to the lintel. The contact walls, drain and wheel surface stay in place.

Two spans per wall replace 23 short pieces. Facing the undersides downward and matching the top normals to the slope costs no extra material. The garage saves 244 triangles in each profile and sharing adjacent wall samples saves 792 ground queries at construction. The unminified module grows by 228 bytes gzipped.

## Iron grating at the ramp mouth

The [head-on view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021601287069B&from=PC) shows a dark drain with heavier joints at intervals. The [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021601306979B&from=PC) and [adjoining strip](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021601306979B&from=PC) distinguish the grid at the entrance from the thinner grooves farther downhill. Eleven sections, six gaps per row in each section, the central divider and exact colours are estimates.

The bars now run across both rows beneath a centre strip. The recessed dark surface under the bars suggests the openings. The grating drops from 268 to 142 triangles, saving 504 ground queries during construction. The standalone source module adds 129 bytes gzipped. Both profiles use the same wheel surface and collisions as before. The [mesh checks](../tests/yihu-garage.test.mjs) probe each slot, bar and seam. The [128.01 m walk](../tests/yihu-link-walk.cjs) crossed the grate in both directions in Chromium and mobile WebKit with a maximum vertical step of 4.86 cm.

## Checks

The [terrain cut](../hongfu-cut.js) only opens the rectangle under the two walls, ramp and lintel. It preserves the original elevation grid, terrain outside the cut and the existing tunnel ramps. All re-triangulated terrain vertices for the garage, all rendered corners and the two banks of greenery sit within both the 祈福新邨 perimeter and the 倚湖湾 district. The private drive and garage do not add navigation edges.

[Tests](../tests/yihu-garage.test.mjs) cast vertical rays through the opening and beside it. They compare the visible deck to wheel heights, check lateral clearance, and verify the end and retaining walls. In both graphics modes a browser ride entered and left from each direction with moving traffic paused. A separate head-on stop at the portal checked the collision limit 0.6 m before the wall.

```sh
node --test tests/yihu-garage.test.mjs tests/yihu-link.test.mjs tests/hongfu-route.test.mjs tests/jinshan-cut.test.mjs tests/mingwang-terrace.test.mjs
```

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
