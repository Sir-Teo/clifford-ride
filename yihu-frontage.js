import {gardenSteps} from './yihu-plan.js';
// 倚湖路 · the garden strip between the seven low blocks and the road.
// The 2019 photographs of 25 and the 2020 view of 32 show a chest-high
// planting layer behind a much lower clipped border at the kerb.
import {at,roadCell} from './road-surface.js';
import {kerbstone} from './road-wear.js';

function verge({roads,buf,lin,ground},s){
  const road=roads[19],half=road.w/2;
  // d increases towards the west along this part of road 19. Restrict
  // the darker edging to the seven frontages and stop at the west bend.
  function distance(x){
    for(let i=20;i<29;i++){
      const a=road.p[i][0],b=road.p[i+1][0];
      if(x<=a&&x>=b)return road.L[i]+(road.L[i+1]-road.L[i])*(a-x)/(a-b);
    }
    return road.L[28];
  }
  const a=distance(s.x+s.w/2),b=distance(s.x-s.w/2);
  const stone=buf('kerb',s.x,s.z),paint=buf('white',s.x,s.z);
  const profile=(d,o,h)=>{
    const [x,z]=at(road,d),left=at(road,d-.3),right=at(road,d+.3);
    const tx=left[2]+right[2],tz=left[3]+right[3];
    const scale=o/(tx*right[2]+tz*right[3]);
    const X=x-tz*scale,Z=z+tx*scale;
    return [X,ground(X,Z)+h,Z];
  };
  function kerb(d){
    return [profile(d,-half+.026,.07),profile(d,-half+.026,.258),
      profile(d,-half-.184,.258),profile(d,-half-.184,-.029)];
  }
  const n=Math.ceil((b-a)/.91),c=lin('#64615c'),rim=lin('#7b756b');
  let prev=kerb(a);
  for(let i=1;i<=n;i++){
    const l=a+(b-a)*(i-1)/n,r=a+(b-a)*i/n,next=kerb(r);
    const [,,tx,tz]=at(road,(l+r)/2);
    const h=[0,.188,.398,.685];
    for(let j=0;j<3;j++){
      const normal=j===1?[0,1,0]:j?[tz,0,-tx]:[-tz,0,tx];
      stone.quad(next[j],prev[j],prev[j+1],next[j+1],normal,
        [[r,h[j]],[l,h[j]],[l,h[j+1]],[r,h[j+1]]],j===1?rim:c,kerbstone);
    }
    prev=next;
  }
  // Keep the thin yellow paint on the garden side. Follow the road
  // mesh cross-slope and leave room around the drain gratings.
  const marks=[a,b];
  for(let d=Math.ceil(a/3)*3;d<b;d+=3)marks.push(d);
  for(const d of road.L)if(d>a&&d<b)marks.push(d);
  marks.sort((x,y)=>x-y);
  const P=lin('#c59b4a'),Q=lin('#dfb65a');
  for(let i=1;i<marks.length;i++){
    const A=marks[i-1],B=marks[i],len=B-A;
    if(len<.01)continue;
    const pos=(u,v)=>{const [x,,z]=profile(A+len*(u/3+.5),v,0);return [x,z]};
    // Road 19 keeps its three cross-slope columns in both profiles.
    const cell=roadCell(pos,road.w,ground,false);
    const point=(d,w)=>cell(3*(d-A)/len-1.5,-half+w,.143);
    const drain=19.5+39*Math.round(((A+B)*.5-19.5)/39);
    for(const [L,R] of [[A,Math.min(B,drain-.47)],[Math.max(A,drain+.47),B]]){
      if(R-L<.015)continue;
      const pts=[point(L,.117),point(R,.117),point(R,.207),point(L,.207)];
      paint.quad(...pts,[0,1,0],pts.map(([x,,z])=>[x,z]),i%3?P:Q);
    }
  }
}

function planting(e,items,u,v,seed,base,number){
  const {point,cyl,ground}=e;
  const p=(x,z)=>{
    const [X,,Z]=point(x,0,z);
    return [X,ground(X,Z),Z];
  };
  function leaf(x,y,z,s,stretch,col,i){
    items.push({x,y,z,s,stretch,k:2,c:col,azimuth:i*2.41});
  }
  const shade=[.61,.79,.51],young=[1.17,1.48,.66],green=[.77,.98,.62];
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const x0=side*(1.7+(u-2)*i/12);
      if(gardenSteps(number,side)&&Math.abs(x0-side*3.559)<.897)continue;
      const [x,y,z]=p(x0,v-2.95-.07*Math.sin(i+seed));
      leaf(x,y-.12,z,.71+.08*Math.cos(i*2.13),.98,i%4?green:shade,i);
    }
    // Paired standards with smaller lime-green crowns in front.
    const stems=[[2.034,.76+.12*Math.sin(seed+side)]];
    if((seed+side)%3)stems.push([u-1.45,1.076]);
    for(const [offset,h] of stems){
      const [x,y,z]=p(side*offset,v-1.986);
      cyl('plain',x,y-.074,z,.044,h+.36,'#694c35',6,.023);
      leaf(x,y+h,z,.82,1.28,shade,seed);
      leaf(x+.093*side,y+h+.18,z,.63,1.18,green,seed+2);
      const [X,Y,Z]=p(side*(offset+.35),v-2.466);
      leaf(X,Y-.09,Z,.91,1.21,young,seed);
    }
    // A square stone boss is visible on the street face of each urn base.
    const [,y]=p(side*1.31,v-1.49);
    for(const [d,w,col] of [[.281,.202,'#926d53'],[.305,.164,'#ceb490'],[.328,.097,'#936b4a']])
      e.block(side*1.31,y-base+.263-w/2,v-1.49-d,w,w,.031,col);
  }
}

// Short private garden steps alongside the shared stair. The narrower
// window, handrail and gap in the hedge follow the same jamb line.
function privateDoor(e,k,v,base,number){
  const {block,quad,point,ground}=e;
  const x=k*3.559,colour=number===31?'#c4b8a6':'#655142';
  block(x,.333,v-.066,1.041,1.993,.144,'#514536','metal');
  block(x,.347,v-.15,.934,1.926,.047,colour);
  for(const y of [.451,1.023,1.927])block(x,y,v-.181,.792,.04,.047,'#998675','metal');
  block(x-k*.357,1.201,v-.225,.049,.197,.075,'#dba369','metal');
  if(number===31||number===24){
    quad('rail',[[x+.427,.441,v-.212],[x-.427,.441,v-.212],[x-.427,2.183,v-.212],[x+.427,2.183,v-.212]],
      '#877963',[[0,0],[.82,0],[.82,1],[0,1]]);
  }
  const [X,,Z]=point(x,0,v-1.82),low=ground(X,Z)+.055-base;
  const count=Math.max(3,Math.ceil((.341-low)/.178));
  for(let i=0;i<count;i++){
    const depth=1.816-i*.988/(count-1),h=(.341-low)*(i+1)/count;
    block(x,low-.285,v-depth/2,1.12,h+.285,depth,'#b38f72');
    block(x,low+h-.027,v-depth/2,1.127,.037,depth+.017,'#dbc0a3','pave');
  }
  // Timber-coloured path to the yellow kerb line. Stop short of the road.
  const P=(s,d)=>{
    const [u,,w]=point(x+s,0,v-d);
    return [x+s,ground(u,w)+.061-base,v-d];
  };
  for(let j=0;j<4;j++){
    const a=1.763+.478*j,b=a+.476;
    quad('pave',[P(.558,a),P(.558,b),P(-.558,b),P(-.558,a)],'#c3ab8e');
  }
}

function tiledFront(e,v,seed,half,number,base){
  const {block,quad}=e;
  const ivory='#eae5dc',rim='#c6bdb0',metal='#776d60';
  for(const side of [-1,1]){
    const x=side*2.754,steps=gardenSteps(number,side);
    if(steps)privateDoor(e,side,v,base,number);
    // Continuous tiled pier at the end of the ground-floor loggia.
    block(side*4.327,-.36,v-.291,.368,3.219,.605,ivory,'schoolTile');
    block(side*4.327,.021,v-.303,.392,.143,.624,rim);
    block(x,2.388,v-.092,2.922,.371,.188,ivory);
    // A tiled drip over the narrow window breaks up the tan wall.
    const bay=side*half*.68;
    block(bay,2.371,v-.079,1.863,.095,.17,ivory);
    const gutter=side*1.22;
    block(gutter,1.95,v-.214,.086,1.03,.097,'#b6a68e');
    // The narrow projecting ledges under the stair window and each
    // balcony catch a line of shadow at the level of the mosaic nosing.
    for(let j=1;j<=3;j++){
      const h=j*3.03;
      block(x,h-.055,v-.891,3.557,.137,1.84,ivory);
      block(x,h-.341,v-1.669,3.466,.134,.179,ivory,'schoolTile');
      block(x,h-.334,v-1.723,3.47,.024,.086,rim);
    }
    const centre=steps?side*2.179:x,span=steps?.67:1.224;
    for(const h of [.091,.941])block(centre,h,v-.688,2*span,.031,.042,metal,'metal');
    if((seed+side)%3!==0){
      quad('yihuBalustrade',[[centre+span,.127,v-.715],[centre-span,.127,v-.715],
        [centre-span,.939,v-.715],[centre+span,.939,v-.715]],'#b1b9aa');
    }
  }
  for(let j=1;j<=3;j++){
    const y=j*3.03;
    block(0,y+.454,v-.061,1.595,.118,.155,ivory);
    // Top-hinged stair ventilators. Keep a fixed header and kick only
    // the lower edge outwards as in the picture of entrance 25.
    if((seed+j)%3!==0)continue;
    const pt=(f,h)=>[.342*(seed%2?1:-1)+f,y+2.299-.426*h,v-.056-.18*h];
    const band=(a,b,h,H,c,m='metal')=>quad(m,[pt(a,h),pt(b,h),pt(b,H),pt(a,H)],c);
    band(-.28,.28,0,1,'#657570','yihuBalustrade');
    for(const k of [-.299,.299])band(k-.019,k+.019,0,1,metal);
    for(const h of [0,.924])band(-.318,.318,h,h+.076,metal);
  }
}

export function yihuFrontage(env,s,doors,items){
  verge(env,s);
  const half=s.w/doors.length/2;
  return (e,d,seed)=>{
    planting(e,items,half,d.v,seed,d.base,d.number);
    tiledFront(e,d.v,seed,half,d.number,d.base);
  };
}
