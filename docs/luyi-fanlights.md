# 绿怡居 entrance fanlights

At [the 十街 porch](../index.html#survey/-103.8/-216.42/176/14/40/2.32), switch to night and look below the triangular pediment. The [closer Jiwu view](https://img13.jiwu.com/xqablum/20/201805/015/158389_m.jpg) shows a dark arch above the lintel between square piers. The [higher view](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) shows another example under the tiled porch. The [site interpretation](luyi-site.md) places 322 outer arches across 348 inner doors. The glazing, exact locations and night lighting are inferred.

Previously four strips each repeated the entire illuminated lobby, including doors, lights and floor. Each fanlight now samples one continuous area above the door in the [existing lobby texture](../tower-entry.js). Compact keeps its unlit glass. The sill, arch, paving and obstacles stay in place.

The nine points along each arch make seven triangles, removing the former zero-area triangle at the crown. This saves 2,254 vertices and 322 triangles across the site. The minified module grew 32 bytes gzipped. The linked night view retained 560 desktop and 177 mobile draw calls. The [geometry test](../tests/luyi-doors.test.mjs) checks the projection and winding, including enlarged shared entrances.
