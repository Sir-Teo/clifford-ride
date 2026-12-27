# 绿怡花园九街 · Porches on both sides

From [the eastbound ride](https://teozeng.dev/clifford-ride/#ride9), look right for the low terracotta cap and the arched entrance beside it. Each opens into a different half of a broad house. Look left for the six detached villas with their terraces on the eastern side. The [roof comparison](garden-terraces.md) explains the change of plan using the [00:25](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=25) and [01:55](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=115) views from Andy's aerial survey.

## Ground evidence

The [58 / Anjuke gallery](https://mfang.58.com/gz/xinfang/xq100452648/) offers several complementary angles on the villa district.

- The [close side view](https://pic1.ajkimg.com/display/ajk/13571aea62a048e001498ff3893700c3/800x600.jpg) shows a square pier near the front of the canopy, stepped white trim, curved clay tiles and black lanterns with tapered panes. The model carries the hood out to the piers. Individual clay rolls cast shadows across the leading edge.
- In the [driveway view](https://pic1.ajkimg.com/display/ajk/179fe70c41895d8d5844cd075b2c686b/800x600.jpg), look past the gate on the right. The house across the road has a shallow arch over its door. A projecting black lantern is especially clear on the left in the foreground.
- The [garden elevation](https://pic1.ajkimg.com/display/ajk/434f0a7a2211b281f83d9c6718334c10/800x600.jpg) shows red flowering shoots above a clipped hedge and a short return of crossed ironwork on the terrace. Compare the longer run of ironwork in the [corner view](https://pic1.ajkimg.com/display/ajk/4f4e39e4b4d8edfc20d05874b445e4d6/800x600.jpg).

These images establish local building details. The gallery does not identify each house on 九街. The four clay hoods and four arched openings along the southern side illustrate plausible variations. The dimensions of the hoods, planting locations and lighting after dusk are estimates. The lanterns share the existing garden lights' dusk transition.

## Checking the reconstruction

[Entrance geometry](../garden-ninth.js) uses the existing door centres, garden plots and threshold elevations. In compact mode, short steps connect the doors to the paved approaches. The detached houses gain projecting balconies with solid or crossed railings at the eastern recess. Compact mode keeps simplified glazing and fencing. Full mode retains the recessed frames and existing upper terraces. The doors facing 八街 and both rows on 十八街 keep their separate designs.

Run `node --test tests/garden-ninth.test.mjs tests/garden-row-frontage.test.mjs tests/garden-rows.test.mjs tests/compact-frontages.test.mjs` to check the street boundary, column spacing, lamp panes, raised thresholds and the adjacent garden layouts.
