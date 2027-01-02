// South garden and the kindergarten approach. See docs/rear-walk.md.
export const X=325,R=13.4,N=40.3,S=51.4,PI=Math.PI;
// Closed garden gate. Offsets mirror the two returns about the garden axis.
export const gateReturn=[[3.5,72.4],[4.58,74.25],[5.45,76.53]];
export const gateStreet={label:['祈福英校2号门外','School Gate 2 exterior'],road:82.96,end:74.35,stop:.4};
export const beds=[{z:38.8,s:-1,tree:[324.45,36.42]},{z:50.6,s:1,tree:[325.1,53.16]}];
export const radius=4.82;
export const path=[[310.72,42.5],[308.5,35.15],[311.48,26.22],[318.92,22.53],
  [322.68,20.66],[X,23.5],[X,27.84]];
export const ties=[[310.18,42.5],[336.23,46]],walkHalf=1.48;

// Render and walk the same contiguous rectangles. The last section
// overlaps the curved garden path by half a metre, clear of its trees.
export const paving=[
  [305.28,-15.52,321.92,-13.6,'pink'],
  [320,-13.6,321.92,21.94,'turn'],
  [321.92,-2.8,350.4,-.4,'link'],
  [350.4,-11.4,353.6,3.2,'link'],
  [353.6,-11.4,360.5,-7.8,'link'],
  [360.5,-32,364.4,-7.8,'hall'],
  [353.6,-7.8,364.4,3.2,'clay'],
  [350.4,3.2,367.6,13.8,'sand']
];

// Same footprints for the bridge, south slide, east slide and access stair
// in the walking collisions and the high-zoom street map.
export const westTower=351.42,eastTower=354.52,towerZ=-43.83;
export const playFrame=[
  [(westTower+eastTower)/2,towerZ,4.773,1.74],
  [westTower,towerZ+.755+3.071/2,1.1,3.071],
  [eastTower+.755+2.766/2,towerZ,2.766,1.1],
  [westTower,towerZ-1.683,1.207,1.85],
  [eastTower+.95,towerZ-1.7,2.9,1.95]
];
