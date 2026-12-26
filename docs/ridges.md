# The hills beyond Qifu

[Look south along 学院路](https://teozeng.dev/clifford-ride/#schoolside). In the supplied aerial the horizon rises again beyond the red roofs. The [elevation samples](../data/ridges.js) include a 175 m summit about 6.8 km south-southwest of this camera, near game coordinates (−1845, 5895). The higher 210 m summit at (−2700, 1935) is much farther to the right. Changing the viewing position changes their separation.

## Evidence

[Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) supply the elevations. The nine level 12 Terrarium tiles span columns 3336–3338 and rows 1778–1780. The source headers on the [central tile](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3337/1779.png) list SRTM N22E113 and GMTED 10N090E. The [northern row](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/3337/1778.png) also lists N23E113. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. See [source resolution](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md) and [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

## Rebuild

Run the following from the repository root with Python 3, NumPy and Pillow. The first run downloads missing tiles into the specified cache. The game reads the generated JavaScript module locally.

```sh
python3 -B tools/ridge_data.py /tmp/qifu-terrarium-12 data/ridges.js
```

The [extractor](../tools/ridge_data.py) uses the [street map's projection](../tools/prep.py). It interpolates the four surrounding pixel centres on a 45 m grid, then rounds heights to whole metres. It keeps samples outside the street map within 10.5 km of the origin and above 20 m. A patch connected along grid edges must reach 40 m or cover at least 36 samples. This removes small isolated rises in the lowlands.

Each row stores a signed north–south index, a signed starting east–west index and consecutive heights running east. Multiply both indices by 45 m to obtain z and x. Positive z points south. The current module contains 12,574 samples in 1,498 runs.

The measured grid supports the broad ridgelines. Local outcrops, tree heights and the current extent of development on the hills remain uncertain. The [renderer](../ridges.js) estimates the colours and atmospheric haze and extends the edges of each patch below the visible slope. The extra mesh leaves riding elevations and road grades unchanged.

## Checking the skyline

The grid ends in a one-sample skirt at 9 m above the elevation datum. Both the sky and the slopes use the same lowland haze, so the ends of individual patches fade out without a vertical wall of colour. The slopes turn with the sun and lose contrast as rain increases. At high map altitudes the mesh disappears completely. It shares one draw call and does not cast shadows into the playable district.

In the 1280 × 960 southward school view, the summit projects to about (914, 454). This checks the alignment between the DEM and camera. It does not verify an exact flight position. Run `node --test tests/ridges.test.mjs tests/xueyuan-grade.test.mjs` to check the mesh, the projection and the references around the track.
