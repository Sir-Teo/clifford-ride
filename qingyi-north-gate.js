// North entrance of 青怡居. See docs/qingyi-north-gate.md.
export function northGatePlan(D){
  if(!D.qiTenth||D.qiNorthGate||D.roads[67]?.[1]!==7.6||
     D.roads[92]?.[5]?.slice(-2).join()!=='-3158,-5915')return D;
  // Keep the entrance free of the diagonal bay and its parked car. The
  // shrubs under the kiosk and at the crossing give way to paving.
  const bay=([x,z])=>x===-3127&&z===-5810;
  const items=D.items.filter(t=>!(t[2]===4&&bay(t)||t[2]===2&&
    (t[0]===-3204&&t[1]===-5841||t[0]===-3200&&t[1]===-5837||t[0]===-3115&&t[1]===-5862)));
  const bays=D.bays.filter(t=>!bay(t));
  return {...D,items,bays,qiNorthGate:true};
}

// South side of the through road opposite the hospital.
const ivory='#f4efdb',iron='#29282b',silver='#dce4e0';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function northGate(W){
  if(!W.D?.qiNorthGate||W.roads[92]?.p.at(-1)?.join()!=='-315.8,-591.5')return;
  const {box,ground,solid,buf,lin}=W,z=-583.53;
  for(const [start,step] of [[-312.66,4.41],[-321.43,-4.14]]){
    const metal=buf('metal',start,z),tint=lin(iron),end=start+4*step;
    solid((start+end)/2,z-.33,Math.abs(end-start)+.35,1.07);
    for(let i=0;i<=4;i++){
      const x=start+i*step,y=ground(x,z);
      box('plain',x,y-.09,z,.35,2.39,.37,ivory);
      box('white',x,y+2.29,z,.47,.11,.47,ivory);
      box('white',x,y+2.4,z,.31,.08,.31,'#c3bba6');
      if(i===4)break;
      const X=x+step/2,Y=ground(X,z),w=Math.abs(step);
      box('hedge',X,Y-.23,z-.48,w,1.34,.79,'#7c984d');
      for(const h of [1.19,1.99])box('metal',X,Y+h,z-.021,w,.061,.071,iron);
      // Silhouette bars in a single plane, seen against the planting.
      for(let j=1;j<26;j++){
        const a=x+step*j/26,b=Y+2.17;
        metal.quad([a-.018,Y,z],[a-.018,b,z],[a+.018,b,z],[a+.018,Y,z],[0,0,-1],uv,tint);
      }
    }
  }
  // Open leaves folded inwards along 青怡路. Keep the whole 5.5 m road clear.
  for(const x of [-318.89,-312.66]){
    solid(x,z+1.31,.18,2.89);
    for(const h of [.2,1.63,1.82])box('metal',x,ground(x,z)+h,z+1.35,.09,.063,2.71,iron);
    for(let i=0;i<=14;i++){
      const w=i%14===0?.088:.037;
      box('metal',x,ground(x,z)+.09,z+i*.193,w,1.91,w,iron);
    }
  }
  kiosk(W);
  shelter(W);
  // Offset from the gate towards the shelter. Leave the turns across
  // the painted centreline open instead of adding the linked separators.
  for(let i=0;i<8;i++){
    const a=-594.96+i*.92,b=a+.48;
    const p=(x,z)=>[x,ground(x,z)+.174,z];
    buf('white',-310,a).quad(p(-312.1,a),p(-312.1,b),p(-309,b),p(-309,a),[0,1,0],uv,lin('#dedbd2'));
  }
}

function kiosk({box,cyl,solid,ground}){
  const x=-320.27,z=-583.76,y=ground(x,z)+.038;
  solid(x,z,1.47,1.55);
  box('plain',x,y-.16,z,1.46,2.61,1.54,ivory);
  box('metal',x,y+2.36,z,1.59,.091,1.68,'#8b7465');
  box('white',x,y+2.45,z,1.68,.124,1.77,ivory);
  for(const d of [-1,1]){
    box('metal',x,y+.13,z+d*.779,.96,2.13,.049,'#aba995');
    box('white',x,y+.16,z+d*.806,.897,2.07,.03,ivory);
    box('foyer',x,y+1.06,z+d*.829,.706,1.02,.028,'#688081');
    box('metal',x+.34,y+.88,z+d*.863,.045,.21,.053,iron);
    box('foyer',x+d*.739,y+1.01,z,.031,1.13,1.17,'#688081');
    box('metal',x+d*.779,y+.955,z,.125,.065,1.3,silver);
    box('white',x+d*.764,y+1.02,z,.04,1.13,.049,ivory);
  }
  box('white',x+.16,y+1.26,z-.852,.25,.34,.021,'#d0dcc7');
  box('white',x-.14,y+1.62,z-.852,.22,.28,.021,'#e5dfa1');
  // Lavender sunshade immediately beside the booth.
  const X=-319.04,Z=-585.16,Y=ground(X,Z);
  solid(X,Z,.35,.35);
  cyl('metal',X,Y-.05,Z,.185,.22,iron,8);
  cyl('metal',X,Y,Z,.033,2.71,silver,6);
  cyl('white',X,Y+2.22,Z,1.18,.265,'#bdc3e5',10,.73);
  cyl('white',X,Y+2.485,Z,.73,.177,'#d8dcf5',10,.057);
  cyl('white',X,Y+2.151,Z,1.18,.069,'#e6eafa',10);
}

function shelter({box,solid,ground,buf,lin}){
  const x=-305.87,z=-586.05,y=ground(x,z)+.26;
  // The curved roof is three overlapping panels with raised end ribs.
  for(const s of [-1,0,1]){
    const Z=z+s*.552,Y=y+2.653-.152*Math.abs(s);
    box('metal',x,Y,Z,4.24,.053,.632,'#527576',0,s*.525);
    for(const X of [x-2.12,x+2.12])box('metal',X,Y-.02,Z,.057,.081,.65,silver,0,s*.525);
  }
  for(const s of [-1,1])box('metal',x,y+2.378,z+s*.81,4.258,.081,.081,silver);
  for(const side of [-1,1]){
    const X=x+side*1.944,Y=ground(X,z)+.26;
    for(const s of [-1,1]){
      const Z=z+s*.475;
      box('metal',X,Y-.26,Z,.076,y-Y+2.812,.076,silver);
    }
    solid(X,z,.098,1.02);
    box('metal',X,y+.951,z,.044,1.206,.882,side>0?'#1f685d':'#324968');
    for(const h of [.91,2.15])box('metal',X,y+h,z,.071,.06,.97,silver);
    // Flush print on both panel faces, leaving the white frames proud.
    const metal=buf('metal',X,z);
    for(const d of [-1,1])for(const h of [1.17,1.37,1.63,1.96]){
      const u=X+d*.024,a=z+d*.32,b=z-d*.32,t=y+h+(h===1.96?.121:.035);
      metal.quad([u,y+h,a],[u,y+h,b],[u,t,b],[u,t,a],[d,0,0],uv,lin(ivory));
    }
    const leg=x+side*.974;
    for(const v of [-.043,.306])box('metal',leg,y-.26,z+v,.047,.72,.047,iron);
    box('metal',leg,y+.37,z+.13,.057,.055,.484,iron);
    box('metal',leg,y+.47,z+.306,.055,.51,.054,iron);
  }
  // The street photograph resolves narrow upright slats inside two rails.
  const back=buf('metal',x,z),dark=lin(iron);
  for(const h of [.548,.942])box('metal',x,y+h,z+.306,2.018,.056,.054,iron);
  for(let j=-11;j<=11;j++){
    const u=x+j*.084,a=u-.024,b=u+.024,t=y+.953,v=z+.306;
    back.quad([a,y+.594,v],[a,t,v],[b,t,v],[b,y+.594,v],[0,0,-1],uv,dark);
    back.quad([b,y+.594,v],[b,t,v],[a,t,v],[a,y+.594,v],[0,0,1],uv,dark);
  }
  for(const Z of [-.047,.119,.285])box('metal',x,y+.452,z+Z,2.218,.061,.137,'#433d38');
  solid(x,z+.122,2.218,.518);
}
