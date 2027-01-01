# Swimming pool · 游泳池

[Walk onto the south deck](https://teozeng.dev/clifford-ride/#campus/pool) or [look across from the stand](https://teozeng.dev/clifford-ride/#survey/383/-235.71/270/-12/61/6.54). The [CA film at 01:39.53–01:39.87](https://www.bilibili.com/video/BV1ft411Q7r5/?t=99) shows the T marks, white starting platforms and dark strip beside the stand. The [school gallery from above](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ic3e5f3991e434a2e/version/1789630139/image.jpg) distinguishes the two wide side margins from the eight marked lanes.

The [March 2025 Open Day photograph](https://q3.itc.cn/images01/20250304/aac14e7b7e4d439081b7a174efcf2571.jpeg) in the [programme](https://www.sohu.com/a/866681099_121293471) shows both dark blue edges, open steel grips and numbers descending towards the stand. [Look past block 7](https://teozeng.dev/clifford-ride/#survey/352.2/-208.84/7/-13/63/1.42). Each block has a sloping top, numbers on three faces and two narrow supports returning to a flared pedestal.

The [reverse gallery view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/id483b4e696d9815f/version/1789630139/image.jpg) shows almost still water. The [school archive](https://cliffordschool.org/wp-content/uploads/2023/02/outdoor-swimming-pool-clifford-international-school-panyu-guangzhou-china.jpg) shows short ripples by the [ladder](https://teozeng.dev/clifford-ride/#survey/344.41/-239.85/136/-11/58/1.85), where a smaller pair of rails drops into the water. The model uses the existing moving water texture for the ripples and varies the apparent width of the submerged wall with viewing angle. The wall depth, tile size, platform dimensions, ladder positions and numbering at the far end are estimates. See [sports grounds](school-sports.md) for the pool placement.

Run `node --test tests/school-pool-water.test.mjs tests/academy-site.test.mjs tests/compact-grounds.test.mjs` to check the grip and ladder joints, lane numbers, deck access and pool boundaries. The water, coping, platforms and ladders use 6,922 triangles in compact mode and 7,402 in full. The stand and deck are counted separately.

## Tile and drain sampling

The [CIS archive](https://cliffordschool.org/wp-content/uploads/2023/02/outdoor-swimming-pool-clifford-international-school-panyu-guangzhou-china.jpg) shows the paired rose courses running out from the blue edge by the ladder. Compare the three [CA views](https://www.bilibili.com/video/BV1ft411Q7r5/?t=99) at 01:39.40, 01:39.65 and 01:39.90 for the lane ends and the relative widths of the side margins. Individual grate openings and tile dimensions are estimates.

At three pixels per metre, the compact deck has only 0.39 pixels per grate opening and divider. Two strips now represent the average slot coverage, retaining the paired rose courses beneath them. This cuts the one-time deck paint from 1,210 to 392 rectangle fills. Full mode keeps the individual slots.

The pool floor still has 100 by 200 tiles. Full mode uses exactly three texels per tile, keeping the joints evenly spaced and cutting the base RGBA image from 2,097,152 to 720,000 bytes. Compact keeps its 128 by 256 image. The dark T marks and lane lines remain in the water shader.

## Poolside observation chairs

In the overhead school gallery view linked above, two folded dark blue shades stand between the water and the turquoise rail. The March 2025 Open Day view also shows a pale open shade. The adjacent CA frames at 01:39.53 and 01:39.73 confirm the deck beside the stepped stand. The footage cannot resolve the folds. Their count, depth, alternating blue tones and the chair spacing are estimates.

The two folded shades now use a continuous pleated surface with a raised hem between the tips. Including their caps, the pair uses 128 triangles in full mode and 120 in compact, down from 464 and 432 respectively. They share the open shade's trim and use no new textures. The [stand tests](../tests/school-pool-stand.test.mjs) check the seams, the hem profile and passage beside both chairs.

## Diamond grilles on the top landing

[Look east from the top row](../index.html#survey/384.18/-241.28/113/-11/48/6.38). The [deck photograph](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/id483b4e696d9815f/version/1789630139/image.jpg) shows turquoise diamonds reaching the white panels. Look just below the thin poles in the [CIS archive](https://cliffordschool.org/wp-content/uploads/2023/02/outdoor-swimming-pool-clifford-international-school-panyu-guangzhou-china.jpg) for the darker upper rails. The [CA flight](https://www.bilibili.com/video/BV1ft411Q7r5/?t=99) at 01:39.46 and 01:39.66 gives the spacing of the four openings. The March 2025 Open Day image shows the lower pool rail. It does not resolve the grille pattern.

The model estimates a 20 cm diamond pitch with the two sets of diagonals 16 mm apart. Each strip meets a horizontal rail or a jamb. Across the four openings, the diagonals use 160 triangles in the existing metal batch, down from 672. The source module grew 160 bytes under gzip -9. The [stand tests](../tests/school-pool-stand.test.mjs) check the joins and the width of the top passage. Desktop Chrome and mobile WebKit completed the loop down the north stairs, up the south stairs and back along the top landing.

## Pool light masts

[Look up across the north end](../index.html#survey/355/-252/74/28/27/1.7). The near mast in the [elevated school gallery photograph](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ic3e5f3991e434a2e/version/1789630139/image.jpg) has three slim crossbars above the climbing pegs. The CIS archive shows bulkier lamps. The March 2025 Open Day view with the school account mark and the adjacent CA frames at 01:39.53 and 01:39.87 help place the masts beside the stand but leave the fittings indistinct.

Both masts use the gallery silhouette. The 2.82 m span, 1.55 m spacing and angle of the paired recessed lights are estimates. Each lens uses one face backed by the arm and shares the sports grounds' night material. Across both mast heads this reduces 240 triangles to 96 in both profiles. The module grew by 99 bytes with gzip -9. The [stand tests](../tests/school-pool-stand.test.mjs) check lens placement and aim. Desktop Chromium and touch WebKit completed the pool perimeter past both unchanged bases with no height jumps.
