# The western lookout clearing

From [the dropped kerb on 环湖西路](../index.html#westbank), follow the pale paving east towards the red roof. The [road tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427185) and [adjoining clearing](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427186) in Esri World Imagery show the approach spreading into a fan between darker trees. See [the shoreline fit](lake-walk.md) for the estimated outline.

The previous shading used the same number of stone courses at both edges. As those courses widened, the darker band spread across the opening. The [model](../lake-approach.js) now measures the shaded margin from each side, fading to the pale central paving over an estimated 1.15 m. The exact shade, colours and inlay widths are interpretations. The imagery cannot resolve individual stones or fixtures.

Each of 98 cross sections shares 15 paving vertices, with separate colours for the stone inlays. Across the approach this removes 5,114 vertices, saving 163,648 bytes of vertex attributes before packing. Floor sampling drops from 9,012 to 2,922 calls. The source module adds 135 bytes gzipped. The 6,136 triangles retain the same positions and diagonals in each material.

The [geometry checks](../tests/lake-approach.test.mjs) cover the joints, shade and orientation. Desktop Chromium and mobile WebKit each walked from the west entrance to (281.72, 768) and back, travelling 76.75 m with a maximum vertical step of 2.39 cm.
