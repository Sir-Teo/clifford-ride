# Worn zebra crossings

The 237 standard crossings and the paired crossings at [名望天下](mingwang.md) and [迎福路](office.md) use the same bar dimensions and spacing. The 2,016 white bars measure 3.20 × 0.45 m with a 0.95 m pitch. The game retains its original dimensions, including the clearance around pedestrians and parked cars. The [tactile strips](tactile.md) use the same crossing list.

Guangzhou’s [urban traffic facilities guide, page 79](https://jtj.gz.gov.cn/attachment/7/7350/7350875/8914124.pdf#page=79) recommends reflective thermoplastic road markings. A [local project description, page 18](https://sthjj.gz.gov.cn/attachment/7/7875/7875156/9104826.pdf#page=18) specifies solid white crossing bars. These inform the paint appearance. Stripe wear, lane tracks and crossing locations are illustrative. The renderer uses ordinary rough surface lighting without simulating retroreflective beads.

## Rendering

[The paint generator](../zebra-paint.js) clips the actual road and lane triangles to each bar before the static batches upload. The new vertices inherit elevations by interpolation. At junctions, overlapping triangles can each carry a copy of the same paint pattern. The 14 mm rendering offset keeps the markings above the other road decals.

One 512 × 512 texture contains eight different samples of worn paint. A local seed changes their order and orientation at each crossing. The atlas leaves holes through which the underlying pavement shows, concentrated at edges. Darker lengthwise streaks and broad tyre tracks break up the surface. The paint shares the street lighting and receives shadows.

A single spatially sorted mesh holds 16,761 triangles, replacing 4,044 triangles in the general paint batches. It adds at most one draw per view and casts no shadows. No traffic or collision geometry changes.

## Verification

```sh
node --test tests/zebra-paint.test.mjs tests/tactile.test.mjs tests/street-lighting.test.mjs
CHROMIUM_PATH=/usr/bin/chromium node tests/street-lighting.cjs
```

The Node check casts vertical rays through 16,753 painted triangle centres on the current map, omitting tiny slivers below 1 mm². All samples hit asphalt at the intended offset within 0.01 mm. Reconstructing the former two-triangle bars at those same points puts 81 samples below the supporting asphalt. This measures the generated geometry, independent of camera position, occlusion and depth-buffer precision.
