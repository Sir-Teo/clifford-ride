# Window planters and outdoor cooling units

The near view uses the existing window and air conditioner placements from the facade textures. All four models in [fittings.js](../fittings.js) share the placement rules and visibility ranges already used by the ride. No new fixtures were assigned to individual homes.

## What informed the models

- [Guangzhou's forestry and landscaping bureau](https://lyylj.gz.gov.cn/zhzx/bmdt/content/post_9881489.html) suggested bougainvillea among the perennial plants for window and balcony planting in Liwan in September 2024. The small magenta bracts are a regional detail. The choice of pots, planting patterns and colours at Clifford Estates is illustrative.
- [Guangzhou's guide to retrofitting older housing](https://www.gz.gov.cn/550590033/2.2/201808/2c367695f0b84d8ea8aa367561c9c158/files/74ab3a190e4e40f28b33c0cfd4ecc3f7.pdf#page=184) discusses wall-mounted outdoor units, metal frames and their relationship to windows. Two vertical rails now reach the facade behind each unit. The size of the casing follows the [Daikin RC60NV14 data sheet](https://www.daikin-bim-library.daikin.com/DKG-BIMDOWNLOAD/en/item/detail?categoryID=1350000&id=33920000&parentCategoryId=1330000&type=category). The 845 × 595 × 300 mm envelope provides a scale reference. Brand, fan shape, bracket details and placement at any particular address remain unknown.
- The game retains projecting grilles as an interpretation of older street scenes. [Guangzhou's urban management office](https://cg.gz.gov.cn/zmhd/alxd/content/post_10303980.html) explains the restrictions on projecting security fixtures in updated construction. The game geometry should never serve as an installation guide.

## Geometry checks

The 170 mm sill starts 5 mm from the wall. The grille starts 20 mm from the wall, so its shelf starts 155 mm into the grille. The tapered pots stand on that shelf and clear the bars. The condenser keeps its real-world scale as the surrounding window sizes vary. The propeller sits behind two layers of wires. Its blades remain still.

| Instanced model | Previous triangles | Current triangles |
| --- | ---: | ---: |
| Window surround | 40 | 40 |
| Bare grille | 358 | 290 |
| Planted grille | 448 | 444 |
| Condenser and brackets | 196 | 186 |

The grille uprights omit caps hidden inside the rails or stonework. The fan guard uses thin faces. Each model still uses one material. Run `node --test tests/fittings.test.mjs tests/frontages.test.mjs` to check winding, normals, deterministic geometry, limits, sill clearance, attachment and scale.
