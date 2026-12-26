# Shiguanglu entrance glazing

Look along the sides of [entrances A, B and C](shiguanglu.md) on 市广路. A red band with white diamonds runs between the uprights. Two narrow white stripes frame the band so the panes remain easy to spot against a dark background. The bands step up with the terrain behind entrance A and stay below the next steel rail.

[Guangzhou’s municipal accessibility regulations, Article 10(5), page 5](https://www.gz.gov.cn/attachment/7/7407/7407826/7954812.pdf#page=5) call for warning signs, signals or indicators at glass walls and doors in public buildings and transport facilities. The colours, pattern, height and spacing are artistic choices for the game. The actual markings at Shiguanglu have not been verified.

[The geometry](../landmarks.js) adds 26 triangles per pane across 30 panes, all in the existing metal batches. It adds no collision surfaces, textures or random choices. Run `node --test tests/metro*.test.mjs` to check the mapped entrances, frame clearance, terrain clearance and outward-facing triangles.
