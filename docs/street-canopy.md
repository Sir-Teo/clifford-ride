# Roadside trees and the closed canopy

The [May 2017 street views](cqu-evidence.md) show the same things on most roads in the estate. Trees stand about ten metres tall on a narrow verge, fork two or three metres up, and lean out over the lane. The leaves begin about four metres above the road. On the small streets both rows nearly meet.

## Evidence

Each row gives one camera position on the map. Look for the stop ID on Baidu Maps as in the [C区 survey](cqu-evidence.md).

| Stop | Place | What to look for |
| --- | --- | --- |
| `09004800011705030930234409B` | 学院路 (234, −375) | A broad dark fig over the parked cars to the east, a close row of mangoes along the villa fence |
| `09004800011705030930535759B` | 学院路 (235, −180) | The two rows meet over the western lane |
| `09004800121705021609071799B` | 福荫路 (417, −82) | A continuous roof of leaves beside the school, thin leaning trunks against the gables |
| `09004800121705021610363409B` | 福荫路 (415, −403) | Dense upright heads in front of the houses |
| `09004800121705021546155549B` | 福华路 (602, −324) | Trunks bent 15 to 20 degrees away from a blank gable |
| `09004800121705021631202899B`, `…1442489B` | 第九街 | Open, forked heads over the lane, clear of the terraces |
| `09004800121705021615577719B` | 第五街 | The same, with sky left between some trees |
| `09004800011705030940488009B` | 绿怡十六街 | Paler new leaves on the outside of darker heads |
| `09004800011705030952558999B` | 绿怡南路 | Separate trees on one side, a dark continuous row ahead |
| `09004800121705021606176679B` | 环湖西路 | A shaded grove beside the lake |

Species are judged from the outline, the bark and the leaf size in those pictures. They were not checked on site. The upright mangoes stand for 福荫路, 福华路 and the villa side of 学院路. The broad kind stands for the camphors and figs elsewhere. One tree in seven is a stranger to its row.

## Shape

[`street-trees.js`](../street-trees.js) places the last twigs on an outline for each kind. One side of the outline is heavier, and the skirt rises and falls by about a metre. A cluster or two is missing, so a bare limb and the sky show inside. Each kind has a full form and a more open one. The branches still start from the same forks, so every detail level has one skeleton.

Young trees on the verges always take the open form. A tree counts as young when its scale is under 0.75 and no site file has stretched it.

[`models.js`](../models.js) points the shoots outward and up, and only their ends droop. Two sprays in three lie like tiles on that slope. The third follows its own shoot and breaks the edge. A spray seen along its own plane fades out, because it only smears there. The sheets have dark hearts and light tips in tufts of different tone, which still show at the width of a street. [`distance-canopy.js`](../distance-canopy.js) keeps the clusters apart in the far outline too.

## Colour

The circles were taken under an overcast sky, so compare the leaves with the white walls in the same picture. Foliage there has a hue of 73 to 84 degrees and is dark and slightly olive. In the game it measures 84 to 92 degrees by day, where it was 99 to 109 before, at about the same brightness. The blue sky in the game probably explains part of the rest.

## Lean and spread

[`street-canopy.js`](../street-canopy.js) sizes a tree within 5.5 m of a kerb when no site file has measured it. It also takes the trees that a site file had squeezed thin to keep them off a wall. Measured trees keep their size. So do trees in gardens and courts.

- The crown moves over the lane first, by up to 17 degrees. Only then does it get narrower across the road. It keeps its full width along the road.
- The leaves may brush a wall by 0.3 m. The gap is measured behind the tree and beside it.
- The move is a shear. The foot stays on the surveyed spot, where the walker and the cars meet it.
- On the C区 streets the surveyed height still sets which trees are taller and wider. See [the cover seen from the air](cqu-canopy.md).

Exact heights, the lean of each tree and the gaps are inferred.

## Cost

Measured at the twelve stops against the commit before, four views each. In full mode draw calls change by less than 1.5 percent at any stop, triangles by 2.9 percent at most, and textures settle at the same number. In compact mode triangles change by 0.3 percent at most and the texture count is equal. Let the page load all its streets before you measure. The first stop reads low until then.

## Check

Compare the stops above in both modes, by day, at sunset and at night. Walk along 第九街 and look up. Then run:

```
node --test tests/street-canopy.test.mjs tests/street-trees.test.mjs tests/distance-canopy.test.mjs tests/cqu-canopy.test.mjs
```

The tests check that the foot stays in place, that the lean points at the road, that a crown stays within 0.3 m of a gable line, and that the skirt goes round the whole tree. [`garden-plates`](../tests/garden-plates.test.mjs), [`luyi-laneway`](../tests/luyi-laneway.test.mjs) and [`hujing-north-plants`](../tests/hujing-north-plants.test.mjs) hold trees turned by hand to clear a wall or a gate plate. Turn those again whenever the forks change.
