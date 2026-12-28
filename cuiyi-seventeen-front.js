// South side of 绿怡十七街. The first three buildings have flat fronts.
// The others have two wings set back from their curved balconies.
// Joined footprints © OpenStreetMap contributors, ODbL. See docs/cuiyi-seventeen-front.md.
const fronts=[
  [898,9,-61.8,-84.9,-549.2],
  [905,9,-33.9,-57.1,-549],
  [902,9,-5.6,-28.8,-548.9],
  [901,15,20.2,7.8,-550.6,27.3,.7,-549.1],
  [903,7,52.2,39.9,-550.6,59.4,32.8,-549.2],
  [900,7,84.7,72.3,-550.1,91.8,65.2,-548.7]
];

export function seventeenFront(p,site,door){
  if(!door||site?.roadIndex!==599||site.street!=='绿怡十七街'||door.nz!==-1)return;
  for(const [owner,i,x,X,z,e,w,v] of fronts){
    const wide=e===undefined;
    if(p?.length!==(wide?20:16)||door.edge!==i||door.bay!==(wide?3:1))continue;
    const at=(j,u,h)=>p[j%p.length][0]===u&&p[j%p.length][1]===h;
    if(!at(i,x,z)||!at(i+1,X,z))continue;
    if(!wide&&(!at(i-2,e,v)||!at(i-1,x,v)||!at(i+2,X,v)||!at(i+3,w,v)))continue;
    return {owner,i,wide};
  }
}

export function seventeenWing(front,edge){
  if(!front||front.wide)return;
  const d=(edge+16-front.i)%16;
  if(d===2||d===14)return (d===2?'sw':'se')+front.owner;
}

// At 901 two coloured pinwheels rise above the cactus pots. An elongated
// folding lattice stands behind the lower rail on the other two blocks.
// Keep all fittings on the private side of the garden boundary.
const uv=[[0,0],[1,0],[1,1],[0,1]],n=[0,0,-1];
export function seventeenRail({buf,ground,box,cyl},wing,x,X,z){
  const M=buf('metal',x,z);
  const a=ground(x,z),h=ground(X,z)-a;
  const p=(u,v,d)=>[x+u*(X-x),a+h*u+v,z+d];
  if(wing==='se903'||wing==='sw900'){
    const trellis=[.115,.088,.067],hi=wing==='se903'?2.766:2.243;
    for(const v of [.492,1.756,hi-.18])
      M.quad(p(0,v,.166),p(1,v,.166),p(1,v+.023,.166),p(0,v+.023,.166),n,uv,trellis);
    const count=Math.ceil(Math.abs(X-x)/.27);
    for(let i=0;i<count;i++)for(const side of [-1,1]){
      const u=(i+.5)/count,b=u-side*.5/count,c=u+side*.5/count;
      const d=side<0?.181:.174;
      M.quad(p(b-.004,.325,d),p(b+.004,.325,d),p(c+.004,hi,d),p(c-.004,hi,d),n,uv,trellis);
    }
  }else if(wing==='sw901'){
    const colours=[[.811,.15,.032],[.865,.296,.114],[.468,.076,.152],[.251,.468,.617],
      [.735,.606,.284],[.114,.298,.441],[.236,.536,.317],[.69,.186,.347]];
    // One broad planter below each stem. Upright ribs model the
    // fleshy curved leaves directly, with no new alpha textures.
    for(const [i,u] of [.338,.816].entries()){
      const [x,y,Z]=p(u,i?1.752:2.083,.172),r=i?.179:.223;
      const blade=(j,R,D)=>[x+R*Math.cos(j*Math.PI/4),y+R*Math.sin(j*Math.PI/4),Z+D];
      const g=ground(x,Z+.224),rim=g+.635;
      cyl('plain',x,g-.046,Z+.224,.139,.681,'#a87556',8,.227);
      cyl('plain',x,rim-.045,Z+.224,.235,.077,'#b99473',8);
      cyl('plain',x,rim+.029,Z+.224,.213,.014,'#514839',8);
      box('metal',x,rim+.019,Z+.104,.027,y-rim-.009,.027,'#566650');
      box('metal',x,y-.022,Z+.046,.056,.048,.151,'#c7a03a');
      for(let j=0;j<9;j++){
        const t=j*2.411,c=Math.cos(t),s=Math.sin(t),H=.553+.117*(j%5),r=.069+.043*(j%4);
        const leaf=(u,h,d)=>[x+c*d-u*s,rim+h,Z+.224+s*d+u*c];
        M.quad(leaf(-.036,.033,.024),leaf(.036,.033,.024),leaf(.074,H*.741,r),leaf(.01,H,r),
          [c,0,s],uv,j%2?[.056,.188,.075]:[.135,.267,.127]);
      }
      for(let k=0;k<8;k++)M.quad(blade(k,.017,-.04),blade(k+.39,r,-.015),
        blade(k+.982,r*.837,-.008),blade(k+1.196,.079,-.052),n,uv,colours[(k+3*i)%8]);
    }
  }
}

// Left and right when viewed from 599. D denotes a fine grille across
// the opening. Other digits index the existing cloth palette. At ground
// level the line hangs below a small aluminium rail beneath the balcony.
const racks={
  898:['','21'],
  905:['D',''],
  902:['0151','3231'],
  901:['0431','01'],
  903:['D','113351'],
  900:['','D'],
  42:['','1'],
  910:['45111','03012215'],
  41:['2123311501',''],
  913:['13131',''],
  915:['','243101'],
  40:['','D']
};
export function seventeenRacks(bi,first,f){
  if(f===2&&bi===903&&first)return 'D';
  return f===1?racks[bi]?.[first?0:1]:undefined;
}

export function terraceLine({bi,hi,L,P,n,metal,cloth}){
  const row=(l,r,d,pattern)=>{
    const h=hi+2.424;
    metal.quad(P(l,h,d),P(r,h,d),P(r,h+.03,d),P(l,h+.03,d),n,uv,[.354,.306,.262]);
    for(const x of [l,r]){
      const normal=[1,0,0],y=hi+2.574;
      metal.quad(P(x,y,.037),P(x,y+.042,.037),P(x,h+.032,d),P(x,h,d),normal,uv,[.245,.216,.192]);
    }
    const palette=[[.487,.055,.058],[.838,.814,.772],[.023,.027,.04],[.064,.092,.155],[.211,.283,.197]];
    for(let i=0;i<pattern.length;i++){
      const u=l+(i+.53)*(r-l)/pattern.length,t=i%4/4,w=.204+.038*(i%3);
      const y=h-.446-.119*(i%5),v=d-.02*(i%3);
      cloth.quad(P(u-w,y,v),P(u+w,y+.035,v),P(u+w,h,d),P(u-w,h,d),n,
        [[t+.004,0],[t+.246,0],[t+.246,1],[t+.004,1]],palette[pattern[i]]);
    }
  };
  if(bi===898){
    // Split the aluminium ledge short of the tree at −64.27, −550.20.
    row(3.141,6.696,1.092,'11012102');
    row(L-5.383,L-.55,1.028,'3021130014');
    const sill=[.338,.305,.256],up=[0,1,0],down=[0,-1,0];
    for(const [a,b] of [[.063,1.851],[3.086,6.773]]){
      const y=hi+2.627;
      metal.quad(P(a,y,.083),P(a,y,1.234),P(b,y,1.234),P(b,y,.083),up,uv,sill);
      metal.quad(P(a,y-.042,1.234),P(a,y-.042,.083),P(b,y-.042,.083),P(b,y-.042,1.234),down,uv,sill);
      metal.quad(P(a,y-.042,1.234),P(b,y-.042,1.234),P(b,y,1.234),P(a,y,1.234),n,uv,sill);
      for(const u of [a,b])
        metal.quad(P(u,y-.042,.083),P(u,y-.042,1.234),P(u,y,1.234),P(u,y,.083),[u===a?1:-1,0,0],uv,sill);
    }
  }else if(bi===905)row(6.882,9.771,1.073,'303012');
  else if(bi===903)row(L-4.44,L-.499,1.046,'213100321');
}
