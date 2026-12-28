// West elevation above the existing porch of 3座. Four chamfered
// windows flank two recessed balconies on each residential floor.
import {wingElevation} from './horizon-seven.js';
import {threeFace} from './horizon-three-plan.js';
const white='#f0f0ec',lip='#e5e5df',trim='#425553',glass='#b3d3cc';
const corners=[[-1.332,0],[-.957,.796],[.957,.796],[1.332,0]];
const down=[0,-1,0],up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const stacks=[-9.053,-5.359,5.359,9.053];
const base=22.95;
export function bayFront(name,p,i){
  return name==='3座'&&i===9&&p.length===12&&p[9][0]===1265.8&&p[9][1]===332.7&&!!threeFace(p,10);
}

// The higher windows reuse the white cells of the apartment atlas in
// compact mode. Keep the same folded silhouette and height to the crown.
export function bayWall(W,p,lo,top,compact){
  const {x,z,L,pt,panel,normal,window,plain}=wingElevation(W,p,9,lo);
  const middle=L/2,first=15.5,high=top-lo,crown=high-7.6;
  panel(0,L,6.2,high,0,white);
  panel(0,L,crown,high-1.4,.026,'#ffffff',W.buf('solarium',x,z),.026,8);
  const room=(l,r,d,D,k)=>{
    const a=pt(l,first,d),b=pt(r,first,D);
    W.buf('compactTower',x,z).quad(a,b,pt(r,crown,D),pt(l,crown,d),normal(a,b),
      [[.226,5],[.774,5],[.774,15],[.226,15]],[1.875,1.961,1.987],9*240+k);
  };
  for(const offset of stacks){
    const u=middle+offset;
    for(let k=0;k<3;k++){
      const [a,d]=corners[k],[b,D]=corners[k+1],l=u+a,r=u+b;
      if(compact){room(l,r,d+.028,D+.028,11);continue}
      for(let j=5;j<15;j++){
        const y=j*3.1;
        panel(l,r,y,y+.622,d,lip,plain,D);
        panel(l,r,y+.622,y+2.828,d,glass,window,D);
        panel(l,r,y+2.828,y+3.1,d,white,plain,D);
        panel(l,r,y+2.473,y+2.523,d+.018,trim,plain,D+.018);
      }
    }
  }
  if(compact)room(middle-3.194,middle+3.194,.037,.037,13);
  else for(let j=5;j<15;j++){
    const y=j*3.1;
    panel(middle-3.219,middle+3.219,y+.18,y+2.737,.038,'#758f90',window,.038,4);
  }
}

function baySills(W,p){
  const {L,pt,panel,plain,window}=wingElevation(W,p,9,base),middle=L/2;
  for(const offset of stacks){
    const u=middle+offset;
    const plate=(y,n,c)=>{
      const q=corners.map(([a,d])=>pt(u+a,y,d));
      plain.quad(...(n===up?q:q.reverse()),n,uv,W.lin(c));
    };
    plate(6.139,down,'#bab9b2');
    plate(46.5,up,white);
    for(let j=2;j<5;j++){
      const h=j*3.1;
      for(let k=0;k<3;k++){
        const [a,d]=corners[k],[b,D]=corners[k+1],l=u+a,r=u+b;
        panel(l,r,h-.061,h+.622,d,lip,plain,D);
        panel(l,r,h+.622,h+2.828,d,glass,window,D);
        panel(l,r,h+2.828,h+3.042,d,white,plain,D);
        panel(l,r,h+2.397,h+2.459,d+.023,trim,plain,D+.023);
        const f=.064/(b-a),dd=(D-d)*f;
        panel(l,l+.064,h+.622,h+2.828,d+.028,trim,plain,d+dd+.028);
        panel(r-.064,r,h+.622,h+2.828,D-dd+.028,trim,plain,D+.028);
      }
      panel(u-.971,u+.971,h+.59,h+.653,.839,trim);
    }
  }
  // The narrow casement on the north end is visibly ajar.
  const u=middle+stacks[0]-1.332;
  for(const [y,Y,c,m]of [[6.861,6.921,trim,plain],[6.921,8.521,'#729795',window],[8.521,8.579,trim,plain]])
    panel(u-.342,u+.331,y,Y,1.082,c,m,.794);
  panel(u-.347,u-.286,6.861,8.579,1.09,trim,plain,1.064);
}

function balconies(W,p){
  const {x,z,L,pt,n,panel,flat,plain,window}=wingElevation(W,p,9,base);
  const mid=L/2,l=mid-3.496,r=mid+3.496;
  // The bottom balcony and its side rails are part of the lobby canopy.
  // Above it, a continuous painted pier divides two separate door bays.
  panel(mid-.133,mid+.133,6.241,46.5,1.933,white);
  for(const s of [-1,1]){
    const a=mid+s*.132;
    panel(a,a,6.241,46.5,s===1?1.933:0,'#cbcdc8',plain,s===1?0:1.933);
  }
  for(let j=2;j<15;j++){
    const y=3.1*j,Y=y+3.1;
    if(j<5){
      panel(l+.292,r-.292,y+.121,y+2.75,.039,'#728f8e',window,.039,4);
      for(const u of [-2.039,2.039])panel(mid+u-.034,mid+u+.034,y+.122,y+2.751,.076,trim);
    }
    flat(l,r,Y-.251,1.886,0,'#ccc9bf');
    panel(l,r,Y-.251,Y+.011,1.886,lip);
    panel(l-.031,r+.031,Y-.042,Y+.046,1.956,white);
    flat(l-.031,r+.031,Y+.045,0,1.954,white);
    for(const s of [-1,1]){
      const edge=s===1?r:l;
      panel(edge,edge,Y-.25,Y+.038,s===1?1.887:0,white,plain,s===1?0:1.887);
      const a=s===1?mid+.132:l,b=s===1?r:mid-.132;
      if(j>2){
        panel(a+.041,b-.041,y+.074,y+.948,1.818,'#9cbebc',window,1.818,3);
        panel(a,b,y+.926,y+1.013,1.854,trim);
        panel(edge,edge,y+.04,y+.968,s===1?1.81:0,'#98b1b1',window,s===1?0:1.81);
        if(j<7)for(const k of [1,2]){
          const u=a+(b-a)*k/3;
          panel(u-.03,u+.03,y+.051,y+.998,1.856,trim);
        }
      }
      // Fine vertical protection on some of the stacked balconies.
      if((j===3&&s<0)||(j===5&&s>0)||j===6){
        W.buf('rail',x,z).quad(pt(a,y+.975,1.877),pt(b,y+.975,1.877),pt(b,Y-.241,1.877),pt(a,Y-.241,1.877),n,
          [[0,.11],[3,.11],[3,.89],[0,.89]],W.lin('#a4aca6'));
      }
    }
  }
  // Short drying bars under the soffit with a few hanging garments.
  for(const s of [-1,1]){
    const u=mid+s*1.913,y=s<0?9.3:6.2;
    panel(u-1.18,u+1.18,y+2.443,y+2.486,1.377,trim);
    for(const a of [-1.067,1.067])panel(u+a-.015,u+a+.015,y+2.439,y+2.882,1.38,trim);
    const colours=s<0?['#e4dcc3','#846575','#e3e2da','#677881']:['#88a7b4','#b2a5b1','#dedfd9'];
    for(const [i,c]of colours.entries()){
      const a=u-1.078+.517*i;
      panel(a,a+.437,y+1.281+(i%3)*.188,y+2.468,1.413,c,plain,1.408+.037*(i%2));
    }
  }
}

export function westBalconies(W){
  const b=W.D.buildings[1149];
  if(b?.[1]!==17)return;
  const p=W.pts(b[4]);
  if(!bayFront(b[3],p,9))return;
  baySills(W,p);
  balconies(W,p);
}
