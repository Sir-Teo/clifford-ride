# Northern halls and western courts at 祈福新邨学校

[estates-wings.js](../estates-wings.js) contributes seven building footprints to the campus overlay. Three replace the earlier boxes and four fill gaps. The overlay checks the earlier hall records and road 243 before it draws. It leaves the source records and building indices intact.

## Reading the aerial

The [northwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227763/427171), [northeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227763/427173) and [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427171) tiles of Esri World Imagery show the main roof colours, outlines and voids. The west strip continues [south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427171) and [one more tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427171). The capture date is unknown. Coordinates below are metres in the ride, increasing east and south.

| Part | Interpretation |
| --- | --- |
| 5765 | Two levels. The pale roof occupies x −770 to −734, z −102 to −82. A grid covers its western half. The blue strip behind the hall becomes a covered path. |
| 5780 and 5781 | The earlier rectangles fit the large pale roof and narrower dark roof next to the track. They retain their provisional three and four levels. A small pale raised roof sits on the narrow hall. |
| Northwest return | Red and pale roofs form an estimated two-level return with a broader foot at z −88 to −76. |
| West strip | Three dark flat roofs occupy z −61 to −17, −11 to 20 and 24 to 57. The long first court has an overhead connection and an open side passage at ground level. The two shorter courts open north and south. |

The western edge is set back to x −792.3. Tracing the apparent edge at x −798 would occupy the roadside. The blue covers, garden beds and links to the central campus interpret the colours and circulation visible between the roofs. Their exact widths, planting, post positions and passage clearances are estimates.

The [school profile](https://sh.xuetx.com.cn/index/index/schoolshare/school_id/253.html) and its [General Building photograph](https://sh.xuetx.com.cn/uploads/images/20240523/a1f8098e6fa8fd543ae392a446e84c26.jpg) inform the warm white plaster, pairs of grey bands, grouped windows, silver frames and occasional condensers. The west blocks borrow the four-level estimate from the nearby teaching courts. The photographs do not establish the room uses, exact heights, entrances or names of these seven structures. None carries an invented sign.

Run `node --test tests/estates-wings.test.mjs` to check the source guards, path openings, road clearance and geometry.
