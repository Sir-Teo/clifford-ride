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

## The plain below the hills

The colour on the outer plain comes from [ESA WorldCover 2021 v200](https://doi.org/10.5281/zenodo.7254221). © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. The [licence](https://esa-worldcover.org/en/data-access) is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The [land-cover extractor](../tools/landcover_data.py) reads the section of N21E111 around Qifu. It samples sixteen points at 10 m intervals per square, keeps the most frequent land-cover class and breaks ties in favour of the lower code. The resulting [512 by 512 grid](../data/landcover.js) covers 20.48 km on a side. Rows run north to south. Each byte holds the western cell first in its high four bits. The colours are estimates for hazy air. The same ray projected onto an 8 m plain samples the same colour on the sky, the ridge skirts and the base plane. This avoids a sharp line at the 9 km clipping distance. The coverage also tints the hill surfaces. Both summits mentioned above lie in tree cover.

The [outer districts](../outer-districts.js) use the [2018 GHS-BUILT-H R2023A estimates](https://doi.org/10.2905/85005901-3a49-48dd-9d19-6261354f56fe) by M. Pesaresi and P. Politis, European Commission Joint Research Centre (2023), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). GHSL global building height estimates (GHS-BUILT-H) were accessed on 2026-12-26 through the [AWS Open Data Registry](https://registry.opendata.aws/ghs-built-h/).

The [height extractor](../tools/outer_heights.py) uses the World Mollweide grid. It samples the centre of each 100 m square in a 20 km window and stores gross height in quarter metres and net height in half metres. The [two values per cell](../data/outer-heights.js) estimate building volume per unit ground area and mean height over the built area. Their ratio estimates the fraction of ground occupied. The renderer uses 19,118 cells outside the street map with a nonzero gross height, net height of at least 2 m and centres within 9.8 km of the origin. A single instanced draw gives these groups depth as the camera moves.

Each silhouette represents an average across a hectare. The proportions, placement inside the square, 7 m base elevation, facade bands and colours are approximations. These masses do not describe individual addresses or reflect changes since 2018. They stay out of the route graph, the street map and the building count. At street level the layer fades below the plain. No extra imagery requests are made in the browser.

Regenerate both layers with Python 3, NumPy and Pillow. The extractors read HTTP byte ranges and cache only the relevant pieces of the global source files.

```sh
python3 -B tools/landcover_data.py /tmp/qifu-cover data/landcover.js
python3 -B tools/outer_heights.py /tmp/qifu-cover data/outer-heights.js
```

## Checking the skyline

The grid ends in a one-sample skirt at 9 m above the elevation datum. The slopes turn with the sun and lose contrast as rain increases. At high map altitudes the mesh disappears completely. It shares one draw call and does not cast shadows into the playable district.

In the 1280 × 960 southward school view, the summit projects to about (914, 454). This checks the alignment between the DEM and camera. It does not verify an exact flight position. Run `node --test tests/ridges.test.mjs tests/xueyuan-grade.test.mjs` to check the mesh, the projection and the references around the track.

## Behind the divider on 金山大道西

[Look northeast from the roadway](../index.html#survey/813/-1780/37/0/27/2.1). The bookmark uses the narrowest supported field of view (27°). The shader test below uses 15° to magnify the overlap. With the camera 9.2 m above the elevation datum, a saddle 1.06 km away hides the base of the next slope, 3.18 km away. Applying haze separately by absolute elevation made the nearer saddle almost sky-coloured and cut a sharp line under the taller hill. For low viewpoints the haze now uses the angle above the 9 m skirt, scaled to a reference distance of 1.96 km. It blends back to height-based haze between 11 and 42 m of camera elevation. These are rendering choices. All 12,574 terrain samples retain their original heights.

With the source tree served locally, `node tests/ridges.cjs` renders the actual hill shader in clear weather and rain, then measures contrast across the overlap and down to the base.
