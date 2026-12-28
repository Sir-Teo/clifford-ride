// May 2017 approach to 半山会所. See docs/club-street.md.
import {paveRows} from './parking-surface.js';
import {waitingGarden} from './club-waiting.js';
import {pitch,yiyunPoint as clubPoint} from './yiyun-parking.js';
import {rows,stops,entrances,bays} from './club-parking.js';
const pos=clubPoint;

const chalk='#eeede8',yellow='#e2a62a',dark='#26292a';
export function basis(W,d,t,pos=clubPoint){
  const [x,z]=pos(d,t),[u,v]=pos(d+.1,t),a=Math.atan2(z-v,u-x);
  const c=Math.cos(a),s=Math.sin(a),location=(l,b)=>[x+l*c+b*s,z-l*s+b*c];
  const at=(l,b,h)=>{
    const [X,Z]=location(l,b);
    return [X,h,Z];
  };
  const floor=(l,b)=>W.ground(...location(l,b))+.171;
  const block=(l,b,y,w,h,D,col,m='metal',tilt=0)=>W.box(m,...at(l,b,y),w,h,D,col,a,tilt);
  const solid=(l,b,w,D)=>W.solid(...location(l,b),w,D,a);
  return {a,at,floor,block,solid};
}

export function stopBay(W,kit,start,end,s,kind='bus',pos=clubPoint){
  const club=pos===clubPoint,fire=kind==='fire';
  const {strip,point}=kit;
  const slab=(a,b,c,e,h,tone)=>strip(a,b,Math.min(c*s,e*s),Math.max(c*s,e*s),h,'plain',tone);
  strip(start,end,Math.min(s*3.76,s*9.3),Math.max(s*3.76,s*9.3),.171,'lane',[.344,.326,.299]);
  slab(start,end,6.648,9.3,.177,[.309,.25,.219]);
  if(club){
    kit.edge(start,3.77*s,start,9.3*s);
    kit.edge(end,9.3*s,end,3.77*s);
  }
  kit.edge(start,9.3*s,end,9.3*s);
  const amber=W.lin('#e7a92c'),B=W.buf('plain',...pos(start,5*s));
  const a=start+.17,b=end-.17,space=(b-a)/4;
  for(const t of [3.994,6.556])slab(a,b,t-.064,t+.064,.19,amber);
  for(const d of [a,b])slab(d-.064,d+.064,3.94,6.62,.19,amber);
  // Split each diagonal at the changes of slope to avoid losing the
  // paint in the crown. The road frame closes the join at each bend.
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const coord=(j,k)=>point(a+space*(i+j/7)+k*.064,5.275*s+1.281*side*(j/3.5-1),.191);
    for(let j=0;j<7;j++){
      const q=[coord(j,-1),coord(j+1,-1),coord(j+1,1),coord(j,1)];
      if(side<0)q.reverse();
      B.quad(...q,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],amber);
    }
  }
  const points=[];
  for(const d of club?[a+.48,(a+b)/2,b-.48]:[a+.48,b-.48]){
    const {block,solid,at,floor}=basis(W,d,s*4.61,pos),h=floor(0,0);
    block(0,0,h,.56,.103,.56,dark);
    for(let j=0;j<4;j++)block(0,0,h+.103+j*.129,.418,.131,.418,j%2?yellow:dark);
    solid(0,0,.562,.562);
    points.push(W.V(...at(0,0,h+.357)));
  }
  for(let i=1;i<points.length;i++){
    const A=points[i-1],B=points[i];
    if(club&&s>0){
      const at=j=>A.clone().lerp(B,j/11);
      for(let j=0;j<11;j++)W.beam('metal',at(j),at(j+1),.047,.047,j%2?yellow:dark);
    }else W.beam('metal',A,B,.035,.035,dark);
  }
  if(kind==='clear')return;
  if(club&&s===1&&!fire){
    const {a:angle,block,solid,at,floor}=basis(W,713.535,4.952);
    const y=floor(0,0);
    W.cyl('metal',...at(0,0,y),.284,.061,chalk,16);
    W.cyl('metal',...at(0,0,y+.06),.139,.046,chalk,12);
    W.cyl('metal',...at(0,0,y+.081),.03,1.025,chalk,9);
    block(0,0,y+.62,.598,.502,.044,chalk);
    W.sign(['邨巴通道','请勿泊车'],...at(0,-.027,y+.871),angle+Math.PI,.59,.493,
      {streetPlate:true,bg:'#265c9d',fg:'#fffcf0',fill:.856,glow:.09});
    solid(0,0,.495,.498);
    return;
  }
  const {a:angle,block,solid,at,floor}=basis(W,(a+b)/2,s*4.967,pos),y=floor(0,0);
  if(fire){
    block(0,0,y,.55,.086,.51,chalk);
    block(0,0,y,.052,1.16,.052,chalk);
  }else for(const u of [-.424,.424])block(u,0,y-.074,.048,1.236,.071,chalk);
  block(0,0,y+.646,.916,.62,.061,chalk);
  W.sign(fire?['消防通道','禁止停车']:['邨巴通道','请勿泊车'],...at(0,-s*.037,y+.956),angle+(s>0?Math.PI:0),.897,.604,
    {streetPlate:true,bg:'#265c9d',fg:'#fffcf0',fill:.82,glow:.09});
  solid(0,0,.946,.13);
}

// Slim white columns on separate footings follow the bank. The crest
// of the translucent green canopy stays level above the four posts.
export function shelter(W,d=716.58,pos=clubPoint){
  const {floor,block,solid}=basis(W,d,8.09,pos),top=floor(0,0)+2.795;
  for(const k of [-1,1]){
    const u=k*1.94;
    for(const b of [-.546,.546]){
      const h=floor(u,b);
      block(u,b,h-.29,.087,top-h+.355,.089,chalk);
      block(u,b,h-.137,.141,.219,.151,'#939b98');
      solid(u,b,.103,.109);
    }
    for(const y of [top-2.17,top-1.92,top-.71])block(u,0,y,.067,.071,1.115,chalk);
    if(k>0){
      block(u,0,top-1.91,.07,1.174,.975,'#38494b');
      for(const j of [-1,1]){
        block(u+j*.041,0,top-1.764,.014,.846,.752,'#87b1c8');
        block(u+j*.049,0,top-1.333,.013,.312,.688,'#b5d3dc');
        for(let i=0;i<6;i++)block(u+j*.055,0,top-1.698+i*.053,.011,.024,.59-i*.017,chalk);
      }
      solid(u,0,.116,1.13);
    }
  }
  const curve=j=>[(j/7-1)*1.241,top+.358*Math.sin(j*Math.PI/14)];
  for(let i=0;i<14;i++){
    const [t,h]=curve(i),[T,H]=curve(i+1),y=(h+H)/2,b=(t+T)/2;
    const r=-Math.atan2(H-h,T-t),l=Math.hypot(H-h,T-t);
    block(0,b,y-.039,4.48,.067,l+.009,'#5a827a','metal',r);
    for(const u of [-2.216,-.732,.732,2.216])block(u,b,y-.063,.079,.109,l+.018,chalk,'metal',r);
  }
  for(const b of [-1.237,1.237])block(0,b,top-.113,4.514,.134,.074,chalk);
  if(pos===clubPoint)return;
  block(0,.231,top-2.346,3.429,.116,.442,'#dad5cb');
  for(const u of [-1.38,1.38]){
    const h=floor(u,.231);
    block(u,.231,h-.145,.205,top-2.18-h,.351,'#b1b2a2');
  }
  solid(0,.231,3.429,.455);
}

function westBins(W){
  const {block,floor,solid}=basis(W,747.14,-7.94);
  for(const [u,c] of [[-.367,'#313a38'],[.367,'#245a9c']]){
    const h=floor(u,0);
    block(u,0,h+.071,.572,.882,.673,c);
    block(u,0,h+.946,.628,.086,.722,c);
    block(u,.35,h+.799,.23,.107,.026,'#e2d9c3');
    for(const s of [-1,1])block(u+s*.209,-.27,h,.09,.193,.178,dark);
    solid(u,0,.596,.715);
  }
}

function sideBooth(W){
  // The small cream booth, blue one-way arrow and orange barrier
  // housing are visible over the shoulder in the northbound panorama.
  const {block,solid,floor,at,a}=basis(W,677.97,12.48),y=floor(0,0);
  block(0,0,y-1.341,2.322,1.404,2.281,'#a59c85','plain');
  block(0,0,y-.021,1.956,.922,1.927,'#c4b596','plain');
  block(0,0,y+.89,1.867,1.248,1.822,'#354746','plain');
  for(const s of [-1,1]){
    for(const u of [-.904,0,.904]){
      block(u,.925*s,y+.821,.079,1.405,.084,'#e5d6b5');
      block(.937*s,u,y+.821,.09,1.405,.08,'#e5d6b5');
    }
    for(const h of [.252,.457,.813]){
      block(0,.972*s,y+h,1.945,.044,.059,'#e7dabb');
      block(.987*s,0,y+h,.059,.044,1.945,'#e7dabb');
    }
  }
  block(0,0,y+2.12,1.98,.253,1.945,'#d1c6ae');
  block(0,0,y+2.36,2.292,.157,2.221,'#ede0bc');
  solid(0,0,2.322,2.281);
  const h=floor(-.712,-1.791);
  block(-.712,-1.791,h-.266,.362,1.287,.419,'#c37832');
  solid(-.712,-1.791,.36,.42);
  const H=floor(-1.442,-2.159);
  W.cyl('metal',...at(-1.442,-2.159,H-.17),.038,2.43,'#495755',9);
  solid(-1.442,-2.159,.086,.086);
  W.sign('↑',...at(-1.442,-2.226,H+2.259),a+Math.PI,.538,.654,
    {streetPlate:true,bg:'#265282',fg:'#f5f5df',fill:.91,glow:.09});
}

// Two clipped rows flank the narrow path. Open the same gap in both
// for the link between the shuttle bay and the pool bridge.
function courtBeds(W,kit){
  const leaf=[1.72,1.58,.84],dark=[.55,.71,.43],copper=[1.38,.43,.42];
  for(const [l,r] of [[730,748.51],[751,785]]){
    kit.strip(l,r,-11.84,-10.78,.112,'pave',[.471,.388,.31]);
    for(const t of [-11.84,-10.78])kit.edge(l,t,r,t);
  }
  const hedge=(a,b,t,w,h,c)=>{
    const n=Math.ceil((b-a)/1.2),s=(b-a)/n;
    for(let i=0;i<n;i++){
      const {floor,block}=basis(W,a+s*(i+.5),t);
      const y=floor(0,0);
      block(0,0,y-.392,s+.032,h+.227,w,c,'hedge');
    }
  };
  for(const [l,r] of [[732,748.34],[751.19,784.42]]){
    for(let d=l,j=0;d<r;d+=3.85,j++){
      hedge(d,Math.min(r,d+3.8),-10.156,.89,.438,j%2?dark:leaf);
    }
    hedge(l,r,-12.398,.84,.724,l===732?copper:dark);
  }

  const {a,floor,block,at,solid}=basis(W,751.77,-12.08),h=floor(0,0);
  block(0,0,h-.245,.042,1.383,.051,'#757d72');
  block(0,0,h+.748,.63,.52,.053,'#e8e9cf');
  block(0,.029,h+.759,.605,.494,.01,'#18595b');
  // Only the large digits resolve. Keep the two smaller lines abstract.
  W.sign('1.8',...at(-.074,.042,h+1.093),a,.428,.235,
    {streetPlate:true,bg:'#18595b',fg:'#eef1de',fill:.9,glow:.018});
  for(const y of [.832,.914])block(0,.042,h+y,.51,.019,.009,'#adc8ba');
  solid(0,0,.63,.071);
  for(const d of [743.84,746.76,752.72,756.92,768.65,779.21]){
    const [x,z]=pos(d,-12.77),y=W.ground(x,z);
    W.cyl('plain',x,y-.14,z,.235,.76,'#654632',8,.18);
    const B=W.buf('plain',x,z);
    for(let i=0;i<20;i++){
      const a=d+i*2.39996,c=Math.cos(a),s=Math.sin(a),t=i/20;
      const p=(u,v,h)=>[x+c*u+s*v,y+h,z+s*u-c*v];
      const base=p(.046,0,.374),tip=p(1.122-.836*t,0,1.188+1.058*t);
      const middle=v=>p(.356-.17*t,v,.94+.434*t);
      const q=[base,middle(.102),tip,middle(-.102)],uv=[[0,0],[1,0],[1,1],[0,1]];
      const tint=W.lin(i%2?'#426f50':'#385f56');
      B.quad(...q,[c*.8,.6,s*.8],uv,tint);
      B.quad(...q.reverse(),[-c*.8,-.6,-s*.8],uv,tint);
    }
  }
}

export function clubStreet(W){
  const kit=paveRows(W,pos,rows,pitch);
  for(const stop of stops)stopBay(W,kit,...stop);
  for(const [a,b,s,w] of entrances){
    kit.strip(a,b,Math.min(s*3.76,s*w),Math.max(s*3.76,s*w),.171,'lane',[.311,.27,.248]);
    kit.edge(a,s*3.77,a,s*w);
    kit.edge(b,s*w,b,s*3.77);
  }
  kit.covers([[675.57,2.67],[690.54,-2.17],[714.82,1.13],[746.2,-2.49],[749.8,-2.274],
    [752.41,2.21],[767.31,-1.48],[783.42,1.98]],[716.69,769.52]);
  waitingGarden(W,kit,basis);
  shelter(W);westBins(W);sideBooth(W);courtBeds(W,kit);
  const items=[];
  const shrub=(d,t,s)=>{
    const [x,z]=pos(d,t);
    items.push({x,z,k:2,c:[.511,.723,.191],s});
  };
  for(const [a,b,s] of bays){
    for(let d=a+.32;d<b;d+=.812){
      if(s>0&&d<750||s<0&&d>732&&d<785)continue;
      shrub(d,10.424*s,.79+.101*Math.cos(2.7*d));
    }
  }
  for(const [a,b,t] of [[744,747.86,-10.15],[751.14,757.1,-10.14],[765.3,771.7,-12.49]]){
    for(let d=a;d<b;d+=.743)shrub(d,t,.8);
  }
  for(const d of [712.4,719.21,726.39,733.47,746.86,754.1,761.23,768.24,775.63,782.67]){
    const [x,z]=pos(d,d<730?-11.57:-12.41);
    items.push({x,z,k:1,s:.937+.045*Math.sin(d),stretch:1.19,azimuth:d});
  }
  for(const d of [708,716.82,724.34,732.3,740.3,744.72,753.78,758.9,765,772,780.1,787]){
    const [x,z]=pos(d,-12.36);
    items.push({x,z,k:2,s:1.44,stretch:1.12,c:[.47,.68,.26],azimuth:d});
  }
  for(const d of [768.3,777.34,786.46]){
    const [x,z]=pos(d,11.12);
    items.push({x,z,k:0,s:.825,stretch:1.16,azimuth:d,crown:1});
  }
  return items;
}
