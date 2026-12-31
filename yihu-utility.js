// The three service roofs on the *outside* of 倚湖路 opposite 12座.
// The lower storey drops with the slope. The tiled band and roof stay level.
import {utilityRoofs} from './yihu-utility-plan.js';
import {utilityCourt} from './yihu-utility-court.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],tile='#eeeae0',dark='#403d38';
export function serviceHouse(W,roof,index,compact){
  const {p,lo,top}=roof;
  const [[a,b],,[A,B]]=p,x=(a+A)/2,z=(b+B)/2;
  const len=i=>Math.hypot(p[(i+1)%4][0]-p[i][0],p[(i+1)%4][1]-p[i][1]);
  const yaw=Math.atan2(b-p[3][1],p[3][0]-a),belt=top-4.08;
  const sheet=index===1&&W.buf('schoolTile',x,z),start=sheet.nv;
  W.tops.push(roof);
  W.box('schoolTile',x,lo,z,len(3)-.359,top-lo-.34,len(0)-.359,tile,yaw);
  W.box('plain',x,top-.395,z,len(3)-.14,.085,len(0)-.14,'#989584',yaw);
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%4],L=len(i),u=(X-x)/L,v=(Z-z)/L,angle=Math.atan2(-v,u);
    const at=(s,y,d)=>[x+u*s-v*d,y,z+v*s+u*d];
    W.walls.push([x,z,X,Z]);
    const box=(s,y,d,w,h,D,c=tile,m='schoolTile')=>W.box(m,...at(s,y,d),w,h,D,c,angle);
    const metal=(s,y,d,w,h,D,c)=>box(s,y,d,w,h,D,c,'metal');
    const stone=(s,y,w,h)=>box(s,y,-.088,w,h,.18,'#fff8ed','shoreStone');
    const height=belt-lo;
    box(L/2,belt,-.07,L,.115,.29,'#cdc8bc');
    box(L/2,belt+.115,-.07,L,.206,.36);
    box(L/2,belt+.321,-.126,L,top-belt-.45,.146);
    box(L/2,top-.366,-.092,L,.366,.19);
    box(L/2,top-.09,-.062,L+.035,.09,.252,'#e2ded3','plain');
    const g=W.buf('metal',x,z),N=[-v*.853,.522,u*.853];
    // Dark reveals behind sloping metal blades keep the deep recess at
    // grazing angles. There is no dedicated texture for individual vents.
    function vent(s,y,w,h,d=-.129,split=true){
      const dy=h/Math.round(h*(compact?8:10));
      metal(s,y-.036,d-.024,w+.075,h+.072,.046,dark);
      for(let j=0;j<Math.round(h/dy);j++){
        const Y=y+j*dy,H=Y+dy*.8,D=d+dy*.049;
        const a=s-w/2,b=s+w/2;
        g.quad(at(a,Y,d+dy*.54),at(b,Y,d+dy*.54),at(b,H,D),at(a,H,D),N,uv,
          j%3?[.312,.289,.251]:[.367,.339,.301]);
      }
      if(split)metal(s,y,d+.056,.037,h,.043,'#787166');
    }
    function door(s,w,pair=true,white=false){
      const [X,,Z]=at(s,0,.2),level=W.ground(X,Z)+.286;
      const h=Math.min(3.15,belt-level-.28);
      box(s,level-.395,.111,w+.169,.405,.579,'#bdb7a7','plain');
      metal(s,level,-.141,w,h,.056,white?'#e3e0d9':'#777367');
      if(!white){
        vent(s,level+.061,w-.094,.338*h,-.093,pair);
        // The grille above each main door continues to the stone lintel.
        const y=level+h*.635;
        vent(s,y,w-.094,index===1?belt-.465-.036-y:.338*h,-.093,pair);
      }
      if(pair)metal(s,level,-.058,.037,h,.051,white?'#a8a196':dark);
      const latch=s+(pair?0:.357*w);
      metal(latch,level+1.16,-.025,.326,.052,.157,white?'#b1aea8':dark);
      metal(latch+.069,level+1.072,.053,.061,.131,.053,'#78613a');
      if(index===1||index===3){
        // Yellow warning, thin red notice and small identification plate.
        // No legible room number in the panorama.
        metal(s-.313,level+h*.471,-.068,.504,.387,.018,'#e4a220');
        metal(s-.696,level+h*.488,-.068,.214,.298,.018,'#b52d28');
        for(let k=0;k<3;k++)metal(s-.313,level+h*.489+.119*k,-.054,k===1?.18:.368,.031,.014,dark);
        metal(s,belt-.253,.014,.425,.174,.034,'#676051');
      }else if(!white)box(s,level+h,.174,w+.472,.158,.831);
    }
    // The fourth house presents its south and west faces on the next turn.
    if(i===2||i===(index===3?3:1)){
      stone(L/2,lo,L,height);
      continue;
    }
    const upper=(s,w)=>{
      for(const y of [belt+.55,belt+2.364])vent(s,y,w,.886,-.032);
    };
    if(index===1||index===3){
      // Six west bays with two double doors. The four north bays all
      // contain paired vents. Both elevations return around the corner.
      const n=index===3?(i===0?5:3):i===0?6:4,w=L/n;
      let edge=0;
      for(let j=0;j<n;j++){
        const opening=index===3?j===1:i===0&&(j===1||j===4);
        const s=(j+.5)*w,width=opening?1.888:1.765;
        const [x,,z]=at(s,0,.17),y=W.ground(x,z);
        stone(s,belt-.465,width,.465);
        // Carry one stone pier between adjacent openings, including
        // the wider door bays. The narrow tiled strip stays in front.
        const left=s-width/2;
        stone((edge+left)/2,lo,left-edge,height);
        edge=s+width/2;
        if(opening)door(s,width-.062);
        else{
          vent(s,y+.479,.938,.935);
          vent(s,belt-1.523,.938,.954);
        }
        if(index===3&&i===0&&!j){
          // The uphill end is open over a short bronze rail.
          metal(s,belt+.4,-.028,1.944,3.12,.068,'#383633');
          for(let k=0;k<5;k++)metal(s,belt+.41+k*.183,.034,1.944,.051,.041,'#806347');
          for(const side of [-1,1])metal(s+side*.748,belt+.409,.052,.043,.811,.049,dark);
        }else upper(s,.989);
        if(index===1&&i===0&&(j===0||j===3||j===5)){
          metal(s,belt+1.001,.018,.159,.223,.19,dark);
          W.ball('schoolLamp',...at(s,belt+1.138,.159),.117,'#fff6d2');
        }
        if(j){
          box(s-w/2,lo,-.046,.529,height,.106);
          box(s-w/2,belt+.317,-.065,1.18,top-belt-.683,.157);
        }
      }
      stone((edge+L)/2,lo,L-edge,height);
    }else if(index===0&&i===0){
      // The downhill west face has a solid white pair, a tall grille,
      // and a narrow service leaf with its own tiled visor.
      for(const [a,b] of [[0,.582],[2.542,3.055],[5.042,5.336],[6.48,L]])
        stone((a+b)/2,lo,b-a,height);
      for(const [s,w] of [[1.562,1.96],[4.048,1.989],[5.908,1.147]])stone(s,belt-.701,w,.701);
      door(1.562,1.908,true,true);
      stone(4.048,lo,1.989,height-3.632);
      vent(4.048,belt-3.556,1.907,2.771);
      door(5.908,1.091,false);
      upper(1.562,1.186);upper(4.048,1.284);
    }else{
      const leaf=index===2,w=i===0?1.047:1.99,s=i===0?1.286:L*.5;
      if(leaf){
        stone((s-w/2)/2,lo,s-w/2,height);
        stone((s+w/2+L)/2,lo,L-s-w/2,height);
        stone(s,belt-.494,w,.494);
        door(s,w-.043,i!==0,i!==0);
      }else stone(L/2,lo,L,height);
      if(i===0)for(const q of [3.992,7.578])box(q,lo,-.013,.448,height,.061);
      else if(!leaf)for(const q of [2.282,6.92]){
        vent(q,belt-3.239,1.164,.874,.027);
        vent(q,belt-1.591,1.164,.874,.027);
      }
      for(const q of [L*.23,L*.69])upper(q,1.104);
    }
  }
  // The main house is axis-aligned. Anchor its eight-tile repeats at
  // the corner and belt so the narrow pilasters share the wall courses.
  if(sheet.U)for(let j=start;j<sheet.nv;j++){
    const i=3*j,X=sheet.P[i]-a,Z=sheet.P[i+2]-b;
    sheet.U[2*j]=2*(sheet.N[4*j]?Z:X);
    sheet.U[2*j+1]=2*(sheet.N[4*j+1]?Z:sheet.P[i+1]-belt);
  }
}
export function yihuUtility(W,compact){
  utilityRoofs(W.ground).forEach((t,i)=>serviceHouse(W,t,i,compact));
  return utilityCourt(W);
}
