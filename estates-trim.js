// Projecting trim on the school access road. U runs along the wall and T
// points out to the pavement. All dimensions away from the photos are estimates.
const grey='#8c9897',porcelain='#e7e6dd',iron='#415255';

export function downpipe(e,{point,box,panel},u,top){
  const [x,,z]=point(u,0,.214),bottom=e.ground(x,z)+.04;
  panel(u,bottom,.018,.21,top-bottom,'#bcbfb8');
  e.cyl('metal',x,bottom,z,.07,top-bottom,porcelain,9);
  e.cyl('metal',x,bottom,z,.097,.55,grey,9);
  for(let h=top-.4;h>bottom+.37;h-=3.4){
    box(u,h,.107,.138,.07,.22,iron,'metal');
    e.cyl('metal',x,h,z,.084,.073,grey,9);
  }
  box(u,top-.28,.163,.343,.28,.36,grey,'metal');
  box(u,top-.061,.174,.38,.07,.372,porcelain,'metal');
}

export function vent({panel,box},u,y){
  box(u,y,.047,1.26,.52,.136,'#b6b5ad');
  panel(u,y+.04,.125,1.18,.44,iron);
  for(let i=0;i<6;i++)panel(u,y+.075+i*.065,.134,1.18,.023,'#99a49f');
  panel(u,y+.04,.142,.037,.44,grey);
  box(u,y+.52,.104,1.38,.06,.235,porcelain);
}

// Two stand-off rails follow the slope of the actual access steps.
// Keep the centre line open for the same bike lift as the original model.
export function stairTrim(f,u,width,bottom,rise,steps){
  if(steps<3)return;
  const pitch=.33,riser=rise/steps,run=pitch*(steps-1);
  for(let j=0;j<steps;j++){
    f.box(u,bottom+rise-riser*j,.3+j*pitch,width+.13,.011,.047,'#747872','metal');
  }
  const length=Math.hypot(run,rise-riser),angle=Math.atan2(riser,pitch);
  for(const side of [-1,1]){
    const x=u+side*(width/2-.013);
    for(const j of [0,steps-1])f.box(x,bottom+rise-riser*j-.02,pitch*(j+.5),.057,.97,.057,iron,'metal');
    for(const h of [.44,.91])f.box(x,bottom+(rise+riser)*.5+h,(run+pitch)/2,.07,.07,length+.14,grey,'metal',angle);
  }
}

export function condenser({panel,box},x,y){
  box(x,y,.263,.94,.6,.408,'#dddcd2','metal');
  box(x,y+.60,.253,.98,.034,.469,porcelain,'metal');
  panel(x-.12,y+.07,.476,.595,.45,iron);
  for(let k=0;k<7;k++)panel(x-.12,y+.11+.06*k,.484,.596,.02,grey);
  panel(x+.31,y+.42,.478,.176,.056,'#62888b');
  for(const side of [-1,1]){
    box(x+side*.31,y-.07,.22,.058,.07,.47,iron,'metal');
    box(x+side*.31,y-.29,.065,.058,.24,.068,grey,'metal');
  }
}
