// Secondary leaders sharing the planted trunk positions in photos 4 and 5.
// Offsets are world east, up and south. Keep the low bends over the beds.
import {Vector3} from './lib/three.module.min.js';
import {parkCentre} from './park-animals.js';
import {gardenShoot} from './garden-plants.js';

export function parkBoughs(W,compact){
  const r=W.rng(18049);
  const tones=['#355234','#476329','#697d3e','#718445','#4c663a'].map(W.lin);
  const silver=['#5b704f','#879275','#798363','#5d7044','#5b683c'].map(W.lin);
  const delta=(a,l,h)=>new Vector3(l*Math.cos(a),h,l*Math.sin(a));
  const wood=['#62503b','#77664e','#544637'].map(W.lin);
  function tree(x,z,paths,pale=false){
    const {root,woodPath,branch,spray}=gardenShoot({...W,x,z,dx:1,dz:0},r);
    const foot=root(0,0),bark=wood[pale?1:0];
    if(!pale)for(let j=0;j<6;j++){
      const a=j*2.4+x,l=.43+.21*r(),c=Math.cos(a),s=Math.sin(a);
      const end=root(l*c,l*s).y-foot.y;
      woodPath(foot,wood[2],[[.084*c,.7,.084*s,.088],[.196*c,.22,.196*s,.091],
        [.302*c,.087,.302*s,.072],[l*c,end-.025,l*s,.018]],6,2);
    }
    for(const path of paths){
      const limb=woodPath(foot,bark,path,compact?6:8,3);
      // Small feeder twigs split off at irregular intervals, with the
      // lightest sprays at the tips and open gaps between neighbouring fans.
      const n=pale?(compact?13:22):(compact?6:10);
      for(let i=0;i<n;i++){
        const f=pale?.49:.61,t=f+(1-f)*(i+.71)/n,a=2.4*i+x+z;
        const base=limb.getPoint(t),l=(.61+.51*r())*(pale?1.02:1.34);
        const mid=base.clone().add(delta(a,l*.52,l*(.13+.26*r())));
        const tip=mid.clone().add(delta(a+.48,l*.48,l*(.1+.42*r())));
        branch(base,mid,l*.023,l*.011,bark);
        branch(mid,tip,l*.012,.004,bark);
        for(let j=0;j<(pale?11:7);j++){
          const start=mid.clone().lerp(tip,.15+(pale?.084:.14)*j),az=a+j*2.4;
          const size=(.34+r()*.38)*(pale?.64:1);
          const end=start.clone().add(delta(az,size,(r()-.62)*size*.7));
          spray(start,end,.34*size,r()*2.7-1.35,(pale?silver:tones)[Math.floor(5*r())],.89+.68*r(),true);
        }
      }
    }
  }
  // Above the ears, a long diagonal fork across the gap to the palms.
  tree(parkCentre[0]+3.56,parkCentre[1]+9.35,[
    [[0,.08,0,.148],[.1,1.08,.13,.107],[.71,1.99,.07,.102],[1.22,3.68,.36,.084],
      [1.96,4.42,.19,.064],[2.55,6.41,.19,.01]],
    [[0,.2,0,.16],[-.11,1.28,.07,.127],[.03,2.44,-.23,.1],[-.79,3.94,-.16,.095],
      [-2.23,5.73,-.56,.063],[-3.49,6.56,-.28,.013]],
    [[0,.06,0,.122],[.12,1,.1,.1],[.41,2.17,.32,.091],[.27,3.93,.69,.062],
      [-.19,5.18,.51,.049],[-.44,7.17,.79,.01]]
  ]);
  // The trunks sit just outside the left entrance and either side of
  // the tiled wall. The outer fork of the first runs back above the sign.
  tree(117.05,-343.74,[
    [[0,.11,0,.178],[.15,1.73,-.03,.14],[.21,3.16,.04,.121],[.46,4.22,.15,.098],
      [1.63,4.89,.34,.066],[2.06,6.74,.53,.01]],
    [[0,.1,0,.166],[-.21,1.41,.05,.121],[-.17,2.22,.18,.111],[-.27,3.29,.68,.084],
      [-.31,5.1,1.24,.056],[.29,5.96,1.61,.008]]
  ]);
  tree(117.58,-348.75,[
    [[0,.03,0,.2],[-.11,1.45,-.14,.137],[-.72,2.11,.08,.112],[-1.36,3.52,.17,.083],
      [-2.41,4.49,.59,.052],[-3.43,6.22,.2,.018]],
    [[0,.07,0,.191],[.02,1.14,.13,.139],[.19,2.02,.18,.114],[.096,3.38,.43,.102],
      [-.51,5.66,.65,.081],[.46,7.79,.98,.018]],
    [[0,.12,0,.17],[.08,1.13,.1,.122],[.29,2.41,.11,.104],[.94,3.41,-.32,.092],
      [1.69,5.81,.7,.073],[3.36,6.4,.98,.016]]
  ]);
  tree(121.7,-346.59,[
    [[0,.06,0,.19],[-.12,1.84,.09,.145],[-.17,2.71,.18,.11],[-.45,3.82,.03,.083],
      [-1.71,4.73,.64,.067],[-2.59,6.08,.82,.019]]
  ]);
  // Fine, pruned branches surrounding the small green tree label.
  tree(121.5,-342.02,[
    [[0,-.03,0,.082],[.11,.54,-.07,.065],[.04,.76,-.09,.048],[-.08,1.03,-.03,.033],
      [-.07,1.31,0,.031],[-.18,1.69,.07,.022],[-.39,2.41,-.1,.006]],
    [[.11,.54,-.07,.049],[.31,.83,-.13,.033],[.36,1.37,-.29,.032],[.59,1.84,-.13,.021],
      [.84,2.63,-.17,.004]],
    [[-.08,1.03,-.03,.028],[.05,1.42,-.16,.022],[.03,1.89,-.37,.014],[-.23,2.65,-.3,.003]]
  ],true);
}
