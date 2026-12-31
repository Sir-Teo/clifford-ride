# E区 · Shared paths to 翠湖二十六路

[Walk south from 翠湖二十五路](../index.html#bike/359.96/297.47/3.141593) between wings 42 and 43, then east on 翠湖二十六路 and north between wings 45 and 46 to 福华二十五街. The numbers refer to the [site model](equ-evidence.md), not postal addresses. Both rows use an estimated 1.52 m paved width.

Computing each centreline twice gave slightly different values on either side of a centimetre rounding boundary. The game drew two surfaces in almost exactly the same place. Now the building on the west supplies the shared paving and both buildings keep their door connections. This leaves 31 through passages. The street map already showed a single line for each and its generated coordinates are unchanged.

The two removed strips save 700 triangles in full mode and 62 in compact mode. The standalone path module shrinks by 5 bytes at gzip level 9. The [walking check](../tests/equ-passage-walk.cjs) covered 377 m out and back in desktop Chromium and touch WebKit. Both took 1,426 steps with a maximum height change just under 12 cm.
