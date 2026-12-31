// 湖畔豪庭, broad houses facing the water. The aerial and the Kfang street
// photographs show flat decks, a mixture of open and enclosed loggias and
// bowed corners. The individual alterations here are representative.
// Reading the broad roofs from north to south, across the five paths.
// Andy's Bilibili aerial BV1bR4y1w7YC (01:30–03:05) runs in reverse.
const decks=['dwrrrr','dwdg','rdrr','rrdwwr','wddwdd','ddddrr'].join('');
const deckColour={r:'#b87363',d:'#625b57',w:'#dad7cb',g:'#7c8851'};
const paving=['#dec9ac','#d2baa0','#d2bfac','#d3c9b9','#bcae98'];
// The last broad garden beside 环湖南路 is grass in the 01:21 aerial.
export const hupanYard=({front,index})=>front<0&&index===31?['hedge','#a0bc77']:['pave',paving[index%5]];
export const hupanDeckTint=i=>deckColour[decks[i]]??deckColour.r;
export const hupanEastDoor=site=>-.065*site.width;
export const hupanEastGarage=site=>.244*site.width;
export function hupanEast({block,windowBay,quad,lin,rng,buf,point},site){
  const {width:w,depth:d,foundation,index:i,seed}=site;
  const rand=rng(seed),a=w/2-.35,b=d/2,fh=3.2,H=3*fh;
  const wall=lin(['#efede6','#faf9f4','#e5e5df','#ede8db'][rand()*4|0]);
  const trim=lin('#fbfaf5'),stone=lin('#c5beb0'),shadow=lin('#918d85');
  const frame=['#313c40','#515a53','#d7d4c9','#544238'][i%4],metal=lin(frame);
  const bronze=lin('#473932'),wood=lin(i%2?'#693d2c':'#48342d'),gold=lin('#b99657');
  const panes=lin(['#324e50','#45615e','#2e4242'][i%3]);
  const roof=lin(hupanDeckTint(i)).map(c=>c*(.87+rand()*.2));
  const garage=hupanEastGarage(site),entry=hupanEastDoor(site),span=.35*w;
  block(0,foundation,0,2*a,H-foundation,d,wall);
  block(0,foundation,0,2*a+.09,.12-foundation,d+.07,stone);
  for(let j=1;j<=3;j++){
    block(0,j*fh-.23,0,2*a+.24,.20,d+.26,trim);
    block(0,j*fh-.265,0,2*a+.13,.036,d+.13,shadow);
  }

  // Segmental arches in front of the recessed, straight-topped doors.
  // The soffit follows the same arc as the face of the lintel.
  function arch(x,width,spring,rise,projection){
    const v=b+projection,r=width/2;
    for(let n=0;n<10;n++){
      const edge=k=>{
        const t=k/5-1;
        return [x+r*t,spring+rise*(1-t*t),v];
      };
      const p=edge(n),q=edge(n+1);
      quad('plain',[p,q,[q[0],2.95,v],[p[0],2.95,v]],trim);
      quad('white',[[p[0],p[1],b+.095],[q[0],q[1],b+.095],q,p],stone);
      quad('white',[p,q,[q[0],q[1]+.065,v+.04],[p[0],p[1]+.065,v+.04]],stone);
      quad('white',[[p[0],p[1]+.065,v+.04],[q[0],q[1]+.065,v+.04],
        [q[0],q[1]+.065,v],[p[0],p[1]+.065,v]],trim);
    }
    for(const s of [-1,1]){
      const x0=x+s*(r+.144);
      block(x0,0,b+projection/2,.288,2.95,projection,trim);
      block(x0,0,b+projection/2,.36,.34,projection+.08,stone);
      block(x0,spring-.12,b+projection/2,.35,.12,projection+.075,stone);
    }
    block(x,2.95,b+projection/2,width+.75,.13,projection+.12,trim);
  }
  arch(entry,1.72,2.14,.39,.715);
  arch(garage,span,2.27,.23,.45);
  block(entry,.02,b+.055,1.84,2.77,.11,bronze,'metal');
  for(const s of [-1,1]){
    const u=entry+s*.393;
    block(u,.097,b+.122,.76,2.19,.063,wood,'white');
    for(const y of [.29,1.27])
      block(u,y,b+.16,.583,.818,.03,bronze,'white');
    block(entry+s*.078,.87,b+.215,.036,.39,.072,gold,'metal');
    for(const y of [.875,1.20])block(entry+s*.078,y,b+.173,.048,.048,.09,gold,'metal');
    const light=entry+s*1.01;
    block(light,1.58,b+.775,.15,.3,.162,bronze,'metal');
    block(light,1.625,b+.851,.11,.194,.05,lin('#ffedc0'),'white');
    for(const y of [1.58,1.82])block(light,y,b+.781,.204,.054,.211,bronze,'metal');
  }
  block(entry,2.305,b+.123,1.55,.314,.047,panes,'metal');
  block(entry,.005,b+.41,1.75,.07,.823,stone);
  block(entry+1.01,1.08,b+.732,.103,.18,.046,bronze,'metal');
  block(entry+1.01,1.125,b+.759,.051,.053,.014,gold,'metal');
  // Short tiled hood on a subset of street entrances.
  if(i%4===1){
    const l=entry-1.26,r=entry+1.26;
    quad('tile',[[l,3.42,b],[l,3.038,b+.87],[r,3.038,b+.87],[r,3.42,b]],
      trim,[[0,0],[0,.69],[1.68,.69],[1.68,0]]);
    block(entry,2.965,b+.856,2.53,.074,.066,lin('#934f37'));
  }
  // Separate garage leaves under an arched header. Some openings have
  // been screened with dark glazing in place of solid panels.
  const glazed=i%4===2;
  block(garage,0,b+.071,span+.08,2.75,.135,shadow);
  for(let n=0;n<4;n++){
    const u=garage+span*(n-1.5)/4;
    block(u,.1,b+.158,span/4-.055,2.27,.048,glazed?panes:wall,'metal');
    if(!glazed){
      block(u,1.93,b+.194,span/4-.21,.3,.029,panes,'metal');
      for(const y of [.26,1.03])block(u,y,b+.19,span/4-.21,.64,.04,stone);
    }
  }
  windowBay(-w*.311,.735,b,w*.191,1.7,3,frame);

  // Sweep a slab out from the wall to the bowed edge. Closing both ends
  // against the wall allows the upper storeys to step back independently.
  function terrace(x,width,y,side,extent,bow,guard){
    const n=8,h=.20,start=side*b;
    const edge=(k,t)=>{
      const f=k/n-.5;
      return [x+width*f,t,start+side*(extent-bow*4*f*f)];
    };
    const face=(points,c,m='white',uv)=>{
      if(side<0){points.reverse();uv?.reverse()}
      quad(m,points,c,uv);
    };
    const top=k=>edge(k,y),bottom=k=>edge(k,y-h);
    const back=p=>[p[0],p[1],start];
    const rim=[back(top(0)),...Array.from({length:n+1},(_,i)=>top(i)),back(top(n))];
    // The slab is convex. Share the bowed edge and fan from one rear
    // corner instead of splitting the hidden wall edge at every bay.
    const slab=buf('white',site.x,site.z);
    for(const up of [1,-1]){
      const first=slab.nv;
      for(const [u,,v] of rim)
        slab.v(...point(u,up>0?y:y-h,v),0,up,0,0,0,...(up>0?stone:wall));
      for(let k=1;k<rim.length-1;k++){
        const j=first+k;
        if(side===up)slab.tri(first,j+1,j);
        else slab.tri(first,j,j+1);
      }
    }
    // Mitre the cap at each joint, including the two side returns.
    const caps=guard&&guard!=='closed'&&rim.map(([u,,v],k)=>{
      const normal=i=>{
        const dx=rim[i+1][0]-rim[i][0],dz=rim[i+1][2]-rim[i][2],l=Math.hypot(dx,dz);
        return [dz/l,-dx/l];
      };
      const [a,b]=normal(Math.max(0,k-1)),[c,d]=normal(Math.min(k,n+1));
      const scale=side*.036/(1+a*c+b*d);
      return [-scale,scale].map(t=>[u+(a+c)*t,y+.982,v+(b+d)*t]);
    });
    function balustrade(k){
      const p=rim[k],q=rim[k+1];
      const length=Math.hypot(p[0]-q[0],p[2]-q[2]);
      const panel=(lo,hi,c,m)=>face([p,q,q,p].map(([u,,v],j)=>[u,y+(j<2?lo:hi),v]),
        c,m,[[0,0],[length*.78,0],[length*.78,1],[0,1]]);
      if(guard==='closed'){
        panel(0,.35,trim,'white');
        panel(.35,2.49,lin('#b7d8d5'),'solarium');
        panel(2.49,2.56,metal,'metal');
        panel(2.56,2.91,lin('#cce0dc'),'foyer');
        panel(2.91,3,metal,'metal');
        return;
      }
      if(guard==='glass'){
        panel(0,.89,lin('#d8ede9'),'foyer');
        panel(.89,.92,metal,'metal');
      }else panel(0,.92,bronze,'rail');
      panel(.92,.982,bronze,'metal');
      face([caps[k][0],caps[k+1][0],caps[k+1][1],caps[k][1]],bronze,'metal');
    }
    for(let k=0;k<n;k++){
      const p=top(k),q=top(k+1),r=bottom(k),s=bottom(k+1);
      face([r,s,q,p],trim);
      if(guard){
        balustrade(k+1);
        if(guard==='closed')block(p[0],y,p[2],.048,3,.048,metal,'metal');
        else if(k%2===0)block(p[0],y,p[2],.047,.984,.047,bronze,'metal');
      }
    }
    for(const k of [0,n]){
      const p=top(k),r=bottom(k),s=back(r),q=back(p);
      face(k?[r,s,q,p]:[s,r,p,q],trim);
      if(guard)balustrade(k?n+1:0);
    }
    if(guard)block(top(n)[0],y,top(n)[2],.047,guard==='closed'?3:.984,.047,bronze,'metal');
  }
  // Small balcony troughs with irregular angled leaf clusters.
  function planter(x,y,v){
    block(x,y,v,1.18,.31,.37,lin('#ab795c'));
    block(x,y+.27,v,1.23,.054,.404,lin('#d3ab89'));
    block(x,y+.322,v,1.153,.012,.341,lin('#514237'));
    const leaves=['#2f6034','#779449','#588442','#467241'].map(lin);
    for(let n=0;n<40;n++){
      const u=x+rand()- .5,t=v+.24*(rand()-.5),h=y+.33;
      const a=n*2.4,dx=Math.cos(a),dz=Math.sin(a),l=.14+rand()*.23;
      const rise=.06+rand()*.34;
      quad('white',[[u,h,t],[u+dx*l*.4+dz*.062,h+.153,t+dz*l*.4-dx*.062],
        [u+dx*l,h+rise,t+dz*l],[u+dx*l*.4-dz*.062,h+.153,t+dz*l*.4+dx*.062]],
        leaves[n%4]);
    }
  }
  const flip=i%3===0?-1:1;
  // The closer street elevation carries a projecting glazed oriel beside
  // the open balconies. Side reveals are separate from the bay glazing.
  const oriel=-.245*w,ow=w*.277,project=i%3===1?.52:.29;
  block(oriel,fh-.214,b+project/2,ow+.46,H-fh+.216,project,wall);
  for(let j=1;j<=3;j++){
    block(oriel,j*fh-.167,b+project/2,ow+.61,.168,project+.36,trim);
    if(j===3)continue;
    block(oriel,j*fh+.446,b+project+.071,ow+.25,.122,.218,stone);
    for(const sign of [-1,1]){
      block(oriel+sign*(ow/2+.102),j*fh+.566,b+project+.053,.168,2.045,.122,trim);
    }
  }
  for(let j=0;j<3;j++){
    const y=j*fh;
    if(j){
      windowBay(oriel,y+.565,b+project,ow,1.998,4,frame);
      windowBay(garage,y+.185,b,span-.26,2.43,4,frame);
      const closed=i%5===2&&j===1;
      terrace(garage,span+.31,y,1,.77,.42,closed?'closed':j===1?'glass':'iron');
      if(!closed&&i%3===j-1)planter(garage,y,b+.438);
    }
    for(const s of [-1,1]){
      const x=s*w*.23,wide=s===flip,width=w*(wide?.438:.407);
      windowBay(x,y+.18,-b,width-.61,2.47,wide?5:4,frame,-1);
      for(const end of [-1,1])
        block(x+end*(width/2-.16),y,-b-.081,.209,fh-.21,.184,trim);
      block(x,y+2.693,-b-.136,width-.32,.095,.33,trim);
      const reach=wide?[2.39,1.83,1.61]:[1.46,1.27,1.07];
      terrace(x,width,y+fh,-1,reach[j],wide?.71:.25,
        j===2?null:(i+j)%3===1?'glass':'iron');
      if(wide&&j===1&&i%2)planter(x-width*.25,y,-b-1.74);
      if(j===0)for(const sign of [-1,1]){
        const u=x+sign*(width*.47-.07),v=-b-reach[0]+(wide?.78:.32);
        block(u,foundation,v,.24,fh-foundation-.2,.24,trim);
      }
    }
    // Tall glazed stairs and smaller clerestory openings on the sides.
    for(const s of [-1,1]){
      windowBay(s*a,y+.64,-.29*d,1.66,1.78,2,frame,2*s);
      windowBay(s*a,y+1.27,.204*d,1.27,1.14,2,frame,2*s);
    }
  }
  terrace(garage,span+.31,H,1,.716,.38,null);
  // Rain downpipes, service condensers, projecting cornice returns.
  for(const s of [-1,1]){
    block(s*(a+.159),0,d*.117,.08,H,.081,trim);
    for(const j of [1,2]){
      const h=j*fh+.74;
      block(s*(a+.158),h,d*.016,.292,.58,.85,stone,'metal');
      for(let n=0;n<5;n++)
        block(s*(a+.308),h+.105+n*.087,d*.016,.024,.036,.66,shadow,'metal');
    }
  }

  // Low parapets, expansion strips, rooftop access and raised skylight.
  block(0,H-.034,0,2*a+.1,.09,d+.13,roof);
  for(const s of [-1,1]){
    block(s*a,H,0,.148,.36,d+.2,trim);
    block(0,H,s*b,2*a,.36,.148,trim);
    block(0,H+.057,s*d*.241,2*a-.18,.016,.095,stone);
    block(s*a,H+.36,0,.218,.058,d+.264,stone);
    block(0,H+.36,s*b,2*a-.218,.058,.218,stone);
  }
  block(w*.113,H+.057,0,.086,.016,d-.18,stone);
  const sx=-w*.189,sz=d*.256;
  block(sx,H,sz,3.09,.52,2.51,wall);
  block(sx,H+.52,sz,3.29,.094,2.68,trim);
  block(sx,H+.615,sz,2.67,.045,2.081,panes,'metal');
  for(let n=-1;n<=1;n++)block(sx+n*.67,H+.655,sz,.059,.044,2.11,metal,'metal');
  if(decks[i]==='g'){
    for(let j=0;j<4;j++){
      block(-.12*w,H+.084,-d*.378+j*1.39,.42*w,.227,.94,stone);
      block(-.12*w,H+.3,-d*.378+j*1.39,.42*w-.14,.24,.84,lin('#65803a'),'hedge');
    }
  }
}
