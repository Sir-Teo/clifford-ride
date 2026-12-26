// Front gates in landmarks.js span 1.5 m. The yard seed selects the west post.
export function terraceGateX(x0,x1,sample){
  return x0+(x1-x0)*(.6+.12*sample)+.75;
}

// Match the generated yard to its original wall, even when a porch projects
// beyond it. Yard bounds are exported in decimetres. Wall points arrive in
// metres in the same clockwise order used by makeBuildings.
export function terraceDoorIndex(yards,rng){
  const rows=new Map();
  for(const [yardIndex,[left,right,front,sign]] of (yards||[]).entries()){
    const key=left+','+right;
    if(!rows.has(key))rows.set(key,[]);
    rows.get(key).push({
      yardIndex,sign,z:front/10,gateZ:front/10+sign*2.15,
      gateX:terraceGateX(left/10,right/10,rng(yardIndex*13+5)())
    });
  }
  return points=>{
    let left=Infinity,right=-Infinity;
    for(const [x] of points){
      left=Math.min(left,x);
      right=Math.max(right,x);
    }
    const row=rows.get((left*10)+','+(right*10));
    if(!row)return null;
    let match=null;
    for(let edge=0;edge<points.length;edge++){
      const [x,z]=points[edge],[end,back]=points[(edge+1)%points.length];
      const length=Math.abs(end-x);
      if(z!==back||length<2)continue;
      for(const {yardIndex,gateX,gateZ,sign,z:front} of row){
        if(z!==front||Math.sign(end-x)!==sign)continue;
        const along=(gateX-x)*sign;
        if(along<0||along>=length)continue;
        if(match)return null; // ambiguous export
        const bays=Math.max(1,Math.round(length/3.4));
        const bay=Math.floor(along/length*bays);
        // Cell 1 of the four-column ground-floor atlas is the door.
        match={edge,bay,u0:(5-bay%4)%4,gateX,gateZ,yardIndex};
      }
    }
    return match;
  };
}
