// 4 November 2019, Gate 3 from 学院路. The two hanging globes
// flank the middle arch. Keep the fixtures behind the through walk.
export function caveFront({box,cyl,sign}){
  const ink='#34353a',gold='#b89662';
  for(const [i,x] of [262.3,266.5,270.7].entries()){
    box('metal',x,33.971,-753.29,3.52,.087,.807,ink);
    box('metal',x,34.058,-752.927,2.287,.047,.078,gold);
    sign('CAVE  CLUB',x,34.284,-752.881,0,2.53,.437,
      {fg:'#f4d69b',glow:1,weight:500,fill:.87,pixelsPerMetre:86});
    // Close the narrow gaps between the recessed glazing and each jamb.
    box('metal',264+4*i,29.45,-753.787,.239,4.22,.245,ink);
  }
  for(const x of [264.4,268.6]){
    box('metal',x,29.45,-753.641,.487,5.916,.208,'#646570');
    const z=-753.216;
    for(const y of [32.91,35.04])box('metal',x,y,z-.164,.028,.028,.346,gold);
    cyl('metal',x,32.597,z,.016,2.689,gold,6);
    cyl('metal',x,32.55,z,.047,.072,gold,6);
    cyl('plain',x,32.208,z,.072,.112,'#8897a8',8,.168);
    cyl('plain',x,32.32,z,.168,.118,'#a8b5c2',8);
    cyl('plain',x,32.438,z,.168,.112,'#e4e5de',8,.072);
  }
  for(const x of [266.38,266.62])box('metal',x,30.83,-753.754,.035,.57,.042,gold);
  sign('90',268.6,31.881,-753.526,0,.392,.262,
    {bg:'#263975',fg:'#fff',glow:.19,pixelsPerMetre:145});
}
