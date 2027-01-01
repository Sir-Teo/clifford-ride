# 倚湖湾 16座 driveway mirrors

[Stand beside the garage mirror](../index.html#survey/648.05/729.48/247/10/44/1.68). In the 2 May 2017 [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601287069B&from=PC), a red hood reaches forward over the glass. The [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601287069B&from=PC) shows a much narrower edge below it. The [mirror by the school fork](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021602452749B&from=PC) has a similar outline and more pale road in view.

The two mirrors use a 29 mm red border around an estimated 798 mm glass diameter. The hood extends 149 mm beyond the inner rim at its highest point. Those dimensions and the slight green tint at the garage are estimates. The existing metal surface picks up the sky. Vehicles, trees and buildings do not appear as live reflections.

The [mesh test](../tests/yihu-mirror.test.mjs) verifies the shared edge positions at both bearings, the spherical profile and visor clearance. Reusing the rim vertices under each hood reduced each mirror from 119 vertices to 110 at the same 134 triangles. The minified module grew by 67 bytes under gzip -9. No new texture, material or reflection pass is needed.

Desktop Chromium and mobile WebKit completed the [128.01 m driveway and ramp walk](../tests/yihu-link-walk.cjs) with a maximum step of 4.86 cm and no WebGL errors.
