# 倚湖路 · Kindergarten entrance posts and scooter court

[Look towards the scooter gate](../index.html#survey/668.8/689.9/31/-16/63/1.63) on the bend opposite 16座. The [site notes](lakeside-kindergarten.md#two-gates-beside-the-bend) distinguish the kindergarten on 倚湖路 from the other Clifford campuses.

The 2 May 2017 Baidu [main gate view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800121705021552222119B&from=PC) shows three yellow bands, a longer black section at the foot and a short dark cap. The [side entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800121705021552172659B&from=PC) shows the same posts in front of the drain. The [closer gate view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021552172659B&from=PC) and [view across the hatch](https://mapsv0.bdimg.com/?qt=pdata&pos=4_5&z=5&sid=09004800121705021552200479B&from=PC) show a pale raised kerb and diagonal brace on the right.

The model keeps the ten existing bases and the open gateway. The 180 mm dark lower section, 112 mm bands, 190 mm kerb width and brace angle are estimates. The wire screen remains simplified. No collision lines moved.

The [geometry tests](../tests/lakeside-verge.test.mjs) check the bands, winding and cap, and keep the kerb and brace over 2 m from the centre of the opening. Chromium desktop and touch WebKit each covered 27.4 m from the road into the scooter court and back. Each shaft now uses 118 triangles instead of 192. The three new beams use 36, saving 704 triangles overall. The standalone minified module adds 318 bytes gzipped. No new textures are needed.

## Scooter court wire screen

The close gate panel above shows the dark green left jamb beside the drain. Across the hatch the diagonal brace runs from the top of the right jamb down towards the kerb, behind a diamond pattern. The model now starts the brace on that post and clips the wire to the sloping rails. It also removes a duplicate post at the front corner and closes the left jamb and far corner. The opening stays 4.35 m wide between post centres. The roughly 18 cm mesh pitch, 45° diagonals relative to the rails and continuation around the less visible perimeter are estimates.

Two-sided strips share the existing metal material. The wire and upright posts together drop from 2,892 to 1,520 source triangles and from 5,784 to 3,040 vertices. Node gzip at level 9 adds 215 bytes to the standalone module. The [verge tests](../tests/lakeside-verge.test.mjs) check both diagonal directions on all 14 panels, end posts and the brace. The return walk runs along the gate axis at local a = −7.93 m from b = 0.3 m to 14 m and back.
