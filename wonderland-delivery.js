// The two short rail sections east of Wonder Park enclose a delivery stop,
// separate from the school-side taxi queue. See docs/wonderland-food.md.
import {hoopRails} from './wonderland-dropoff.js';

const coffee='#332823',rust='#8d3f2d',stone='#a19384',sand='#debb89',milk='#f7ebd1';
const aqua='#58c1bc',night='#222832';

export function eastRestaurants({at,block,panel,word,base},{plants,solid}){
  // White mullions, projecting turquoise fascia and a band of red fins
  // on the last unit before the restaurant.
  block(499,515,31.44,1.96,1.05,1.14,aqua);
  for(const x of [499.2,507,514.8])block(x-.29,x+.29,base(x)-.09,4.21,.47,.94,aqua);
  for(let j=0;j<9;j++)block(499.3+j*1.91,499.43+j*1.91,34.19,5.8,1.54,1.41,rust,'redCourse');
  // Four inset windows and shallow blue-green shades above the timber eaves.
  for(let i=0;i<4;i++){
    const x=517.625+5.25*i;
    const l=x-1.76,r=x+1.76;
    block(l,r,39.16,.156,.94,1.19,'#89b1ae','metal');
    block(l,r,39.06,.123,1.57,.16,'#669091','metal');
    block(l+.1,r-.1,34.16,.38,1.112,.49,'#843f33');
    for(let j=0;j<7;j++){
      const [X,Y,Z]=at(x-1.25+j*.416,34.61,1.09);
      plants.push([X,Z,Y,.286,j%2?[.89,1.07,.68]:[.51,.82,.75]]);
    }
  }
  block(515,536,31.47,1.65,1.112,.27,coffee,'metal');
  block(514.98,536.15,33.12,.28,1.06,2.13,coffee,'metal');
  for(let j=0;j<64;j++){
    const u=515+j*.332;
    block(u,u+.121,33.39,.139,1.49,1.93,rust);
  }
  // Masonry piers, dark entrance and pale lettering visible in the
  // panorama. Use one sign per language, keeping the east doorway clear.
  for(const x of [515.48,521.93,529.87,535.54]){
    const g=base(x);
    block(x-.38,x+.38,g-.12,33.23-g,.757,1.57,'#696158');
    block(x-.399,x+.399,g-.18,.75,.81,1.71,stone);
    const [u,,v]=at(x,g,.775);
    solid(u,v,.8,1.56);
  }
  word('客家班',532.71,32.23,1.263,3.43,1.06,{tenant:true,fg:milk,glow:.96});
  word('HAKKABAN    RESTAURANT',525.92,32.28,1.263,6.73,.74,{fg:'#ffe3b0',glow:1});
  // Lattice gables and narrow counter over the salmon-coloured return.
  block(536,551,31.19,1.94,1.31,1.964,night,'metal');
  block(536,551,33.13,.162,2.13,.51,'#4b4640','metal');
  word('江渔儿   酸菜鱼专门店',543.47,32.19,2.315,8.25,1.16,{tenant:true,fg:milk,glow:.93});
  for(const x of [537.5,549.5]){
    block(x-1.48,x+1.48,30.35,1.36,1.32,1.8,'#593d32');
    panel(x-1.457,x+1.457,30.48,1.14,2.239,'#ca9871','white');
    for(let j=0;j<=14;j++){
      const u=x-1.44+j*.202;
      panel(u,u+.056,30.48,1.14,2.259,coffee,'metal');
    }
    for(let j=0;j<7;j++)block(x-1.76+j*.5,x-1.23+j*.5,31.69+.13*(3-Math.abs(j-3)),.146,1.78,1.27,coffee);
  }
  word('JIANGYUER',549.5,30.13,2.244,2.89,.51,{bg:coffee,fg:milk,glow:.86});
  block(551,563.8,31.17,1.99,1.04,1.33,'#a16e43');
  block(551,563.8,33.13,.21,1.5,1.9,sand);
}

export function deliveryBays(env,kerb){
  const {ground,solid,box,sign,lin,plants}=env;
  const rail=x=>kerb(x)-1.266;
  // A gap for the existing lamp and two paths across the corral.
  hoopRails(env,rail,[[509.4,521.2,4],[524.7,538.8,5],[541.1,546.2,2],[547.94,553.8,2]]);
  for(const x of [512.48,550.85]){
    const z=rail(x),y=ground(x,z)+.841;
    sign('外  卖  临  停  位',x,y,z+.082,.00723,5.72,.689,
      {bg:'#27224d',fg:'#f0f0ed',glow:.24,pixelsPerMetre:88});
  }
  const items=[];
  for(const x of [511.18,524.11,537.37,547.71,557.68]){
    const z=kerb(x)-5.25,y=ground(x,z)+.101;
    items.push({x,z,k:1,s:.88+.064*Math.sin(x*4),azimuth:x*.39,c:[.97,.97,.94]});
    box('plain',x,y-.19,z,1.68,.562,1.39,'#887967',0);
    box('plain',x,y+.372,z,1.76,.076,1.45,'#c0ac92',0);
    box('plain',x,y+.448,z,1.63,.018,1.36,'#574840',0);
    solid(x,z,1.74,1.44);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      plants.push([x+.64*Math.cos(a),z+.51*Math.sin(a),y+.463,.291,[1.16,1.22,.76]]);
    }
  }
  // Short heavy rubber stanchions carry a flexible yellow/black divider
  // beside the turquoise storefront. Keep its ends outside the apron gaps.
  for(let i=0;i<=3;i++){
    const x=498.55+i*2.46,z=rail(x),y=ground(x,z)+.279;
    for(let j=0;j<4;j++)box('metal',x,y+j*.122,z,.328-j*.019,.122,.314-j*.02,
      j%2?'#efad29':'#242423',0);
    solid(x,z,.33,.32);
    if(i<3)for(let j=0;j<5;j++){
      const u=x+(j+.5)*.492;
      box('metal',u,ground(u,rail(u))+.539-.04*Math.sin((j+.5)*.628),rail(u),.493,.036,.033,
        j%2?'#efad29':'#262525',.00723);
    }
  }
  // Model a sample of the parked two-wheelers. Alternate the direction
  // in each bank and reuse the wheel-fit pass on the existing promenade.
  const colors=['#313137','#305752','#b84a45','#e6e0d6','#26343c','#4c5870'];
  for(const [a,n] of [[509.9,9],[525.35,5],[534.6,4],[541.74,4],[548.43,4]]){
    for(let j=0;j<n;j++){
      const x=a+j*1.162;
      const z=rail(x)-1.61+.12*Math.cos(x*7),s=(j%3?Math.PI:0)+.119*Math.sin(x*6.19);
      items.push({x,z,k:5,s,c:lin(colors[Math.floor(x)%colors.length])});
      // The black delivery chests sit on the rear carriers. Restrict these
      // to the row with its tail toward the westbound carriageway.
      if(j%3&&a<540){
        const u=x-.607*Math.sin(s),v=z-.607*Math.cos(s),y=ground(u,v)+.894;
        box('metal',u,y,v,.527,.43,.515,'#202127',s);
        box('metal',u,y+.426,v,.553,.064,.539,'#323239',s);
        box('metal',u-.267*Math.sin(s),y+.046,v-.267*Math.cos(s),.47,.289,.031,
          j%2?'#23618e':'#982e3e',s);
      }
    }
  }
  return items;
}
