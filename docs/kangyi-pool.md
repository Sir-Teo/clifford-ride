# 康怡居 pool south of road 619

The [overhead view](../index.html#survey/-193/505/0/-76/61/38) and the [east rail](../index.html#survey/-171/502/269/-5/54/1.85) now use the [same layout](../kangyi-pool.js) on phones and desktops. Previously the compact scene had grass here. On desktop the north boundary blocked walkers even where the kerb clearance check hid the pickets.

## Photographs and location

The lobed pool and pale pink apron lie south of a parking row, east of the round fountain. Compare Esri Wayback [13192 west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427179), [13192 east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427180) and [12718 west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427179) against the [current image](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427179). The [catalogue](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/WMTSCapabilities.xml) dates these releases to 18 December 2025 and 17 December 2026 respectively. Local capture dates remain unverified. The game centre (−193, 505) corresponds to WGS84 113.321117° E, 22.960640° N. The Baidu links retain their own projected coordinates.

Three westward views on 祈福大道 dated 3 May 2017 show the [pale building with a tiled hip roof](https://map.baidu.com/@12616366.42,2610821.46,19z#panoid=09004800011705030949480149B&panotype=street&heading=270&pitch=-4&l=19&tn=B_NORMAL_MAP), [white pickets across the water and iron bars between pale piers](https://map.baidu.com/@12616366.42,2610813.03,19z#panoid=09004800011705030949492789B&panotype=street&heading=270&pitch=-4&l=19&tn=B_NORMAL_MAP) and [white chairs](https://map.baidu.com/@12616366.42,2610798.62,19z#panoid=09004800011705030949514219B&panotype=street&heading=270&pitch=-4&l=19&tn=B_NORMAL_MAP). The roof shifts north relative to the pool as the camera moves south. Its northwest placement, dimensions, pier spacing and chair positions are estimates. The four seats and nine stones follow the previous desktop interpretation. Tree cover limits comparisons with the aerials. The photographs do not establish a public gate or current opening hours.

## Ground and movement

The deck ends at x −178 m where the terrain starts rising east. The new north fence at z 492.6 m leaves at least 1.14 m beyond road 619. Each visible run has a matching barrier. The [tests](../tests/kangyi-pool.test.mjs) check the level water site, seat and shelter clearances, estate boundaries and fence spacing in both profiles.

Desktop Chromium and mobile WebKit each completed a 143.46 m perimeter walk from road 619 and back. Four additional walks into the fence stopped 28.5 cm from its line on each side. The largest sampled foot-height change was 10.4 cm at the existing road kerb. Both renderers reported no WebGL errors. The compact version uses simpler stones and pickets and a smaller paving texture drawn locally.

## Leaving the pool row

Before the [shared gate](kangyi-island.md) was added, twelve cars were nearest the pool road. The primary road data in the game runs east from (−233.5, 488.8) to (−123, 488.3) on 619. Eight of the twelve cars had their noses pointing west. The [heading corrections](../one-way-parking.js) turn them 180° in the same spaces, keeping their wheelbase, diagonal, colours and collision footprint. The direction is inferred from the one-way route. The aerial and street photos cannot establish the heading of each vehicle.

At that stage the [two-profile driving check](kangyi-arc.md#reversing-towards-the-fountain) drove all twelve onto 619, stopped and got out with both ends of the car inside the lane. Displacement ranged from 9.15 to 10.62 m. Traffic was paused during the manoeuvres. Only the headings changed in the game, adding 67 compressed bytes to the app and no geometry.

With the gate in place eleven angled or set-back starts are nearest 619. All eleven passed on both profiles. Five cars now use the perpendicular row on the south side, between the end of the pool and the avenue.

## Deck seating and planted edges

The 3 May 2017 avenue views show [upright chairs with white arms](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030949492789B&from=PC) against the far planting and [a closer group beside a separate chair](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949514219B&from=PC). Compare [the stepped cap and greenery behind the iron](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949492789B&from=PC) with [the north end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030949480149B&from=PC). The model groups three armchairs and a fourth seat on the southwest deck. Seat count, spacing, hedge extents and trim dimensions are estimates. The white picket rails now split where the slope begins at x −178.

The 86.59 m [return walk](../tests/kangyi-foot.cjs) outside the north fence passed in Chromium and touch WebKit. The east rail survey retained 680 calls on full and 306 on compact. Render totals rose by 1,882 and 3,678 triangles respectively, including shadow passes. The standalone module grew by 278 gzip bytes.

## North fence shelter

[Look across the northeast corner of the shelter](../index.html#survey/-204.7/491.1/224/8/55/2.24). In the 3 May 2017 Baidu sequence the [first roof edge](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949480149B&from=PC) and [next view through the palms](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949492789B&from=PC) show the pale fascia and warm hip. The [southern view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949514219B&from=PC) places a dark plaque high on the east wall. Short light strokes and a stripe approximate the contrast. The text, tile spacing, finish and plaque dimensions remain estimates.

The four roof faces share the estate's existing tile texture with constant course spacing. Six flat quads replace the box that represented the plaque. The linked camera held at 1,683,053 triangles in 380 calls on desktop Chromium and 926,090 in 368 calls on compact WebKit. The pool module grew by 340 bytes gzipped. The [landing test](../tests/kangyi-foot.cjs) covered 182.40 m by the villas and 86.59 m outside the pool on each profile. The enclosed deck remains behind the original barrier.
