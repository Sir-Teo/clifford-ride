// No. 3 on 鸿福路. The canopy, shop entrance and palms are based on
// the 28 December 2022 street views in docs/hospital-court.md.
const stone='#d5cbb8',cream='#eee8da',shadow='#565856',bronze='#524e43';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Return a bowed horizontal extrusion with a continuous piece of soffit
// between its curved leading edge and the wall of the building.
function bow({P,W,x,z,angle},radius,back,depth,steps){
  const point=(t,y)=>P(t*radius,y,back+depth*(1-t*t));
  const pane=(l,r,y,Y,c,m='plain',image=uv)=>{
    const a=Math.atan2(2*depth*(l+r)*.5,radius)+angle;
    W.buf(m,x,z).quad(point(l,y),point(r,y),point(r,Y),point(l,Y),
      [Math.sin(a),0,Math.cos(a)],image,W.lin(c));
  };
  const slab=(y,Y,c,soffit)=>{
    const batch=W.buf('plain',x,z);
    for(let j=0;j<steps;j++){
      const l=2*j/steps-1,r=l+2/steps;
      pane(l,r,y,Y,c);
      if(!soffit)continue;
      for(const h of [y,Y]){
        const q=[P(l*radius,h,0),point(l,h),point(r,h),P(r*radius,h,0)];
        if(h===y)q.reverse();
        batch.quad(...q,[0,h===y?-1:1,0],uv,W.lin(h===y?soffit:c));
      }
    }
    for(const s of [-1,1]){
      const q=[P(s*radius,y,0),P(s*radius,Y,0),point(s,Y),point(s,y)];
      if(s<0)q.reverse();
      batch.quad(...q,[s*Math.cos(angle),0,-s*Math.sin(angle)],uv,W.lin(c));
    }
  };
  return {slab,pane};
}

export function hallPorch(f){
  const {block,lamp,W}=f;
  // The dark drop edge under two stone fascias runs past the piers
  // on either side. Small round lights follow the outside of the arc.
  bow(f,5.13,2.46,1.37,18).slab(3.86,4.27,'#968772','#5b5244');
  bow(f,5.28,2.54,1.45,18).slab(4.27,4.53,stone,shadow);
  bow(f,5.16,2.48,1.38,18).slab(4.53,4.84,cream);
  bow(f,5.29,2.56,1.51,18).slab(4.84,4.95,cream,shadow);
  for(let i=-5;i<=5;i++)lamp(i*.87,3.825,3.36-1.09*(i/5)**2,.133,.047,.133);
  for(const s of [-1,1]){
    block(s*4.1,-1.28,.75,1.55,5.13,1.56,cream);
    f.solid(s*4.1,.75,1.55,1.56);
    for(let i=0;i<5;i++)block(s*4.1,.33+i*.78,1.527,1.56,.023,.022,'#a79989');
    block(s*4.31,4.95,.611,1.79,15.4,1.29,cream);
  }
  block(0,2.96,.681,5.93,.762,.31,stone);
  // The old clinic moved. Use the site name instead of its former label.
  W.sign('祈 福 医 院',...f.P(0,3.345,.852),f.angle,3.69,.514,{fg:'#135951',glow:.36,fill:.94});
  const bay=bow(f,3.56,.894,1.066,12);
  bay.slab(4.95,6.07,cream);
  bay.slab(18.66,20.55,cream);
  const tint=['#88b9ae','#98c4ae','#a9c6b2'];
  for(let i=0;i<6;i++){
    const a=i*2/6-1,b=(i+1)*2/6-1;
    for(let j=0;j<3;j++){
      const y=6.07+4.21*j;
      bay.pane(a,b,y,y+4.21,tint[(i+2*j)%3],'foyer',[[0,0],[1,0],[1,1],[0,1]]);
    }
  }
  const rim=bow(f,3.561,.974,1.065,12);
  for(let i=0;i<=6;i++){
    const t=i/3-1;
    block(3.56*t,6.06,.954+1.064*(1-t*t),.086,12.65,.136,bronze,'metal');
  }
  for(let i=0;i<7;i++)rim.slab(6.07+2.09*i,6.168+2.09*i,bronze);
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const u=s*(1.35+2.49*j);
    block(u,24.15,.07,.067,1.19,.081,bronze,'metal');
    block(u,25.17,.132,.53,.181,.324,stone,'metal');
    lamp(u,25.183,.31,.448,.133,.049);
  }
  block(0,20.45,.564,10.31,2.26,1.24,cream);
  W.sign('三 号 楼',...f.P(0,21.58,1.205),f.angle,5.16,1.32,{fg:'#125753',glow:.51,fill:.94});
}

// A second doorway and a short flight to the left of the main entry.
// Keep the glazed overhang, lamps and sign outboard of the mullions.
export function herbalDoor(f,plants){
  const {block,lamp,grade,solid,W}=f,u=-11.12;
  block(u,-1.32,.22,5.94,4.63,.73,'#2e4041','metal');
  f.pane(u-2.88,u+2.88,-.21,3.23,.607,'#7d988a','foyer',[[0,0],[3,0],[3,1],[0,1]]);
  for(let i=-2;i<=2;i++){
    block(u+1.411*i,-.21,.651,.072,3.48,.087,bronze,'metal');
    block(u+1.411*i,4.08,.909,.065,.071,1.79,bronze,'metal');
    lamp(u+1.411*i,3.93,1.64,.138,.092,.159);
  }
  block(u,2.5,.645,5.81,.121,.092,bronze,'metal');
  for(const s of [-1,1]){
    block(u+s*.124,.694,.714,.044,.735,.074,stone,'metal');
    block(u+s*1.32,.791,.676,2.45,.082,.034,'#b3b6ab');
  }
  block(u,3.15,.365,6.31,.873,.774,cream);
  block(u,4.157,.962,6.75,.078,1.915,'#617975','metal');
  W.sign('祈 福 御 膳 坊',...f.P(u,3.681,.778),f.angle,3.94,.58,{fg:'#242a29',glow:.12,fill:.96});
  W.sign('CLIFFORD HERBAL CUISINE',...f.P(u,3.292,.779),f.angle,3.97,.172,{fg:'#242a29',glow:.12,fill:.95});
  for(let j=0;j<6;j++){
    const h=-.141-j*.142,d=1.03+.352*j;
    block(u,h-.735,d,5.89,.722,.356,stone);
    block(u,h-.037,d+.03,5.922,.043,.39,'#aba397');
  }
  for(const s of [-1,1]){
    const a=u+3.27*s;
    block(a,grade(a,1.86)-.15,1.86,.72,1.11,2.17,cream);
    const [x,z]=f.world(a,1.86);
    plants.push({x,z,k:1,s:.282,lift:.944});
  }
  solid(u,1.81,7.27,2.35);
}

export function hallBed(f,plants){
  const {block,solid,grade,world}=f;
  // The square tile joints on the facing wall follow the crossfall.
  const n=24,step=1.06,d=12.14;
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*step;
    const y=grade(u,d),red=Math.abs(u)<6.4;
    block(u,y-.085,d,step+.01,.658,2.89,'#a1a093','kerb');
    block(u,y+.573,d,step+.01,.098,2.97,'#d1c8b4','kerb');
    for(const h of [.239,.411])block(u,y+h,d+1.45,step,.017,.016,'#605f56');
    for(let j=0;j<5;j++)block(u+(j-2)*step/5,y+.088,d+1.452,.014,.477,.019,'#706c63');
    block(u,y+.671,d,step+.055,.321,2.67,red?[1.1,.32,.48]:[.72,1.03,.52],'hedge');
    for(const s of [-1,1]){
      const [x,z]=world(u,d+s*.824);
      plants.push({x,z,k:2,s:.781+.11*Math.sin(u*2.91+s),lift:.842,
        c:red?[1.43,.32,.54]:[.94,1.22,.64]});
    }
  }
  solid(0,d,n*step,2.97);
  for(const [i,u] of [-10.71,-5.47,-1.27,4.75,9.86].entries()){
    const [x,z]=world(u,d);
    plants.push({x,z,k:1,s:[1.119,1.177,1.249,1.158,1.103][i],stretch:1.392,lift:.618,c:[.87,.92,.81]});
  }
}

// The street views show short yellow crowd rails along the outside of the
// entry and a dark green cover beside them. Leave access around both ends.
export function hallRails(f){
  const {block,solid,grade,W,P}=f;
  const amber='#f0ae3a';
  for(const side of [-1,1])for(let j=0;j<(side<0?3:2);j++){
    const u=side*(4.55+2.06*j),d=8.05-.235*j,y=grade(u,d)+.085;
    for(const h of [.19,.88])block(u,y+h,d,1.997,.05,.054,amber,'metal');
    for(const s of [-1,1]){
      block(u+s*.982,y-.015,d,.061,.924,.061,amber,'metal');
      block(u+s*.982,y-.059,d,.129,.088,.427,'#674931','metal');
    }
    for(let k=-4;k<=4;k++)block(u+.196*k,y+.239,d,.028,.651,.035,'#e2a23a','metal');
    solid(u,d,2.01,.195);
  }
  const b=W.buf('plain',f.x,f.z),u=5.44,d=5.38,y=grade(u,d)+2.365;
  for(const s of [-1,1])for(const t of [-1,1]){
    const a=u+s*1.048,v=d+t*1.048,h=grade(a,v)+.027;
    block(a,h,v,.061,y-h,.061,'#888c7d','metal');
    solid(a,v,.089,.089);
  }
  for(let j=0;j<4;j++){
    const q=j*Math.PI/2,X=Math.round(Math.cos(q)),Z=Math.round(Math.sin(q));
    const p=(s,r,h)=>P(u+r*(X-Z*s),h,d+r*(Z+X*s));
    const face=[p(1,1.214,y),p(-1,1.214,y),p(-1,.234,y+.559),p(1,.234,y+.559)];
    const c=Math.cos(f.angle),s=Math.sin(f.angle),nx=c*X+s*Z,nz=c*Z-s*X;
    b.quad(...face,[nx*.495,.869,nz*.495],uv,W.lin(j%2?'#246747':'#447454'));
    b.quad(p(1,1.214,y-.2),p(-1,1.214,y-.2),...face.slice(0,2).reverse(),
      [nx,0,nz],uv,W.lin('#26523c'));
  }
  block(u,y+.55,d,.473,.066,.473,'#426b4b');
  block(u,grade(u,d),d,1.71,1.11,.847,'#ccd3c7');
  block(u,grade(u,d)+1.11,d,1.82,.075,.985,'#888978');
  solid(u,d,1.78,.985);
}
