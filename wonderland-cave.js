// 4 November 2019, Gate 3 from 学院路. The last globe hangs
// above the service hatch by 88. Keep the fixtures behind the through walk.
export function caveFront({box,cyl,sign}){
  const ink='#34353a',gold='#b89662';
  for(const [i,x] of [262.3,266.5,270.7].entries()){
    box('metal',x,33.971,-753.29,3.52,.087,.807,ink);
    box('metal',x,34.058,-752.927,2.287,.047,.078,gold);
    sign('CAVE  CLUB',x,34.284,-752.881,0,2.53,.437,
      {fg:'#f4d69b',glow:1,weight:500,fill:.87,pixelsPerMetre:86});
    // Close the narrow gaps between the recessed glazing and each jamb.
    box('metal',i===2?272.27:264+4*i,29.45,-753.787,i===2?.801:.239,4.22,.245,ink);
  }
  for(const x of [264.4,268.6,273.36]){
    if(x<273)box('metal',x,29.45,-753.641,.487,5.916,.208,'#646570');
    const z=-753.216,lift=x>273?.21:0;
    for(const y of [32.91,35.04])box('metal',x,y,z-.164,.028,.028,.346,gold);
    cyl('metal',x,32.597+lift,z,.016,2.689-lift,gold,4);
    cyl('metal',x,32.55+lift,z,.047,.072,gold,4);
    cyl('plain',x,32.208+lift,z,.072,.112,'#8897a8',6,.168);
    cyl('plain',x,32.32+lift,z,.168,.118,'#a8b5c2',6);
    cyl('plain',x,32.438+lift,z,.168,.112,'#e4e5de',6,.072);
  }
  for(const x of [266.38,266.62])box('metal',x,30.83,-753.754,.035,.57,.042,gold);
  // Dark return closes the last arch before the bridge. The blue plate
  // is to the left of the pendant, the small service hatch below it.
  box('metal',273.36,29.32,-753.72,1.4,6.06,.36,ink);
  box('metal',273.36,30.31,-753.52,.647,.84,.045,'#201f28');
  box('metal',273.36,30.335,-753.48,.602,.79,.04,'#404049');
  box('plain',273.36,30.85,-753.452,.26,.108,.02,'#ddd6c9');
  box('plain',273.36,30.879,-753.437,.201,.048,.018,'#a54b43');
  for(const [plate,x] of [['90',268.6],['88',272.974]])sign(plate,x,31.881,-753.526,0,.392,.262,
    {bg:'#263975',fg:'#fff',glow:.19,pixelsPerMetre:145});
}
