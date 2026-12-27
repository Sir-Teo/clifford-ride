# Tree detail at bicycle height

On the [Kornville climb](../index.html#kornville), look up from the foot of the large tree by the first gate. The flared base tapers into a curving stem. A cut branch leaves a raised rim and a small lighter face. [千色园](../index.html#parkride) and [十八街](../index.html#ride18) show the darker bark and overlapping canopies from below. The palms on the [first bend at 天湖居](../index.html#tianhu) have fan-shaped leaves with a skirt of older, drooping fronds.

## References and estimates

- The [福祥十一街 corner](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/ef3c5efb-da45-432e-ba3b-f941bf8f0283/1400x1050.jpg?t=1) shows broad flared roots, changes in bark colour and cut branches at several heights. The [绿怡居 lane](https://image1.ljcdn.com/hdic-resblock/6177de24-32e2-421c-afe9-efc76d0a4c2a.jpg) includes regrowth at a low fork and light and dark crowns on the same street. The [Kornville photograph](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg) shows the row beside the walled entrances. Exact branch shapes and pruning histories are unknown.
- In the [supplied photographs](photo-views.md), 2 shows a dark trunk emerging from fine ground cover, 4 shows a mix of light and dark foliage above the sculptures, and 5 shows curved, branching stems beside the winding path. The model keeps the original planting positions, fork locations and photo cameras.
- The [view past the Horizon sign](https://imgs.soufunimg.com/viewimage/house/2011_11/22/gz/1321943275400_000/1400x1050.jpg?t=1) shows shorter fan palms with rough, dark trunks, more upright leaves at the top and a shaded skirt of lower fronds. [The pool garden](https://img3.soufunimg.com/viewimage/agents/2013_11/22/M08/08/F6/wKgFr1KO982Id0UUAAKhU4SvoP0AAOARwJdqroAAqFr130/1400x1050.jpg?t=1) also contains palms with longer, narrower leaves. The game applies the fan profile to nine existing planting points along the first 54 m of the [north drive](shore-evidence.md). This assignment, the exact species, height and number of leaves are estimates. The reference photos predate the game and may differ from current planting.

## Rendering and checks

The [broadleaf builder](../street-trees.js) keeps the centre lines of the main branches in all three levels of detail. Within 21 m in compact mode, the trunk has eight sides, a separate root flare, rounded shoulders and a cut branch collar. This near mesh uses at most 450 triangles for the wood. The full ride allows 960 and retains smaller twigs. Farther out, both profiles use the same intermediate bark mesh with at most 220 triangles.

[The tree materials](../models.js) use the existing Poly Haven bark texture with fine fissures and mottling. A normal map derived from that surface replaces the old independent bump texture. The two textures shift together at each planting point. Leaf colour varies by shoot and stays consistent when the canopy changes detail. The [ground shader](turf.md) adds shade at the planted roots.

The nine Horizon palms share a fan texture, trunk texture and two mesh pairs. The aerial map reuses the lighter pair to keep the silhouette. The two small textures together occupy 512 KiB of canvas pixels. Removing the previous 256 × 512 bark bump canvas offsets that allocation. The compact bark normal texture uses a further 256 KiB before mipmaps.

Run `node --test tests/{street-trees,distance-canopy,schoolfield-trees,cqu-canopy,qianse,park-walk,luyi-laneway,garden-lane,shore*}.test.mjs` for branch connectivity, clearance, triangle budgets and the palm row. Use `node tests/device.cjs` to check the mobile canvas budget, night lighting and graphics recovery.
