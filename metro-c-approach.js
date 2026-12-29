// 市广路站 C, facing the steps from the east. The ramp and parallel
// interlock connect the three treads to the existing footpath 561.
// See docs/shiguanglu.md for the four dated views and placement limits.
const inner=2.38,outer=3.61,crest=1.69,toe=5.86,front=2.8,end=12.4;
const rail='#c0c6ca',stone='#d8d4cc',gold='#d9ab54',ink='#30343c';
const exitC=p=>p?.ref==='C'&&p.way===1052362731;
const edge=v=>8.62+.0255*v;
const slope=(y,v)=>y+.46-.40*(v-crest)/(toe-crest);
function apron(y,g,u,v){
  // Hold the lowest riser level and ease onto the surveyed hillside.
  const h=g+.122;
  if(u>=outer||v>=toe)return h;
  const f=(v-front)/(toe-front);
  return (y+.037)*(1-f)+h*f;
}

export function metroCHeight(x,z,ground,portal){
  if(!exitC(portal))return;
  const [a,b]=portal.front,c=Math.cos(portal.angle),s=Math.sin(portal.angle);
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;
  if(v< -portal.length||v>end||u< -4.92||u>edge(v))return;
  const y=ground(a,b);
  if(u>=outer)return ground(x,z)+.122;
  if(v>=crest&&v<toe&&u>=inner)return slope(y,v);
  if(v>=front)return apron(y,ground(x,z),u,v);
  if(v<0||u< -outer)return;
  return v<crest?y+.46:y+.355-.105*Math.min(2,Math.floor((v-crest)/.37));
}

export function metroCApproach(W,portal){
  if(!exitC(portal))return;
  const {point:P,length:L,angle}=portal,{box,beam,V,solid,lin,ground,buf}=W;
  const h=(u,v)=>ground(...P(u,v)),y=h(0,0),trim=W.mats.metroSteel?'metroSteel':'metal';
  const Q=(u,H,v)=>{const [x,z]=P(u,v);return [x,H,z]};
  const B=(u,H,v,w,t,d,col,m=trim)=>box(m,...Q(u,H,v),w,t,d,col,angle);
  const bar=(u,H,v,U,Y,Z,w,c=rail)=>beam(trim,V(...Q(u,H,v)),V(...Q(U,Y,Z)),w,w,c);
  const up=[0,1,0],mesh=m=>buf(m,...P(0,0)),slab=mesh('metroGranite');
  // Converge on the near half of the oblique footway. Keep the walkway
  // down the street continuous through the break in the kerbside rail.
  function strip(u,U,v,Z,col,level,m='metroBlock',extra=0){
    const n=Math.ceil((Z-v)/1.43),t=lin(col),b=mesh(m);
    for(let i=0;i<n;i++){
      const a=v+(Z-v)*i/n,d=v+(Z-v)*(i+1)/n;
      const q=[[u,a],[u,d],[U??edge(d),d],[U??edge(a),a]];
      b.quad(...q.map(([x,z])=>Q(x,level(x,z)+extra,z)),up,q.map(([x,z])=>[x*.64,z*.64]),t);
    }
  }
  const side=(u,v)=>h(u,v)+.122,fore=(u,v)=>apron(y,h(u,v),u,v);
  strip(outer,6.82,-L,end,'#c4bbb2',side);
  strip(6.82,7.19,-L,end,gold,side);
  strip(7.19,null,-L,end,'#d6ccc2',side);
  for(let j=-3;j<3;j++){
    const v=5.09*j+.92;
    strip(outer,6.82,v,v+.57,'#be8179',side,'metroBlock',.008);
  }
  // Split the paving along both edges of the tactile T so its tiles
  // follow exactly the same slope as the surrounding pavement.
  const U=[-4.92,-2.5,-.81,-.225,.225,.81,inner,outer];
  const F=[front,front+.47,4.36,5.21,5.59,toe,7.15,8.34,8.79,10.5,end];
  for(let i=1;i<U.length;i++)for(let j=1;j<F.length;j++){
    const a=U[i-1],b=U[i],c=F[j-1],d=F[j],u=(a+b)/2,v=(c+d)/2;
    if(a===inner&&v<toe)continue;
    const guide=(j===1&&Math.abs(u)<.81)||(Math.abs(u)<.225&&v<8.79)||(u>0&&c===8.34);
    strip(a,b,c,d,guide?gold:c===5.21?'#786f6d':'#d8cfc3',fore);
  }
  strip(outer,6.82,8.34,8.79,gold,side,'metroBlock',.016);

  const top=v=>v<crest?y+.46:slope(y,v);
  strip(inner,outer,crest,toe,stone,(_,v)=>top(v),'metroGranite');
  strip(2.89,3.10,crest,toe,'#9a9690',(_,v)=>top(v),'metroGranite',.007);
  // Rail returns close the exposed ends. Leave the landing and the
  // low end open so both the ramp and the adjacent treads are usable.
  for(const u of [inner,outer]){
    const k=u===inner?-1:1;
    const n=[k*Math.cos(angle),0,-k*Math.sin(angle)];
    const [a,b]=k>0?[crest,toe]:[toe,crest];
    slab.quad(Q(u,top(a),a),Q(u,top(b),b),Q(u,y-.5,b),Q(u,y-.5,a),
      n,[[0,0],[1,0],[1,1],[0,1]],lin(stone));
    for(const dh of [.148,.65,.984]){
      bar(u,top(crest)+dh,crest,u,top(toe)+dh,toe,.045);
      if(k>0)bar(u,top(0)+dh,0,u,top(crest)+dh,crest,.045);
    }
    for(const v of [crest,toe]){
      bar(u,top(v)+.65,v,u,top(v)+.984,v,.044);
      bar(u,top(v)+.008,v,u,top(v)+.654,v,.042);
    }
    const start=k<0?crest:0,count=Math.ceil((toe-start)/(W.compact?.254:.172));
    for(let i=0;i<count;i++){
      const v=start+i*(toe-start)/count;
      B(u,top(v)+.136,v,.021,.844,.021,rail);
    }
    solid(...P(u,(start+toe)/2),.054,toe-start,angle);
  }
  // The left-hand lamp and green address plate appear together in the
  // 2025 front view. The plaque is mounted just outside the door post.
  // Green site hoarding and striped footing visible beyond the clipped
  // hedge. Return the ends inside this portal's frontage.
  const start=-L,span=9.4-start,count=Math.ceil(span/3.3),pitch=span/count;
  for(let i=0;i<count;i++){
    const v=start+(i+.5)*pitch,H=h(-5.06,v);
    B(-5.06,H-.14,v,.099,2.48,pitch,'#174d39');
    B(-5.06,H-.14,v-pitch/2,.16,2.56,.11,'#476056');
    B(-5.02,H-.14,v,.232,.423,pitch,ink);
    for(let j=-2;j<=2;j++){
      const z=v+j*pitch/5;
      slab.quad(Q(-4.892,H-.04,z-.245),Q(-4.892,H+.27,z-.027),
        Q(-4.892,H+.27,z+.21),Q(-4.892,H-.04,z-.008),
        [Math.cos(angle),0,-Math.sin(angle)],[[0,0],[0,1],[1,1],[1,0]],lin('#e8bc42'));
    }
  }
  solid(...P(-5.06,start+span/2),.33,span,angle);
  B(-4.35,y-.57,-1.08,.87,1.233,5.89,stone,'metroGranite');
  B(-4.35,y+.641,-1.08,.82,.415,5.77,'#759733','hedge');
  solid(...P(-4.35,-1.08),.87,5.89,angle);
  const pole=h(4.64,-2.85);
  B(4.64,pole,-2.85,.107,3.68,.107,rail);
  bar(4.64,pole+3.32,-2.85,5.09,pole+3.61,-2.85,.082);
  B(5.24,pole+3.59,-2.85,.532,.118,.327,'#dad7cb');
  B(5.24,pole+3.535,-2.85,.444,.064,.272,'#f0e8c8',W.mats.yardLamp?'yardLamp':'white');
  solid(...P(4.64,-2.85),.14,.14,angle);
  B(-4.16,y-.45,3.09,.108,3.06,.113,ink);
  B(-4.16,y+2.54,3.30,.146,.093,.59,ink);
  B(-4.16,y+2.52,3.38,.107,.026,.32,'#f0e8c8',W.mats.yardLamp?'yardLamp':'white');
  solid(...P(-4.16,3.09),.12,.12,angle);
  B(3.58,y+2.68,.087,.435,.318,.05,rail);
  W.sign('',...Q(3.58,y+2.837,.12),angle,.417,.304,{bg:'#006850',pixelsPerMetre:144,
    draw(g,w,H){
      g.fillStyle='#f7faf3';
      g.font='600 '+H*.26+'px '+W.font;
      g.fillText('市广路',w*.5,H*.204,w*.88);
      g.font='bold '+H*.59+'px '+W.font;
      g.fillText('267',w*.5,H*.66,w*.88);
    }});
  for(let i=0;i<3;i++){
    const v=2.052+.37*i;
    B(-3.32,y+.276-i*.105,v+.024,.143,.063,.014,'#edb432');
    for(let j=-2;j<=2;j++)B(j*1.38,y+.335-i*.105,v-.18,.017,.021,.361,'#8d877c');
  }
}
