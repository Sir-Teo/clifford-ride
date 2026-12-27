# Villa streets on phones and in compact mode

The compact setting now follows the same site plans as the full scene on the seven rides below. The [frontage matcher](../compact-frontages.js) checks each outline to the centimetre precision of the export. A changed outline keeps its generic walls until the two plans coincide. The detailed houses on 十八街 remain separate.

| Start | What to look for | Evidence and limits |
| --- | --- | --- |
| `?quality=compact#aqu` | The two generations of street signs, glass blocks beside paired gates, and mirrored arches | [福祥 streets](aqu-evidence.md) and [north and south roof surveys](../terrace-roofs.js) |
| `#bqu` | Breaks between houses and longer terraces, with the older green sign on 福临十一街 | [B区 gallery, aerial and floor plans](bqu-evidence.md) |
| `#cqu` | Paired upper arches north of the southern five strips. Those last strips have the arch one floor lower. Pitched roof repairs and coloured covers interrupt the clay and concrete. | [Photographs of 十一街 and 二十二街](cqu-evidence.md) and [terrace survey](cqu-terraces.md) |
| `#equ` | Individual steps meet the entrances on the slope. Trees stand clear of the short driveways, with lower iron fences beside the stair openings. | [E区 and 翠湖居](equ-evidence.md) |
| `#ride9` | The single gates of the detached villas face paired gates across the street. | [Bilibili preview and overhead comparison](garden-terraces.md) |
| `#hujing` | Smoked garden screens and separate gates at each shared stair. Roof patches have measured extents. | [Lake View](hujing-evidence.md) and [survey of 732 roof halves](hujing-survey.md) |
| `#haojing` | The paired red rings under the bike continue along the street. Garage ramps rise beside separate steps. Bowed balcony fronts on the east face the straighter terraces on the west. | [Kfang photographs and Andy’s aerial](hupan.md) |

Gate ornament, glazing, awning frequency, planting and vehicle choices are illustrative. The compact version renders the ironwork as holes in textured panels and uses flat patches for rooftop covers. A high oblique view can reveal the simplified backs, and some clearances and landings differ from the full reconstruction. No new source photographs or map tiles are distributed.

## How to check

Run `node --test tests/compact-blocks.test.mjs tests/compact-frontages.test.mjs`. The second test file runs the complete exported map with the fitted sites. The building batches stay below 350,000 vertices and 3 MiB of base texture data, including 2,937 gates and 78 garages. The new details occupy the upper quarter of the existing home texture. [Paved approaches and plantings](../compact-streets.js) use the street and vehicle systems separately, including the existing 512 × 512 patterned road texture on 豪景西路. These limits cover building batches only.
