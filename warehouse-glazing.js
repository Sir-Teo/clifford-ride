// A continuous strip of metal casements, the brass screens on the ends,
// a small shop and two finishes for closed service bays.
import {facadePaint} from './facade-paint.js';

export function warehouseGlazing({mats,night,cv,rng}){
  const m=mats.warehouseGlass=facadePaint(cv,1260,-627,{vertexColors:true,
    roughness:.47,metalness:.11,emissive:0xfff6e6,emissiveIntensity:.03},cv=>{
    const [sheet,g]=cv(512,384),[lamp,e]=cv(256,192);
    const random=rng(5361);
    const rect=(x,y,w,h,c,p=g)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
    const fade=(y,h,...col)=>{
      const brush=g.createLinearGradient(0,y,0,y+h);
      col.forEach((c,i)=>brush.addColorStop(i/(col.length-1),c));
      return brush;
    };
    e.scale(.5,.5);
    rect(0,0,512,384,'#040609',e);
    rect(0,0,512,128,fade(0,128,'#61748b','#adc1c7','#78909e','#384552'));
    // Reflections of the hills, workshop roofs and gridded apartments.
    for(let x=0;x<=512;x+=4){
      const y=78+Math.sin(.042*x)*7+Math.cos(.098*x)*3+random()*6;
      rect(x,y,5,128-y,'#32484270');
    }
    for(const [x,w,y] of [[46,42,54],[88,22,40],[120,32,46],[329,56,33],[385,30,39]]){
      rect(x,y,w,110-y,'#4150569f');
      rect(x,y,w*.22,110-y,'#a2b4bb9a');
      for(let i=x+2;i<x+w-2;i+=5)for(let j=y+2;j<110;j+=6)
        rect(i,j,3,4,random()<.25?'#bbc6cc8d':'#141f392a');
    }
    for(let i=0;i<12;i++){
      const d=512/12,x=i*d;
      const on=i===1||i===7||i===8;
      rect(x,0,d,128,i%3?'#1824392d':'#f4dcb918');
      rect(x,0,d,128,on?'#e2cc96':'#242c36',e);
      if(i%4===1){
        rect(x+4,26,d-8,99,'#c6c1b77a');
        for(let t=x+6;t<x+d-4;t+=4)rect(t,28,1.6,94,'#635c5836');
      }
      for(const p of [e,g]){
        const c=p===g?'#242931':'#101115';
        rect(x,0,2.7,128,c,p);
        rect(x,23,d,3,c,p);
        rect(x,123,d,5,c,p);
        rect(x,0,d,4,c,p);
      }
      rect(x+3,6,1.2,117,'#bcc2be8c');
      rect(x+3,57,2.4,9,'#252931');
    }

    // Rust-coloured lattice sits behind the much deeper cream fins.
    rect(0,128,256,128,fade(128,128,'#251b1a','#71433c','#352825'));
    rect(0,128,256,128,'#471d10',e);
    g.strokeStyle='#b18c71';g.lineWidth=1.6;
    for(let x=0;x<=256;x+=16)for(let y=154;y<246;y+=24){
      g.beginPath();g.moveTo(x,y);g.lineTo(x+15,y+24);
      g.moveTo(x+15,y);g.lineTo(x,y+24);g.stroke();
    }
    for(let x=6;x<256;x+=16)rect(x,130,2.5,126,'#b08a6b');
    rect(0,153,256,4,'#d8ccc1');
    rect(0,242,256,4,'#968677');

    rect(256,128,256,128,fade(128,128,'#585756','#a09d94','#8c8a82'));
    for(let y=130;y<256;y+=4){
      rect(256,y,256,1.1,'#282727a5');
      rect(256,y+1,256,1,'#ffffff50');
    }
    for(let x=256;x<512;x+=3)rect(x,128,2,128,random()<.5?'#acb0aa14':'#25282b11');

    rect(0,256,512,128,fade(256,128,'#2b2522','#695a45','#3e3931'));
    rect(0,256,512,128,'#4f4133',e);
    const packs=['#c63135','#ceecf0','#335a86','#f0ac42','#77a571','#dfd1b7'];
    for(const x of [9,180,350])for(const y of [274,300,326,352]){
      for(let j=0;j<19;j++){
        const h=10+random()*9;
        rect(x+j*8,y+20-h,7,h,packs[Math.floor(random()*6)]);
        rect(x+j*8,y+20-h,7,h,random()<.55?'#866844':'#4b3528',e);
        rect(x+j*8,y+11,6,3,'#eee4dbb4');
      }
      rect(x,y+20,152,3,'#322f2b');
      rect(x,y+20,152,3,'#201b19',e);
    }
    for(let i=0;i<8;i++){
      const x=64*i;
      rect(x,256,64,128,'#35587665');
      rect(x,257,4,127,'#1b2528');
      rect(x,257,4,127,'#140e0b',e);
      rect(x+8,263,45,3,'#f4efde');
      rect(x+8,263,45,3,'#fffbec',e);
    }
    return [sheet,lamp];
  });
  night.push([m,.56,.03]);
}
