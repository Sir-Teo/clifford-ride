// 蝶舞轩, on the approach from 青怡路. The two blue basins have
// rounded outer ends. Keep the globes and the screen
// positions common to both graphics profiles.
import * as T from './lib/three.module.min.js';

export function diewuPools({ground,pond,box,cyl,put,at,solid},compact=false){
  const sphere=compact?new T.SphereGeometry(1,8,5):new T.SphereGeometry(1,14,9);
  const rings=Array.from({length:4},(_,j)=>new T.TorusGeometry(.22+.16*j,.025,compact?4:5,compact?12:20));
  const colours=[[.93,.72,.3],[.35,.62,.8],[.9,.55,.6]];
  const stone='#d9c8a6',white=[.93,.93,.9];
  const blob=(x,y,z,s,c,ry=0,rz=0)=>put('plain',sphere,at(x,y,z,ry,0,rz,s),c);
  function butterfly(x,z,a,c){
    const y=ground(x,z),u=Math.cos(a),v=Math.sin(a);
    cyl('plain',x,y-.3,z,.42,1.1,'#d9c3a0',compact?8:12);
    blob(x,y+1.2,z,[.42,.42,.42],white);
    for(const s of [-1,1]){
      blob(x+u*s*.44,y+2.08,z-v*s*.44,[.5,.3,.05],c,a,s*.75);
      blob(x+u*s*.32,y+1.68,z-v*s*.32,[.32,.22,.05],[c[0]*.8,c[1]*.9,c[2]],a,-s*.45);
    }
    blob(x,y+1.8,z,[.06,.36,.06],'#23282a',a);
    solid(x,z,.9,.9);
  }
  for(const [x,side] of [[-321.9,-1],[-304.1,1]]){
    const inner=x-side*2.7,outer=x+side*2.7;
    const rim=[[inner,384],[outer,384]];
    for(let j=0;j<=4;j++){
      const a=j*Math.PI/8;
      rim.push([outer+side*2.4*(Math.cos(a)-1),395.1+2.4*Math.sin(a)]);
    }
    rim.push([inner,397.5]);
    pond(side>0?rim:rim.reverse(),{sharp:1,c:'#d8c6a4'});
    for(let i=0;i<3;i++)butterfly(inner-side*.9,386.5+i*5.4,side*.35,colours[(i+(side>0))%3]);

    // Screen bases and the ends of the coping stop short of 蝶舞七街.
    const z=398.5,y=ground(x,z);
    for(const k of [-2.4,0,2.4])box('plain',x+k,y-.4,z,.6,4,.6,stone);
    box('plain',x,y+3.5,z,6,.45,.9,'#e2d3b4');
    for(const k of [-1.2,1.2]){
      box('metal',x+k,y+.2,z,1.7,3.2,.06,'#6d6353');
      for(const g of rings)put('metal',g,at(x+k,y+1.8,z+.05),'#b8a06a');
    }
    solid(x,z,6,.9);
    const n=compact?10:20;
    cyl('white',x,y-.1,392,.28,1,white,n);
    cyl('white',x,y+.9,392,.3,.45,white,n,1.05);
  }
}
