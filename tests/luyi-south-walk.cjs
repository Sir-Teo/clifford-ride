// Pass all six twin garden entrances on the way to the mirror.
// Stay on foot around the palm and continue behind the parked cars, then pass
// the shop bins at 福荫路 and cross at 福临路. Enter the palm garden by
// the east bed, reach the oval basin, then leave by the west bed.
const palm=(u,d,view=false)=>[734.9+u,88.8-(131.7+u)*6.2/254.9+d,view];
const bend=[[7,6.25],[7,8.25],[6.5,10.37],[5.4,12],[3.92,13.16],[1.53,15.78],[.05,18]];
require('./check-walk.cjs')({
  start:[-85,82.82,0],bookmark:'bike/-85/82.82/0',
  path:[[-51.4,82.84],[-5,82.89,true],[52.3,82.94],[80.8,82.97,true],
    [119,82.98],[121,82.98],[133,80.96],[176,80.93],[220.75,80.89],[225,82.9],[235,82.9,true],
    [325,82.8],[406,82.75,true],[408.4,83.38],[411.3,83.38],[413.7,82.75],
    [490,82.67],[570,82.59],[603.2,82.55,true],[700,80.2],[790,78.01],[858.1,76.35,true],
    [858.1,88.85],[791,90.48],palm(16,6.25,true),...bend.map(([x,d])=>palm(x,d)),
    [734.9,129.7,true],...bend.slice().reverse().map(([x,d])=>palm(-x,d)),
    [665,93.55],[603.2,95.05],
    [540,95.11],[440,95.22],[340,95.3,true],[249.2,95.34],[246.8,94.48],[244,94.48],[241.6,95.35],[235,95.3,true],
    [130,95.38],[45,95.33,true],[-30,95.26],[-85,95.2,true]],
  min:1960,max:1990,limit:.17
});
