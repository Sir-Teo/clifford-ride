// Looking north-east from the west end of the 六街 divider.
// See docs/qingyi-east.md for the two inferred addresses.
import {dryingRack} from './diewu-elevation.js';

export function sixthRow(bi,a,b){
  const [x,z]=a,[X,Z]=b;
  if(bi===420&&x===-266.9&&z===-264.1&&X===-239.3&&Z===-264.4)return 8;
  if(bi===419&&x===-237.5&&z===-264.3&&X===-214&&Z===-264.6)return 6;
}

const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],down=[0,-1,0];
const pale=[.845,.808,.728],cream=[.906,.872,.796],sand=[.662,.59,.522];
const loads8=[
  [null,[0,0,3,2],null,[0,0,1],null],
  [null,null,[0,1],[1,0],[0,3,1]]
],loads6=[[null,null,[2,0,3],[0,0],null],[null,[0,1],null,null,[2,0]]];
const tones=[pale,[.403,.513,.548],[.09,.066,.068],[.396,.032,.077]];

export function sixthGallery({row,west,P,pt,n,left,right,y,f,Q,cloth,metal,linen,leaf}){
  // Two distinct reveals with a shadow seam just below the upper edge.
  if(f===5){
    for(let i=0;i<5;i++){
      const a=pt(i,y),b=pt(i+1,y),d=Math.hypot(a[0]-b[0],a[2]-b[2]);
      const N=[(a[2]-b[2])/d,0,(b[0]-a[0])/d];
      const band=(h,k,normal,H,K,color)=>{
        Q.quad(pt(i,y+h,k),pt(i+1,y+h,k),pt(i+1,y+H,K),pt(i,y+H,K),normal,uv,color);
      };
      band(-.16,0,down,-.16,.066,sand);
      band(-.16,.066,N,-.061,.066,cream);
      band(-.061,.066,N,-.016,.066,sand);
      band(-.016,.066,down,-.016,.133,sand);
      band(-.016,.133,N,.108,.133,cream);
      band(.108,.133,up,.071,-.01,pale);
    }
    return;
  }
  const width=right-left,H=y+2.43,d=.647;
  const load=(row===8?loads8:loads6)[west?0:1][f];
  const quilt=row===8&&!west&&f===3;
  if(load||quilt){
    const a=P(left+.16,y),b=P(right-.16,y);
    dryingRack(metal,a[0],a[2],b[0],b[2],H+.053,n,d);
  }
  if(load)for(const [j,id] of load.entries()){
    const m=left+width*.5+(j-(load.length-1)/2)*.571+(quilt?.735:0);
    const u=id/4,h=H-.84-.105*((j+f)%3);
    cloth.quad(P(m-.272,h,d),P(m+.272,h,d),P(m+.272,H,d),P(m-.272,H,d),n,
      [[u+.004,0],[u+.246,0],[u+.246,1],[u+.004,1]],tones[id]);
  }
  if(row!==8)return;
  if(!west&&f===2){
    for(let i=1;i<4;i++){
      const h=y+.47+.021*i;
      linen.quad(pt(i,h,.026),pt(i+1,h+.021,.026),pt(i+1,y+1.038,.02),pt(i,y+1.038,.02),n,uv,sand);
      linen.quad(pt(i,y+1.038,.02),pt(i+1,y+1.038,.02),pt(i+1,y+1.038,-.13),pt(i,y+1.038,-.13),up,uv,pale);
    }
  }
  if(quilt){
    // Fan the folds out below the rack, leaving the rail in front.
    const fold=(i,t)=>P(left+.37+i*.121+t*(i-6)*.014,H-t*(1.91+.061*Math.cos(i*.5)),
      d+t*.126+(i%2?.04:-.038)*(.25+.75*t));
    for(let i=0;i<12;i++)for(const [low,high] of [[1,.961],[.961,0]]){
      const c=high?[.51,.294,.37]:i%2?[.794,.603,.665]:[.682,.503,.593];
      linen.quad(fold(i,low),fold(i+1,low),fold(i+1,high),fold(i,high),n,uv,c);
    }
  }
  if(f===2){
    // Clipped foliage in the balcony shade, under the clothes line.
    for(const i of west?[0,1,2,3]:[3]){
      const m=left+.533+i*(width-1.066)/3,h=[1.59,1.28,1.41,1.78][i];
      const ring=(k,r,H)=>P(m+r*Math.cos(k*Math.PI/3),y+H,.68-r*Math.sin(k*Math.PI/3));
      for(let k=0;k<6;k++){
        const a=ring(k,.336,h-.26),b=ring(k+1,.336,h-.26);
        const c=[.46+.038*k,.51+.042*k,.421+.029*k];
        const l=Math.hypot(a[0]-b[0],a[2]-b[2]);
        const N=[(a[2]-b[2])/l,0,(b[0]-a[0])/l];
        leaf.quad(ring(k,.19,.37),ring(k+1,.19,.37),b,a,N,uv,c);
        leaf.quad(a,b,ring(k+1,.116,h),ring(k,.116,h),up,uv,c);
      }
      // Mixed leaf tips at the edges and across the sunlit crown.
      for(let j=0;j<37;j++){
        const a=2.4*(j+i*21),u=Math.cos(a),v=Math.sin(a);
        const q=j/37,r=.347-.222*q*q*q,H=h-.674+q*.68;
        const tip=(s,t,w)=>P(m+u*(r+s)-v*t,y+H+w,.68+v*(r+s)+u*t);
        const tone=.45+.47*(j*71%37)/37;
        linen.quad(tip(-.09,0,-.096),tip(.057,-.072,.049),tip(.172,0,.13+.09*u),
          tip(.053,.064,.033),[u*.725,.689,v*.725],uv,[.172*tone,.224*tone,.063*tone]);
      }
      leaf.quad(ring(0,.146,h),ring(2,.146,h),ring(3,.146,h),ring(5,.146,h),up,uv,[.82,.91,.69]);
    }
  }
}
