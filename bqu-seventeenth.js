// Facing north on Seventeenth, the three wheelie bins stand to the left
// of the walk. The private metal doors on the right stay closed.
export function seventeenthEnd({ground,box,walls}){
  const blue='#215793',ink='#31383c',steel='#aca69a',frame='#594f3d';
  for(const [i,col] of [blue,ink,blue].entries()){
    const x=688.47+i*.723,z=-7.28-.026*i,g=ground(x,z);
    box('plain',x,g+.064,z,.526,.824,.602,col);
    box('plain',x,g+.884,z,.59,.081,.681,col);
    box('plain',x,g+.963,z,.383,.046,.397,col);
    box('metal',x,g+.961,z+.278,.243,.046,.051,ink);
    for(const s of [-1,1])box('metal',x+.252*s,g-.026,z-.205,.071,.157,.161,ink);
    walls.push([x-.294,z,x+.294,z]);
  }

  const x=695.81,z=-8.23,y=ground(x,z),half=1.49;
  const panel=(u,h,v,w,r,d,col,m='metal',roll=0)=>
    box(m,x+u,y+h,z+v,w,r,d,col,0,0,roll);
  panel(0,-.087,.194,3.09,.159,2.149,'#a67861','kerb');
  panel(0,.058,0,2*half,2.14,.101,steel);
  walls.push([x-half,z,x+half,z]);
  for(const side of [-1,1]){
    const u=side*.75;
    panel(side*half,-.103,0,.195,2.754,.304,'#d7d1bf','plain');
    panel(u,.25,.063,1.187,1.72,.028,'#969fa0');
    panel(u,.251,.087,.043,1.724,.044,steel);
    for(let i=0;i<4;i++)panel(u,.245+i*.561,.087,1.216,.046,.044,steel);
    panel(side*.175,.856,.122,.037,.353,.053,frame);
  }
  panel(0,.064,.083,.028,2.124,.018,frame);
  // Two sloping light panels sit on top of brown triangular steel frames.
  const rise=.686,span=1.595,len=Math.hypot(span,rise),tilt=Math.atan2(rise,span);
  for(const s of [-1,1]){
    panel(span*s/2,2.684+rise/2,-.19,len+.011,.045,1.98,'#e1d6af','plain',-s*tilt);
    panel(1.47*s,2.543,-.19,.068,.092,1.95,frame);
    for(const v of [-1.124,-.27,.732])
      panel(span*s/2,2.598+rise/2,v,len,.098,.071,frame,'metal',-s*tilt);
  }
  for(const v of [-1.124,.732]){
    panel(0,2.552,v,3.138,.079,.071,frame);
    panel(0,2.609,v,.074,rise,.072,frame);
  }
  // Close the side facing the hedge and leave the path clear.
  panel(-half,-.128,-.712,.115,2.67,1.42,'#d6d1c7','plain');
  walls.push([x-half,z,x-half,z-1.42]);
}
