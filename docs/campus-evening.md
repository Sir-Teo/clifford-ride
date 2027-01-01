# The school grounds in the evening

Walk from [Gate 1](https://teozeng.dev/clifford-ride/?time=night#campus/gate) past the flag to the [main plaza](https://teozeng.dev/clifford-ride/?time=night#campus/courtyard), then along the [covered walk](https://teozeng.dev/clifford-ride/?time=night#campus/arcade), to the [pool](https://teozeng.dev/clifford-ride/?time=night#campus/pool) and the [International Building](https://teozeng.dev/clifford-ride/?time=night#campus/international).

## Seen in the sources

- Round fittings under the eave of Gate 1, both elementary porches, Administration and the west arcade. The paired three-strip fittings outside the International Building.
- The tubes along the secondary courtyard galleries and the floodlights at the pool and on the sports deck.
- The flag crossing the Administration entrance in the [CA film at 00:04–00:07](https://www.bilibili.com/video/BV1ft411Q7r5/?t=4).
- Ten round clipped shrubs in red pots, with foliage covering the rims.

These films were shot in daylight. None shows the grounds at night.

## Inferred

- Which lamps are on, their colour and brightness, and every pool of light on the paving.
- Recessed lamps in the gate ceiling, under the pergola beams and below the long International fascia. Low strips in the lawn coping. Ground spots at the palms, the flag and the broad trees. Bulkhead lamps above the bus walk.
- Underwater lamps along both long walls of the pool.
- The flag is down at night, following the usual practice. Its size and motion are estimates.
- Students walking to evening study, the moths at one Gate 1 lamp and the damp tiles beside the pots.

## How it is drawn

[The fittings](../campus-evening.js) are a list. The same list makes the visible lenses and the pools on the [school light map](../campus-light.js), so each pool has a source. Walls and columns already used for collision cast soft shadows in the map. When drawing, the map gives a direction back to the nearest lamp, which shades columns and foliage. Glazed tile reflects the lamps above it. The map has not grown, and there are no new textures or point lights.

The lenses, flag, damp tiles and moths are four meshes with fewer than 1,900 triangles. They are hidden away from the school. With reduced motion there are no moths and the flag holds still.
