# Surfaces

The roads, footways, lawns, plaster, roofs and camphor trunks use photographed
materials at their full scanned size. The ride fetches and decodes only the
parts on screen.

## Sources

All scans are from [Poly Haven](https://polyhaven.com) under
[CC0](https://polyhaven.com/license). The ride already used 1K copies of these
seven. Correlation with the source pictures confirmed each match, so the
surfaces keep their familiar look and scale.

| Surface in the ride | Scan | Size | Scan width |
| --- | --- | --- | --- |
| Concrete lanes, 学院路 | [asphalt_04](https://polyhaven.com/a/asphalt_04) | 8K | 4.04 m |
| Asphalt roads | [clean_asphalt](https://polyhaven.com/a/clean_asphalt) | 4K | 2.1 m |
| Footways | [rectangular_paving](https://polyhaven.com/a/rectangular_paving) | 4K | 2 m |
| Plaster, kerbs, façade relief | [white_plaster_02](https://polyhaven.com/a/white_plaster_02) | 4K | 1 m |
| Lawns | [leafy_grass](https://polyhaven.com/a/leafy_grass) | 4K | 2 m |
| Clay roofs | [clay_roof_tiles_03](https://polyhaven.com/a/clay_roof_tiles_03) | 4K | 2.6 m |
| Trunks | [japanese_camphor_bark](https://polyhaven.com/a/japanese_camphor_bark) | 4K | 1.8 m |

Quixel Megascans are not used. They need an Epic account, and their licence
does not allow the files to sit in a public repository.

The scans show the right kind of material. They were not photographed in
Clifford Estates. Colours, slab sizes, wear and joints follow the filmed
evidence as before, and are drawn over the scans.

## Compression

Colour, height, slope, roughness and occlusion of a scan are stored together,
after [Random-Access Neural Compression of Material Textures](https://research.nvidia.com/labs/rtr/neural_texture_compression/)
(Vaidyanathan and others, 2023). Each mip level is two grids of 4-bit latents.
Two small networks per surface turn the latents around a texel into its eight
values. Every 128 texel page decodes on its own.

[train.py](../tools/ntc/train.py) writes the files and
[library.sh](../tools/ntc/library.sh) holds the settings of each surface. The
quality of every level is stored in the header of its file.

The decoder runs in a WebGL2 fragment shader, once for each page, and not once
for each pixel on screen. The result is an ordinary filtered texture, so phones
without matrix hardware can use it.

## Paging

- [page-feedback.js](../page-feedback.js) draws the scanned surfaces at an
  eighth of the size every few frames. Each pixel names a surface, level and
  page. Walls in front hide the pages behind them. The answer comes back
  without waiting for the GPU.
- [neural-pages.js](../neural-pages.js) fetches the latents with range
  requests, decodes missing pages into two fixed sheets and keeps a table of
  where each page is. A page on its way shows the next coarser level. If a view
  needs more pages than fit, every surface gets slightly softer.
- The sheets take 32 MB on a computer and 12 MB on a phone, whatever the number
  of surfaces.

WebGL2 cannot let the GPU issue its own draws. Visibility is therefore found on
the GPU and read back a few frames later. [hiz.js](../hiz.js) does the same for
hidden buildings.

## Shading

[scan-shading.js](../scan-shading.js) adds the following to the existing
materials:

- Hexagonal cells turn and shift the scan, so lawns and roads do not repeat.
  Paving swaps whole slabs and keeps its joints.
- Cells and mip levels are picked at random per pixel, at the cost of one
  sample. [temporal.js](../temporal.js) blends them over time.
- Relief is traced with a random start within 15 m. A second trace towards the
  sun lets slabs, tiles and blades shade each other.
- Occlusion narrows the sun and the reflections that reach small hollows.
- Closer than one scanned texel, grains drawn by formula continue the surface.

[surface-level.js](../surface-level.js) ([render quality](render-quality.md)) reduces this work before the picture
loses resolution. `?surface=0` uses the earlier 1K pictures. They also take
over if the files or the GPU are not suitable.
