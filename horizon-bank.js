// The stepped wall and shaded parking on the approach to 13座.
// See docs/horizon-north.md for the camera stations and fitted set-back.
import {northPoint as point,northFloor,stations,parkingGround} from './horizon-north.js';
import {fittings} from './horizon-verge.js';
import {trafficDisc} from './garden-traffic.js';

const uv=[[0,0],[0,1],[1,1],[1,0]];
const green=[.108,.152,.077],concrete='#a49f8e',dark='#777463';
function arrow(W){
  // A single blue disc offset from the post above the pair of bins.
  const {ground,cyl,beam,V,solid}=W,s=624.07,t=4.992,[x,z]=point(s,t);
  const y=northFloor(ground,s,t)+.139,[X,Z]=point(s,t-.37);
  const [u,v]=point(s-1,t),turn=Math.atan2(u-x,v-z),ink='#e7ecdf';
  solid(x,z,.127,.127);
  cyl('metal',x,y-.051,z,.045,2.693,'#a5a69d',8);
  const p=trafficDisc(W,X,y+2.28,Z,turn,.308,'#154a8e');
  const line=(a,b,d,c=ink)=>beam('metal',V(...p(...a)),V(...p(...b)),d,d,c);
  line([.385,.203,-.035],[-.042,.203,-.035],.043,'#aaaea9');
  line([0,-.207,.021],[0,.143,.021],.069);
  for(const k of [-1,1])line([k*.151,.011,.02],[0,.193,.02],.058);
}
function inlet({buf,ground},s){
  const metal=buf('metal',...point(s,4.78));
  const p=(a,t,h)=>{
    const [x,z]=point(a,t);
    return [x,northFloor(ground,a,t)+h,z];
  };
  function plate(a,b,h,c){
    metal.quad(p(a,4.544,h),p(a,5.062,h),p(b,5.062,h),p(b,4.544,h),[0,1,0],uv,c);
  }
  plate(s-.539,s+.539,.153,[.037,.042,.039]);
  for(let i=0;i<=12;i++){
    const a=s-.529+i*.084;
    plate(a,a+.047,.16,[.187,.192,.176]);
  }
}

export function northBank(W){
  const {ground,box,walls,buf}=W,items=[];
  const bed=(s,t)=>northFloor(ground,s,t)+.139;
  const foot=s=>ground(...point(s,5.54))+.16;
  const v=(s,t,y)=>{const [x,z]=point(s,t);return [x,y,z]};
  // The narrow planted batter joins the lowered parking bed to the
  // unmodified wooded bank. Six runs follow the actual road tangents.
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j],n=Math.ceil((b-a)/4.64);
    walls.push([...point(a,5.098),...point(b,5.098)]);
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;
      const [x,z]=point(s,5.722),[X,Z]=point(S,5.722);
      const m=(x+X)/2,q=(z+Z)/2,w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x);
      const top=Math.max(foot(s),foot(S))+1.99,base=Math.min(foot(s),foot(S))-.394;
      box('plain',m,base,q,w+.02,top-base,.171,concrete,yaw);
      box('plain',m,top,q,w+.029,.055,.241,dark,yaw);
      box('plain',x,base,z,.141,top-base+.07,.227,'#8c897a',yaw);
      const mat=buf('plain',m,q),N=[(Z-z)/w,0,(x-X)/w];
      for(let k=0;k<5;k++){
        const d=s+(S-s)*k/5,D=s+(S-s)*(k+1)/5;
        const h=foot(d),H=foot(D);
        const edge=(u,y)=>v(u,5.119,y),lip=(u,y)=>v(u,5.453,y);
        mat.quad(edge(d,bed(d,5.12)-.044),lip(d,h),lip(D,H),edge(D,bed(D,5.12)-.044),N,uv,green);
        mat.quad(lip(d,h),v(d,5.68,h),v(D,5.68,H),lip(D,H),[0,1,0],uv,green);
      }
    }
  }
  // Seal the end faces where the uphill field returns across the stalls.
  for(const s of [stations[0],stations.at(-1)]){
    walls.push([...point(s,2.69),...point(s,5.119)]);
    const mat=buf('plain',...point(s,4.3)),k=s===stations[0]?-1:1;
    const [x,z]=point(s,3),[X,Z]=point(s+.001,3);
    const len=Math.hypot(X-x,Z-z),N=[k*(X-x)/len,0,k*(Z-z)/len];
    const edge=t=>v(s,t,bed(s,t)-.083);
    const lip=t=>v(s,t,Math.max(bed(s,t),ground(...point(s,t))+.049));
    for(let i=0;i<14;i++){
      const a=2.53+.19*i,b=a+.19;
      const f=[edge(a),lip(a),lip(b),edge(b)];
      mat.quad(...(k<0?f:f.reverse()),N,uv,[.258,.276,.209]);
    }
  }

  const parkingBed=parkingGround(ground);
  fittings({...W,ground:(x,z)=>parkingBed(x,z)+.139},point,[],
    [[622.15,4.694],[622.71,4.694],[684.36,4.702],[684.94,4.702]]);
  arrow(W);
  inlet(W,621.081);
  inlet(W,686.073);
  for(let j=0;j<45;j++){
    const s=567.29+3.108*j+.491*Math.sin(7.548*j);
    const [x,z]=point(s,5.406);
    items.push({x,z,k:0,s:.865+.104*Math.sin(j*2.3)});
  }
  for(let j=0;j<145;j++){
    const [x,z]=point(566.51+j*.962,5.283);
    items.push({x,z,k:2,s:.67+.12*Math.cos(5.7*j),c:[.328,.476,.197]});
  }
  return items;
}
