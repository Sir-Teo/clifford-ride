// The signs on 十二街 face the opposite way to those on 十三街.
import {straightAhead,speed20} from './aqu-corner.js';
import {noEntry} from './garden-traffic.js';
import {meadowsSign} from './sixteen-sign.js';

export function courtPoles(s){
  switch(s.i){
    case 585:return [[-87.5,61.05]];
    case 586:return [[-120,-10.8]];
    case 587:return [[91.8,-45.55]];
    // The second green 2 hangs beside the blue bins, on the
    // residential side of the cabinet drive. See docs/luyi-lawns.md.
    case 588:return [[92,s.axis(92)+3.85],[-109.73,11.43]];
    case 590:return [[-119.6,-143.1]];
    case 591:return [[-120,-77.8]];
    case 593:return [[-118.08,-210.22],[92.37,-216.89]];
    default:return [[92,s.axis(92)+3.44]];
  }
}

export function courtSigns(W,s){
  if(!s?.axis&&s?.i!==585)return;
  const number={585:'1',586:'3',587:'5',588:'2',589:'7',590:'8',591:'6',592:'9',593:'10',594:'11'}[s.i];
  const westExit=[585,586,590,591,593,595].includes(s.i);
  // The view looking out from the last north house shows the back of
  // the arrow beside the face of the green 10 plate.
  if(number)for(const p of courtPoles(s)){
    const west=p[0]<0;
    const angle=s.i===588&&west?-.33:s.i===593?(west?-2.65:-1.06):(west?-1.96:1.96);
    meadowsSign(W,p,angle,number);
  }
  for(const dir of [-1,1]){
    const fixed=s.i===585?(dir>0?[97.28,45.1]:[-88.3,59.6]):
      s.i===593?(dir>0?[93.01,-216.65]:[-120.34,-210.86]):null;
    const x=fixed?fixed[0]:dir>0?91:-118;
    const gap=s.i===586||s.i===588?(dir>0?3.9:3.6):
      s.i===590||s.i===591?3.45:s.i===587&&dir>0?3.8:3.18;
    const z=fixed?fixed[1]:s.axis(x)-dir*gap,y=W.ground(x,z);
    const metal=W.buf('metal',x,z),silver=W.lin('#a9adab'),turn=s.i===593&&dir>0?1.084:dir*Math.PI/2;
    const nx=Math.sin(turn),nz=Math.cos(turn),yaw=turn-dir*Math.PI/2;
    for(const side of [-1,1])
      W.cyl('metal',x-side*nz*.073,y-.1,z+side*nx*.073,.031,2.61,'#263432',9);
    W.solid(x,z,.07,.21,yaw);
    if((dir<0)===westExit){
      noEntry(W,x+dir*.069,y+2.33,z,turn);
      // Both exit views show the corners of a triangular backing plate.
      // The opposite face is hidden, so leave it unlettered.
      for(const normal of [-dir,dir]){
        for(const [u,h] of [[-.465,.35],[.465,.35],[0,-.427]])
          metal.v(x-dir*.042,y+2.33+h,z+u,normal,0,0,0,0,...silver);
        metal.tri(metal.nv-3,metal.nv-2,metal.nv-1);
      }
      continue;
    }
    for(const [h,w,draw] of [[2.6,.72,straightAhead],[1.875,.676,speed20]]){
      const X=x+nx*.055,Y=y+h,Z=z+nz*.055;
      W.sign?.('',X+nx*.012,Y,Z+nz*.012,turn,w,w,{draw,streetPlate:true,pixelsPerMetre:190,day:.05,glow:.16});
      const center=metal.v(X,Y,Z,-nx,0,-nz,0,0,...silver);
      for(let j=0;j<=32;j++){
        const a=Math.PI*j/16,u=w*.5*Math.cos(a);
        const k=metal.v(X-nz*u,Y+w*.5*Math.sin(a),Z+nx*u,-nx,0,-nz,0,0,...silver);
        if(j)metal.tri(center,k-1,k);
      }
      for(const d of [-.146,.146])
        W.box('metal',x+nx*.031,Y+d,z+nz*.031,.049,.036,.458,'#676e6c',yaw);
    }
  }
}
