// Windows on 绿怡十六街 and 绿怡十七街.
// Read each wall from its outside corner towards the entrance.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const edges=new Map([
  ['1.2,-503.5,8.3,-503.5','nw'], ['20.6,-503.5,27.7,-503.5','ne'],
  ['8,-488.7,0.8,-488.7','sw'], ['27.4,-488.7,20.3,-488.7','se'],
  ['33.3,-503.5,40.4,-503.5','nw44'],['52.7,-503.5,59.8,-503.5','ne44'],
  ['40,-488.7,32.9,-488.7','sw51'],['59.5,-488.7,52.4,-488.7','se51'],
  ['65.3,-503.3,72.4,-503.3','nw43'],['84.7,-503.3,91.9,-503.3','ne43'],
  ['72.1,-488.8,65,-488.8','sw50'],['91.5,-488.8,84.4,-488.8','se50']
]);
export const casementWing=(a,b)=>edges.get(a+','+b);

// Ground up in pairs of slots, outside to inside. The upper floors
// repeat the best visible sequence when obscured by a crown or tree.
// F = full condenser, B = smaller louvred box, S = slot only.
// The camera at the northeast corner also sees a raised condenser.
const stacks={
  nw44:'FBFFBBFBSF',ne44:'BFFFBFFBSB',sw51:'BBFFSSFBBS',se51:'BBFFSBFBSB',
  nw43:'BFFFBFFSBS',ne43:'BSFFBBFFBS',sw50:'BBBBSSFBSS',se50:'SSFFBBFFBS',
  sw901:'BBBBFFBBSS',se901:'BBFFFBFBSB',sw903:'FFBBSSBBFB',se903:'BFFFFBFBSB',
  sw900:'FFFBBBSFSF',se900:'FFFBBSFBSS',
  nw913:'FFFFBBSSFS',ne913:'FFFFSFBFBB',nw915:'FFFSSFFBBS',ne915:'SSBBSSBFFB',
  nw40:'BFFSFBBSBB',ne40:'FFBBFBBSFS'
};

const umber=[.062,.052,.043],bronze=[.113,.1,.082],dark=[.031,.034,.028],
  chalk=[.78,.754,.697],stone=[.576,.517,.421],grey=[.42,.4,.35];
const glass=[[.085,.145,.138],[.156,.22,.213],[.13,.158,.169],[.205,.235,.222]];
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function casements({wing,edge},{P,L,Q,metal,hi,roof,course,panel,buf,cx,cz,bi,fits,env}){
  const north=wing[0]==='n',west=wing[1]==='w',dir=north?1:-1;
  const U=u=>north===west?u:L-u;
  const n=[0,0,dir],angle=north?0:Math.PI;
  const band=(u,r,y,h,d,c)=>course(U(u)-r,U(u)+r,y,y+h,d,c,true);
  // Only the southern pair at the arched stair has one narrow sash
  // and a vertical stack of condensers instead of three full windows.
  const bank=stacks[wing],three=north||!!bank;
  const panes=three?[[1.327,1.92],[3.978,2.02],[6.028,1.714]]:[[1.69,2.368],[5.926,1.29]];
  const piers=three?[.142,2.621,5.158]:[.187,3.184];
  for(const u of piers)band(u,.167,hi,roof-hi-.387,.341,chalk);
  const mid=panes[0][0],r=piers[1]*.5;
  band(mid,r+.143,hi+5.87,.144,.478,stone);
  band(mid,r+.192,hi+6.014,.084,.528,chalk);
  if(!['sw','sw50','se50'].includes(wing)){
    const v=hi+5.477;
    band(mid,r-.116,v-.328,.67,.329,chalk);
    for(const side of [-1,1]){
      const u=mid+side*(r/2+.088);
      band(u,r/2-.219,v-.193,.059,.37,grey);
      band(u,r/2-.219,v-.134,.038,.38,chalk);
    }
    const arc=(i,s,d)=>P(U(mid)+s*Math.cos(i*Math.PI/8),v+s*Math.sin(i*Math.PI/8),d);
    for(let i=0;i<16;i++){
      Q.quad(arc(i,.25,.394),arc(i,.311,.394),arc(i+1,.311,.394),arc(i+1,.25,.394),n,uv,i<8?stone:chalk);
      Q.quad(arc(i,.311,.394),arc(i,.319,.32),arc(i+1,.319,.32),arc(i+1,.311,.394),n,uv,grey);
    }
    for(let j=0;j<8;j++){
      const a=j*2;
      Q.quad(P(U(mid),v,.391),arc(a,.255,.391),arc(a+1,.255,.391),arc(a+2,.255,.391),n,uv,chalk);
    }
  }
  for(let f=0;f<5;f++){
    const base=hi+3.1*f;
    for(const [k,[u,w]] of panes.entries()){
      const outer=k===0,x=U(u),l=x-w/2,b=x+w/2;
      const slot=wing==='se'&&!f&&outer;
      const raised=wing==='ne43'&&!f&&k===1;
      const covered=wing==='se50'&&!f&&outer;
      const sill=base+(slot?1.784:!f&&outer?.03:.526),head=base+(covered?2.417:raised?1.926:slot?2.308:outer?f===1?1.994:2.55:2.194);
      const depth=outer?.282:three?.245:.062;
      const id=wallSeed(bi,edge,(north===west?k:k===2?2:1-k)+64*f);
      const g=buf(apartmentGlass(env,id),cx,cz);
      course(l,b,sill,head,depth,umber,true);
      g.quad(P(l+.047,sill+.054,depth+.009),P(b-.047,sill+.054,depth+.009),
        P(b-.047,head-.052,depth+.009),P(l+.047,head-.052,depth+.009),n,
        [[.002,.002],[.248,.002],[.248,.248],[.002,.248]],glass[id%4],id,[.66,.72,1,.92]);
      band(u,w/2+.035,sill-.089,.089,depth+.062,stone);
      const split=w<1.4?[x]:[l+w*.279,b-w*.279];
      for(const a of split)panel(metal,a-.026,a+.026,sill,head,depth+.018,bronze);
      if(!f&&(wing==='nw44'||wing==='nw915')&&!outer){
        for(let j=1;j<=4;j++){
          const a=l+w*j/5;
          panel(metal,a-.019,a+.019,sill,head,depth+.024,chalk);
        }
        for(const h of [.54,1.08])panel(metal,l,b,sill+h,sill+h+.037,depth+.031,chalk);
      }
      if(slot||(!f&&outer))continue;
      if(split.length===2)for(const s of [-1,1]){
        const hinge=s<0?l:b,t=hinge-s*w*.279;
        const open=wing==='nw'&&(f===2||f===1&&k!==2||f===4&&k===1&&s===1)||
          wing==='ne'&&outer&&f===2&&s===1||wing==='se'&&f>=2&&f<5&&s!==(f===4?1:-1);
        const h=sill+.44;
        panel(metal,Math.min(hinge,t),Math.max(hinge,t),h-.024,h+.024,depth+.023,umber);
        if(!open)continue;
        // A narrow outward-opening leaf. The glass and rails turn together.
        const pt=(u,v)=>P(hinge+(t-hinge)*u*.69,h+(head-h)*v,depth+.031+u*.365);
        const face=(a,b,c,d,color)=>metal.quad(pt(a,c),pt(b,c),pt(b,d),pt(a,d),[s*dir*.705,0,dir*.709],uv,color);
        face(.067,.925,.029,.97,[.135,.239,.238]);
        face(0,.067,0,1,umber);face(.925,1,0,1,umber);
        face(.067,.925,0,.029,umber);face(.067,.925,.97,1,umber);
      }
    }

    const vent=(u,y,mode)=>{
      const x=U(u);
      band(u,.484,y-.089,.089,.561,wing==='ne'&&!f?stone:grey);
      panel(Q,x-.373,x+.373,y,y+.56,.033,dark);
      if(mode==='fan'){
        fits.push([3,...P(x,y+.35,.044),angle,1,1,[.866,.83,.733]]);
      }else if(mode==='box'){
        band(u,.317,y,.464,.455,chalk);
        panel(metal,x-.28,x+.28,y+.04,y+.422,.463,dark);
        for(let j=0;j<6;j++)panel(metal,x-.27,x+.27,y+.07+j*.057,y+.087+j*.057,.473,bronze);
      }
    };
    if(bank){
      for(const [j,u] of [3.927,6.05].entries()){
        const c=bank[2*f+j];
        const twin=!f&&(wing==='nw915'&&!j||wing==='se900'&&!j||wing==='se903'&&j);
        if(twin){
          // Two units on a common support in the east court. Keep the
          // gap beside the divider clear of both the box and its fan.
          for(const side of [-1,1])vent(u+side*.485,base+2.388,wing==='se903'&&side===-1?'box':'fan');
          continue;
        }
        if(wing==='ne43'&&!f&&!j){
          vent(u,base+2.039,'box');
          vent(u,base+2.691,'fan');
          continue;
        }
        const y=base+(wing==='se50'&&!f?2.678:2.388);
        vent(u,y,c==='F'?'fan':c==='B'?'box':'slot');
      }
    }else if(north){
      for(const u of [3.927,6.05]){
        vent(u,base+2.388,(!f&&west||f===1||f===3&&u>5||f===4&&u<5)?'fan':f===3?'slot':'box');
      }
    }else{
      const y=base+1.695;
      vent(4.188,y,west?f===4?'fan':'box':f===3?'box':'fan');
      band(4.188,.498,y+.724,.084,.586,stone);
    }
  }
}

// The arch neighbours have simple uprights and a pair of iron diamonds
// between each two piers. The line of the existing plinth stays in place.
export function diamondRail({buf},x,y,X,Y,z,dir,inlay=dark){
  const M=buf('metal',x,z),at=(u,h)=>[x+u*(X-x),y+u*(Y-y)+h,z];
  const n=[0,0,dir];
  const line=(u,h,v,H,w=.018,color=dark)=>{
    const k=w*.5/Math.hypot((v-u)*(X-x),H-h);
    const dx=(h-H)*k/(X-x),dy=(v-u)*(X-x)*k;
    M.quad(at(u-dx,h-dy),at(v-dx,H-dy),at(v+dx,H+dy),at(u+dx,h+dy),n,uv,color);
  };
  for(const h of [.366,1.135,1.392])line(0,h,1,h,.027);
  for(let j=1;j<=15;j++)line(j/16,.318,j/16,j===8?1.514:1.392);
  for(const a of [.25,.75])for(const s of [-1,1]){
    line(a,1.38,a+s*.061,1.18,.03,inlay);
    line(a+s*.061,1.18,a,.98,.03,inlay);
    if(inlay!==dark)line(a-s*.029,1.084,a+s*.029,1.276,.019,inlay);
  }
  for(const s of [7,9])line(s/16,1.392,s/16,1.514);
  line(7/16,1.514,9/16,1.514,.024);
}

export function casementPatio(W,wing,lo,z,from,porch){
  const {box,lin,cyl,buf}=W;
  const north=wing[0]==='n',west=wing[1]==='w';
  const y=lo-(north?.142:.054),dir=north?1:-1,front=z-dir*.105;
  const [l,r,wall]=north?(west?[1.404,8.3,-503.5]:[20.6,27.508,-503.5]):
    west?[1.01,8,-488.7]:[20.3,27.19,-488.7];
  const mid=(l+r)/2,d=Math.abs(front-wall),Q=buf('white',mid,z);
  const P=(u,h,v)=>[u,y+h,wall+v*dir];
  box('plain',mid,y-.749,(wall+front)/2,r-l,.741,d,'#b5a38c');
  const join=west?r:l,depth=Math.abs(front-porch);
  box('plain',(from+join)/2,y-.74,(front+porch)/2,Math.abs(from-join),.74,depth,'#d4bd9a');
  W.walls.push([from,z,from,porch]);
  const tint=lin(north?'#d4b894':'#c59d81'),light=lin('#eee1cf'),um=lin('#936f54');
  const mosaic=wing==='ne',N=mosaic?28:14;
  for(let i=0;i<N;i++)for(let j=0;j<6;j++){
    const x=l+(r-l)*i/N,X=x+(r-l)/N-.006,a=d*j/6,b=a+d/6-.006;
    const pt=(p,q)=>P(x+p*(X-x),.001,a+q*(b-a));
    if(mosaic){
      const even=(i+j)%2===0;
      Q.quad(pt(0,0),pt(0,1),pt(1,1),pt(1,0),[0,1,0],uv,even?tint:light);
      Q.quad(P((X+x)/2,.004,a),P(x,.004,(a+b)/2),P((X+x)/2,.004,b),P(X,.004,(a+b)/2),
        [0,1,0],uv,even?light:um);
    }else Q.quad(pt(0,0),pt(0,1),pt(1,1),pt(1,0),[0,1,0],uv,(i+2*j)%5?tint:light);
  }
  // End wall behind the last pier. The entrance lies on the other side.
  const edge=west?l:r;
  box('plain',edge,y-.689,(wall+front)/2,.091,.69,d,'#c1b49f');
  W.walls.push([edge,z,edge,wall]);
  const pot=(x,v,h,k)=>{
    const Z=wall+v*dir,base=y+h;
    cyl('plain',x,base,Z,.083,.188,k%2?'#9a5944':'#8e7761',7,.119);
    cyl('plain',x,base+.176,Z,.124,.028,'#996f50',7);
    for(let i=0;i<7;i++){
      const a=(i+2*k)*2.4,c=Math.cos(a),s=Math.sin(a),H=.341+(i%3)*.092+.32*Math.sin(k*2.142)**2;
      const p=(u,h,v)=>[x+u*c-v*s,base+h,Z+u*s+v*c];
      Q.quad(p(0,.198,0),p(.073,H*.82,.067),p(.173,H,0),p(.073,H*.82,-.067),
        [-.8*c,.6,-.8*s],uv,i%3?[.099,.229,.064]:[.209,.312,.08]);
    }
  };
  if(mosaic){
    // Long low bench and rough pink courses around the ground windows.
    for(const x of [21.53,23.22,24.82])box('plain',x,y,-502.43,.19,.353,.426,'#94714d');
    box('plain',23.175,y+.353,-502.43,3.881,.097,.492,'#cba683');
    for(const h of [.367,.513,2.438])box('plain',22.75,y+h,-503.145,4.115,.128,.197,'#bb9779');
  }else if(north){
    // The awning has a brown top and a scalloped lower border.
    const x=1.254,w=2.937;
    Q.quad(P(x,2.894,.283),P(x+w,2.894,.283),P(x+w,2.43,2.135),P(x,2.43,2.135),[0,.97,.243],uv,bronze);
    for(let i=0;i<24;i++){
      const a=x+w*i/24,b=x+w*(i+1)/24;
      Q.quad(P(a,2.435,2.135),P(b,2.435,2.135),P(b,i%2?2.224:2.145,2.135),
        P(a,i%2?2.145:2.224,2.135),[0,0,1],uv,umber);
    }
    for(const a of [1.345,4.086])box('metal',a,y+2.405,-502.27,.025,.034,1.948,'#796744',0,.245);
    for(let i=0;i<8;i++)pot(1.84+i*.802,2.25,0,i);
  }else if(west){
    for(let i=0;i<7;i++)pot(1.562+i*.948,1.764,0,i);
    box('hedge',2.929,y+.18,-490.162,3.24,1.19,.426,'#a4b671');
  }else{
    // A metal frame over rows of pots, with an open shelf below.
    for(const a of [20.669,23.894,26.968]){
      box('metal',a,y,-490.759,.054,2.74,.054,'#666257');
      box('metal',a,y+2.684,-489.773,.057,.056,2.109,'#837868');
    }
    for(const v of [-489.101,-490.764])
      box('metal',23.814,y+2.702,v,6.51,.047,.066,'#716c5d');
    for(const a of [20.916,23.234,24.111,26.832])
      box('metal',a,y,-490.458,.037,1.172,.402,'#62564b');
    box('plain',23.88,y+1.172,-490.458,6.32,.061,.393,'#b7a890');
    for(let i=0;i<12;i++)pot(21.13+i*.491,1.752,1.233,i);
    box('plain',23.83,y+.094,-490.866,6.352,.846,.045,'#817460');
  }
}
