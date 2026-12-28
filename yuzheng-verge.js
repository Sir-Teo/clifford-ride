// Keep the grass strip between the white school compound and the road.
// Tree positions and the retaining edge hidden under the canopy are inferred.
import {cuiyiHydrant} from './cuiyi-east.js';
import {schoolVerge as roadside} from './yuzheng-site.js';
import {schoolFacade} from './yuzheng-school.js';

const chalk='#dbdbcd',rim='#aaadab';
const north=[[-1342.5,-55],[-1342.5,-59],[-1284,-59],[-1266,-53.46]];
export function makeYuzhengVerge(env){
  const {ground,rng}=env,r=rng(182718);
  const trees=[];
  for(const chain of [north,roadside]){
    env.fence(chain,1.96,4.7);
    for(let i=1;i<chain.length;i++){
      const [x,z]=chain[i-1],[X,Z]=chain[i];
      const n=Math.ceil(Math.hypot(X-x,Z-z)/4.7);
      for(let j=0;j<n;j++){
        const p=t=>[x+(X-x)*t/n,z+(Z-z)*t/n],a=p(j),b=p(j+1);
        const base=Math.min(ground(...a),ground(...b));
        const f=schoolFacade(env,a,b,base);
        const h=.58+r()*.089;
        f.block(0,f.length,-.32,h,-.115,.115,chalk,'plain',true);
        f.block(-.015,f.length+.015,h,h+.056,-.132,.132,rim,'plain',true);
        if(chain!==roadside||i===1||i===chain.length-1)continue;
        const [u,v]=p(j+.51),dx=(X-x)/(f.length*n),dz=(Z-z)/(f.length*n);
        const dx1=u-dz*1.48,dz1=v+dx*1.48;
        if(j%2===0){
          const tree={x:dx1,z:dz1,k:0,crown:r()<.4?0:1,s:.62+r()*.24,
            azimuth:r()*6.28,c:[.82+r()*.26,.91+r()*.19,.76+r()*.32]};
          // Keep a lower break between the two groups of roadside trees.
          // Otherwise the procedural crowns cover all four gym bays together.
          if(tree.z>58&&tree.z<68)tree.s*=.48;
          trees.push(tree);
        }
        for(let k=0;k<3;k++){
          const [u,v]=p(j+.14+k*.32);
          trees.push({x:u-dz*.68,z:v+dx*.68,k:2,s:.68+r()*.32,azimuth:r()*6.28,
            c:[.76+r()*.35,.82+r()*.27,.66+r()*.25]});
        }
      }
    }
  }
  // The red hydrant behind the orange saloon is outside the fence.
  // Keep a clear patch around its base between the grass and paving.
  cuiyiHydrant(env,-1302.49,12.37);
  for(const [x,z] of [[-1301.52,11.34],[-1301.94,11.77],[-1303.12,13.16],
    [-1303.55,13.59],[-1303.95,14.1],[-1304.37,14.61],[-1304.79,15.23]])
    trees.push({x,z,k:2,s:.52,azimuth:z*1.63,c:[.73,1.06,.62]});
  // Close the short end where the entrance pad meets a flight of steps.
  const a=[-1266,-19.42],b=[-1266,-25.29];
  const f=schoolFacade(env,a,b,12.53);
  f.block(0,f.length,-1.44,.52,-.21,.155,chalk,'plain',true);
  f.block(0,f.length,.495,.568,-.24,.19,rim,'plain',true);
  f.face(.03,f.length-.03,.552,1.827,.01,'#3a4449','rail',[[0,0],[4,0],[4,1],[0,1]]);
  for(const u of [.14,2.93,5.65])f.block(u-.119,u+.119,.556,1.94,-.165,.166,chalk,'plain',true);
  return trees;
}
