# Paired hoods on the A区 and B区 terraces

[Look north on 福临十一街](../index.html#survey/710.71/-210.35/0/14/60/1.68) in compact quality. A [B区 street photograph](https://imgs.soufunimg.com/viewimage/house/2011_11/15/gz/1321341917959_000/1400x1050.jpg?t=1) shows one terracotta canopy covering mirrored doors below two air conditioners. The [view across A区](https://image1.ljcdn.com/hdic-resblock/2945b427-8d01-434e-9457-8e8847f660fe.jpg) shows separate roof finishes and dividing walls. The main roof slopes keep independent tile colours and normals.

The hood spans both entries on 104 modelled pairs where the adjoining house is present and the level difference is under 12 cm. This threshold and the 61 cm projection are estimates. The photo establishes the arrangement without identifying each plot. The compact hoods reuse the existing sloped face with two texture repeats. The full profile retains its own door and grille geometry.

The [geometry checks](../tests/bqu-compact.test.mjs) cover 1,773 houses. Sharing the centre of each mirrored pair of upper arches on 92 wider homes saves 184 vertices. The triangles, material batches and texture count stay unchanged. The minified module grew by 147 gzip bytes. The [gate walk](../tests/ab-gate-walk.cjs) covered 133.73 m in desktop Chromium and mobile WebKit with a maximum step of 2.08 cm.
