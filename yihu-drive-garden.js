// Shorter entrance beds and perpendicular bays either side of the alley.
// See docs/yihu-drive.md for the 2017 views and site fit.
import {crest,digit} from './yihu-one-garden.js';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const chalk=[.866,.831,.794],iron='#242525',kerb=[.286,.252,.223];

export function patch({ground,buf},x,z,w,d,col,material='lane',h=.12){
  const tile=buf(material,x,z),n=Math.ceil(w),m=Math.ceil(d);
  const point=(i,j)=>{
    const u=x+w*(i/n-.5),v=z+d*(j/m-.5);
    return [u,ground(u,v)+h,v];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
    tile.quad(...p,up,p.map(([a,,b])=>[a*.65,b*.65]),col);
  }
}

export function chain({ground,cyl,box,walls,buf},a,b,z,red=false,reverse=false){
  const span=b-a,B=buf('metal',a,z);
  for(const x of [a,b]){
    const y=ground(x,z)+.105;
    walls.push([x-.088,z,x+.088,z]);
    box('plain',x,y,z,.197,.072,.217,'#575045');
    for(let k=0;k<5;k++)cyl('metal',x,y+.065+k*.122,z,.047,.125,k%2?'#d09b29':iron,8);
  }
  const p=(i,h)=>{
    const t=i/16,x=a+t*span;
    return [x,ground(x,z)+.697-.139*4*t*(1-t)+h,z];
  };
  for(let i=0;i<16;i++){
    const pts=[p(i,0),p(i+1,0),p(i+1,.021),p(i,.021)],c=red&&i%4<2?[.624,.071,.056]:chalk;
    B.quad(...pts,[0,0,1],uv,c);
    if(reverse)B.quad(...pts.reverse(),[0,0,-1],uv,c);
  }
  walls.push([a,z,b,z]);
}

// The 3座 views show a narrow second window below the domed black hood.
// Both lenses use the existing night material. The lower edge sits in the bed.
function bedLight({buf,lin,ground},x,z){
  const body=buf('metal',x,z),glass=buf('shoreLens',x,z),y=ground(x,z);
  const dark=lin(iron),light=lin('#fcf3c2');
  const ring=(h,r)=>Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y+h,z+r*Math.sin(i*Math.PI/4)]);
  let lower=ring(.401,.083);
  for(const [h,r,lens] of [[.615,.083,true],[.636,.083],[.66,.083,true],[.712,.071],[.748,.034]]){
    const upper=ring(h,r);
    const k=(lower[0][0]-upper[0][0])*Math.cos(Math.PI/8)/(upper[0][1]-lower[0][1]),g=1/Math.hypot(1,k);
    for(let i=0;i<8;i++){
      const j=(i+1)%8,a=(i+.5)*Math.PI/4;
      (lens?glass:body).quad(lower[i],upper[i],upper[j],lower[j],
        [g*Math.cos(a),g*k,g*Math.sin(a)],uv,lens?light:dark);
    }
    lower=upper;
  }
  for(let i=1;i<7;i+=2)body.quad(lower[0],lower[i+2],lower[i+1],lower[i],up,uv,dark);
}

function drop(W,t,items){
  const {ground,buf,box,walls,ball}=W,{x,z,yihuDrive}=t.lobby,third=yihuDrive===1127;
  const edge=third?917.16:917.112;
  patch(W,x,(edge+z-.095)/2,23.26,edge-z+.095,[.383,.342,.302]);
  patch(W,x,edge-.242,23.26,.197,kerb,'plain',.128);
  const soil=buf('hedge',x,916),bed=buf('lane',x,916);
  const q=(j,d,h)=>{
    const a=Math.PI*(j/18-.5),u=x+4.031*Math.sin(a);
    const v=916.09+d*Math.sqrt(1-Math.sin(a)**8);
    return [u,ground(u,v)+h,v];
  };
  const front=third?[1.69,.148,.369]:[1.17,1.15,.411],leaf=third?[.606,.403,.258]:[.532,.81,.443];
  const section=[[-.588,.092],[-.588,.221],[-.501,.221],[-.471,.538],
    [.052,.571],[.095,.436],[.498,.423],[.509,.221],[.588,.221],[.588,.092]];
  let left=section.map(r=>q(0,...r));
  for(let j=0;j<18;j++){
    const right=section.map(r=>q(j+1,...r));
    for(let k=0;k<9;k++){
      const p=[left[k],left[k+1],right[k+1],right[k]];
      const d=section[k+1][0]-section[k][0],h=section[k+1][1]-section[k][1],w=Math.hypot(d,h);
      const stone=k<2||k>6;
      (stone?bed:soil).quad(...p,[0,d/w,-h/w],
        p.map(([u,,v],i)=>[u*.57,(k+(i===1||i===2?1:0))*.21+v*.27]),stone?kerb:k<5?leaf:front);
    }
    for(const k of [0,9])walls.push([left[k][0],left[k][2],right[k][0],right[k][2]]);
    left=right;
  }
  crest(W,x,916.124,third?3:2);
  for(const s of [-1,1]){
    bedLight(W,x+2.19*s,916.41);
    if(third){
      const U=x+3.648*s;
      ball('hedge',U,ground(U,916.09)+.647,916.09,.472,'#617739',1.24);
    }
    // Plant the two sheltered corners, clear of the stair and car ends.
    for(let j=0;j<4;j++){
      const X=x+s*(4.405+.327*j),Z=z+.434;
      items.push({x:X,z:Z,k:2,s:.71,c:j%2?[.745,.35,.252]:leaf});
    }
    const u0=x+s*3.718;
    box('metal',u0,ground(u0,z)+.041,z+.111,1.13,.323,.364,'#685449');
  }
  chain(W,x-3.416,x+3.416,916.859,!third);
}

// Low green post and enamel speed disc. All lettering is geometry.
export function speedDisc({buf,ground,cyl,walls},x,z){
  const y=ground(x,z),h=y+2.071;
  cyl('metal',x,y-.11,z,.045,2.241,'#398661',9);
  walls.push([x-.065,z,x+.065,z]);
  const B=buf('white',x,z);
  for(const [r,d,c] of [[.313,.046,[.116,.204,.145]],[.313,.057,[.594,.043,.039]],[.253,.066,chalk]]){
    const p=i=>[x+r*Math.cos(i*Math.PI/12),h+r*Math.sin(i*Math.PI/12),z+d];
    for(let i=1;i<23;i+=2)B.quad(p(0),p(i),p(i+1),p(i+2),[0,0,1],uv,c);
  }
  for(const n of [2,0])digit(B,n,(u,v)=>[x+(n?-.095:.095)+u*.259,h+v*.259,z+.078],[.023,.024,.022]);
}

function corner(W){
  speedDisc(W,231.476,913.625);
  const {box,ground,cyl,ball,walls}=W;
  const X=232.66,Z=914.63,Y=ground(X,Z);
  walls.push([X-.116,Z,X+.116,Z]);
  cyl('metal',X,Y-.12,Z,.102,.631,iron,9,.074);
  cyl('metal',X,Y+.42,Z,.061,3.326,iron,9);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.325,u=.489*Math.cos(a),v=-.489*Math.sin(a);
    box('metal',X+u/2,Y+3.586,Z+v/2,.551,.049,.057,iron,a);
    cyl('metal',X+u,Y+3.568,Z+v,.047,.253,iron,8);
    ball('shoreLens',X+u,Y+3.921,Z+v,.168,'#dbc597');
    cyl('metal',X+u,Y+4.051,Z+v,.119,.049,iron,8,.064);
  }
}

export function pavers(W,x,z){
  const {buf,ground}=W;
  patch(W,x,z,5.526,10.875,[.332,.306,.237]);
  // Small staggered grass-filled voids on the two concrete beds. Sample
  // the same local slope as the lane surface under each tyre.
  const B=buf('plain',x,z);
  for(let j=0;j<31;j++)for(let i=0;i<15;i++){
    const u=x+(i-7)*.351+(j%2?-.087:.087),v=z+(j-15)*.349;
    const p=(a,b)=>[u+a,ground(u+a,v+b)+.126,v+b];
    B.quad(p(-.116,0),p(0,.125),p(.116,0),p(0,-.125),up,uv,
      (i+3*j)%4?[.112,.124,.058]:[.14,.086,.055]);
  }
}

function parking(W,items){
  for(const s of [-1,1]){
    const x=227.9+s*5.457;
    pavers(W,x,907.55);
    // The row ends short of the pedestrian turning space and the 20 disc.
    const X=x+.619*s;
    chain(W,X-2.25,X+2.25,916.736);
    for(let j=0;j<12;j++){
      const u=x+s*(j*.612-2.124),z=914.91+.461*Math.cos(j*.376);
      items.push({x:u,z,k:2,s:1.139,c:j%3?[.548,.742,.331]:[.766,.874,.446]});
    }
    for(let j=0;j<9;j++)items.push({x:x-s*1.416,z:894.26+j*.866,k:2,s:1.27,
      c:j%4?[.617,.783,.519]:[.838,.211,.372]});
  }
  corner(W);
}

// Narrow concrete paths to the service stacks, beyond the two lobbies.
// Keep scooters to one side and leave the central walking line open.
function path({buf,ground,box,cyl,ball,walls},items,third){
  const x=third?242.67:213.27,s=third?-1:1;
  const start=third?905.61:904.94,end=third?917.16:917.117;
  const env={buf,ground},u=x+1.72*s;
  patch(env,x,(start+end)/2,2.12,end-start,[.341,.305,.274]);
  patch(env,u,913.36,1.32,7.42,[.277,.258,.212]);
  for(let i=0;i<(third?3:2);i++){
    items.push({k:5,x:u,z:915.859-i*1.74,s:(1.27+.44*(i%2))*s,c:i%2?[.333,.043,.057]:[.041,.039,.046]});
  }
  const X=u+1.091*s,z=915.681,y=ground(X,z);
  cyl('metal',X,y-.132,z,.049,2.697,iron,8);
  cyl('metal',X,y+.07,z,.138,.419,iron,9,.082);
  walls.push([X-.091,z,X+.091,z]);
  ball('shoreLens',X,y+2.747,z,.192,third?'#fcf8d7':'#e6c17d');
  cyl('metal',X,y+2.733,z,.198,.033,iron,12);
  cyl('metal',X,y+2.902,z,.116,.042,iron,9,.047);
  for(let j=0;j<7;j++){
    const Z=907.803+j*1.291;
    items.push({k:2,x:x-1.602*s,z:Z,s:.89,c:j%4?[.672,.852,.419]:[1.27,.456,.161]});
    items.push({k:2,x:X+.267*s,z:Z,s:.966,c:[.591,.818,.386]});
  }
  if(third){
    const V=X+1.766*s;
    items.push({k:0,x:V,z:912.08,s:.839,crown:1,stretch:1.1,c:[.72,.831,.661],azimuth:1.97});
  }else for(const q of [X+.814,X+1.462]){
    const Y=ground(q,915.391);
    box('plain',q,Y,915.391,.537,.828,.532,'#274581');
    box('plain',q,Y+.821,915.391,.591,.064,.573,'#335484');
    walls.push([q-.274,915.391,q+.274,915.391]);
  }
}

export function driveGarden(W,t,items){
  drop(W,t,items);
  path(W,items,t.lobby.yihuDrive===1127);
  if(t.lobby.yihuDrive===1125)parking(W,items);
}
