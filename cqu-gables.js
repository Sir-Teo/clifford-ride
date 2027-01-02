// Blank ends of the C区 terraces, dressed with the shared wall parts.
// Filmed along 福荫路 and 福华路 on 2 May 2017. See docs/cqu-corners.md.
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
import {condenser,eyebrow,gasRiser,ledge,sideDoor,wallFrame,wear} from './facade-kit.js';

// Side doors under wide canopies on 福华路: world z and a pair of lanterns.
// Placed by their share of the gable, since the
// panoramas are some metres off. Stops 09004800121705021546032219B and 09004800121705021615182279B.
const doors=[[-383.6,true],[-423.8,false],[-442.6,false]];

export function cquGables(W){
  const {D,compact}=W,sites=D.cqu?.sites;
  if(!sites)return;
  for(const s of sites)for(const d of [-1,1]){
    if(!(d<0?s.first:s.last))continue;
    const k=wallSeed(s.seed,191+d),a=s.width/2,[x,z]=cquPoint(s,d*a,0),F=wallFrame(W,x,z,d,0);
    // Along the frame, v metres behind the back wall line.
    const t=-d*s.side,street=x>590||x<424,busy=x>590;
    for(let j=0;j<s.floors;j++){
      const y=s.base+j*3.12,q=wallSeed(k,j,3);
      // Concrete eyebrow over each casement and a deeper lip on its sill.
      eyebrow(F,t*3.73,y+2.6);
      if(!compact)F.block('plain',t*3.73,.23,y+1.16,1.24,.07,.2,ledge);
      wear(F,1,t*(3.73+.2*(k>>j&1)),y+1.15,1.1,j?1.5:1.1,k>>j&1);
      // Most gables along the avenues carry a unit on every other floor.
      if(!j||q%5>(street?2:0))continue;
      condenser(F,t*(busy?1.9:q%2?5.5:1.9),y+.82,{foot:Math.max(s.foundation,s.base-.2),
        hood:q%3>0,tone:q%7<4?[.77,.78,.74]:[.62,.63,.58],flip:k&1});
    }
    // Runs from the coping, and one or two fields of loose tile at head height.
    const top=s.base+s.floors*3.12;
    wear(F,0,t*(1.6+(k>>3)%3),top-.03,2.9,4.2,k&2);wear(F,0,t*(7.4+(k>>5)%3),top-.03,3,4.6,k&4);
    wear(F,2+(k&1),t*(7.2+(k>>6)%2),s.base+2.3+.3*((k>>7)%3),4.2,3.3,k&8);
    if(k%3)wear(F,3-(k&1),t*(2.1+(k>>8)%2),s.base+1.9+.4*((k>>9)%4),3.8,3,k&16);
    if(!compact&&k%4===1){
      F.block('plain',t*.95,.1,s.base+1.05,.44,.62,.2,'#a5a69c');
      F.block('metal',t*.95,.05,s.base+1.67,.05,2.2,.05,'#aaa99f');
    }
    if(k%4===2)gasRiser(F,t*9.1,W.ground(x+d*.2,z+s.side*9.1));
    if(busy)for(const [q,lanterns] of doors){
      let v=(q-z)*s.side;
      if(v<.8||v>10.3)continue;
      // Keep clear of the stack of casements and its eyebrows.
      if(Math.abs(v-3.73)<2.1)v=5.95;
      sideDoor(F,t*Math.min(9.4,v),W.ground(x+.1,q)+.1,{lanterns});
    }
  }
}
