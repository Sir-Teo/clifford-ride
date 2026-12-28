// East side of the two internal Spring Garden drives. The identifiers are
// the roof rows north of each garden gap. Read signs independently.
import {shanWalks} from './shan-site.js';
export const eastWalks={
  e1:{number:'二',street:'2ND STREET',side:1,flare:.98,span:1.87,
    bins:['ink','blue'],binSide:-1,walls:[0,4]},
  e2:{number:'三',street:'3RD STREET',side:1,flare:.8,span:1.75,
    bins:['ink','ink'],binSide:-1,walls:[],tint:'#bfab9e'},
  e3:{number:'五',street:'5TH STREET',side:1,flare:2.34,span:2.76,offset:4.23,
    bins:['blue','ink'],binSide:-1,walls:[9],check:true,tint:'#efeeec'},
  e5:{number:'八',street:'8TH STREET',side:1,flare:2.45,span:2.89,offset:4.29,
    bins:['ink','blue'],walls:[30],check:true,tint:'#ddd9d2'},
  e7:{number:'九',street:'9TH STREET',side:1,flare:1.36,span:2.18,
    bins:['ink','blue'],walls:[36,40],edge:'#747a7a',tint:'#f5d6ac'}
};

export function eastWidth(w,x){
  const d=Math.max(0,1-(x-w.kerb(w.z))/9.5);
  return w.width/2+eastWalks[w.up].flare*d*d;
}

const mouths=shanWalks.filter(w=>eastWalks[w.up]);
export function eastBlocked({x,z,k,s=1}){
  if(k>2||x< -1189||x> -1175||(z>84&&z<237))return false;
  const r=k===2?s:.41*s+.28;
  return mouths.some(w=>{
    const {offset=3.59,binSide=1}=eastWalks[w.up],d=x-w.kerb(w.z);
    return Math.abs(z-w.z)<eastWidth(w,x)+r||
      (Math.abs(d-1.32)<r+.38&&Math.abs(z-w.z-binSide*(offset+.24))<r+.63);
  });
}
