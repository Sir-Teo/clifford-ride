// 晋福路 west of the gate. See docs/mingdu-evidence.md.
// A single run of recessed shops crosses the south faces of 1, 3 and 4栋.
// Each group ends at a change of material, bay pitch or ground level.
import {releasePaint} from './static-paint.js';
import {MeshStandardMaterial,Texture,SRGBColorSpace} from './lib/three.module.min.js';

const red='#c72732',cream='#f6efdf',ink='#201e22',gold='#edce82';
const panels=[
  ['中国银行','BANK OF CHINA',cream,ink,'#a3283b'],
  ['24小时自助银行','SELF SERVICE',red,cream],
  ['招 商 银 行','CHINA MERCHANTS BANK',red,cream],
  ['金葵花  理财中心','SUNFLOWER',red,cream],
  ['GRCBANK','','#345360',cream,gold],
  ['广州农商银行','','#395362',cream,gold],
  ['中国工商银行','ICBC',cream,ink,'#9c232b'],
  ['中国农业银行','AGRICULTURAL BANK OF CHINA','#f6f4ee',ink,'#197d72'],
  ['中国建设银行','China Construction Bank','#f5f4e9',ink,'#234885'],
  ['发型设计','HAIR STUDIO',ink,cream],
  ['生活馆','',red,cream],
  ['natural colour','',ink,cream],
  ['花 艺','FLOWERS','#213467',cream],
  ['美 容','BEAUTY',ink,gold],
  ['设计工作室','STUDIO',cream,ink],
  ['全屋定制','',cream,ink]
];
export const arcadeBays=[
  [-823,-806,[0,0,0]],[-806,-788.7,[0,0,0]],[-788.7,-782.8,[1]],
  [-782.8,-759.2,[2,3,4,5],true],
  [-759.2,-734,[6,6,6,6]],[-734,-716.5,[7,7,7,7]],[-716.5,-699.1,[8,8,8]],
  [-699.1,-693.3,[14]],[-693.3,-669.7,[9,10,11,12],true],
  [-669.7,-654,[13,13,14]],[-654,-630.4,[13,9,14,15],true],[-630.4,-624.9,[10]]
];

function atlas(cv,size){
  const [c,g]=cv(size,size);
  g.scale(size/1024,size/1024);
  for(const [i,[zh,en,bg,fg,accent]] of panels.entries()){
    g.save();
    g.translate(i%2*512,(i>>1)*128);
    // Reserve the last 192 pixels of the studio row for the small
    // warning plaque. Keep a gutter on both sides of the split.
    if(i===15)g.scale(.625,1);
    g.fillStyle=bg;g.fillRect(0,0,512,128);
    if(i===6){
      g.fillStyle=accent;
      g.beginPath();g.arc(256,22,16,0,Math.PI*2);g.fill();
      g.fillStyle=bg;
      g.fillRect(246,20,20,4);g.fillRect(254,12,4,20);
      g.fillStyle=accent;g.fillRect(143,76,226,3);
      g.textAlign='center';g.textBaseline='middle';
      g.fillStyle=ink;g.font='bold 30px sans-serif';g.fillText(en,256,60);
      g.font='bold 44px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText(zh,256,100);
      g.restore();continue;
    }
    if(accent){
      g.fillStyle=accent;
      g.beginPath();g.arc(59,62,31,0,Math.PI*2);g.fill();
      g.fillStyle=bg;
      g.beginPath();g.arc(59,62,20,0,Math.PI*2);g.fill();
      g.fillStyle=accent;g.fillRect(51,42,16,40);
      g.fillRect(0,117,512,6);
    }
    const x=accent?300:256;
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=fg;
    g.font='bold 54px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillText(zh,x,en?47:65,accent?368:460);
    if(en){
      g.font='bold 21px Arial,sans-serif';
      g.fillText(en,x,95,accent?360:460);
    }
    g.restore();
  }
  g.translate(832,896);
  g.fillStyle='#f8e35c';g.fillRect(0,0,192,128);
  g.strokeStyle=g.fillStyle=ink;g.lineWidth=2;
  g.strokeRect(10,10,172,108);
  g.font='bold 25px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('当心来车',76,70,99);
  g.beginPath();g.moveTo(19,83);g.lineTo(43,36);g.lineTo(67,83);g.closePath();
  g.lineWidth=4;g.stroke();
  g.fillRect(31,68,24,7);g.fillRect(36,62,13,7);
  for(const x of [34,48])g.fillRect(x,75,4,4);
  return c;
}

function lettering({mats,cv,night,compact}){
  if(!mats||mats.mingduSigns)return;
  const map=new Texture();
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=compact?2:8;
  const m=mats.mingduSigns=new MeshStandardMaterial({map,roughness:.55,emissive:0xffffff,
    emissiveMap:map,emissiveIntensity:0});
  // One atlas for the entire row. A distant entrance only needs the
  // colour rhythm. Defer the larger characters until the lane is in reach.
  m.onBeforeRender=(_r,_scene,{position:p})=>{
    const dx=Math.max(0,-823-p.x,p.x+625),dz=p.z+144;
    const close=dx*dx+dz*dz+p.y*p.y<180**2;
    if(map.image){
      if(!close)return;
      map.dispose();
    }
    map.image=atlas(cv,close?(compact?768:1024):128);
    map.needsUpdate=true;
    map.onUpdate=releasePaint;
    if(close)delete m.onBeforeRender;
  };
  night.push([m,.74,.115]);
}

function pier({box,solid,buf,lin},x,y,z,dark,paired){
  const stone=dark?'#342f30':'#876f5f',trim=dark?'#26252a':'#705c50';
  box('plain',x,y-.43,z,.8,8.18,.809,stone);
  box('plain',x,y-.37,z,.864,1.39,.854,'#2e2927');
  box('metal',x,y+1.02,z,.887,.073,.88,'#453e38');
  box('plain',x,y+7.66,z,.884,.106,.88,trim);
  // A narrow pale stripe runs behind each lantern. The two ends of
  // adjoining cladding runs have paired stripes and lamps.
  const face=buf('plain',x,z);
  for(const offset of paired?[-.206,.206]:[0]){
    const X=x+offset;
    const panel=(w,h,H,d,c)=>face.quad([X-w,y+h,z+d],[X+w,y+h,z+d],
      [X+w,y+H,z+d],[X-w,y+H,z+d],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],lin(c));
    panel(.171,1.093,6.39,.411,ink);
    panel(.109,1.093,6.29,.419,'#cbad8e');
    panel(.109,2.02,2.04,.424,trim);
    panel(.109,4.73,4.75,.424,trim);
    box('metal',X,y+2.774,z+.526,.301,.781,.221,ink);
    panel(.124,2.841,3.493,.645,'#eee3c4');
    panel(.008,2.841,3.493,.652,ink);
    for(const h of [3.048,3.268])panel(.124,h,h+.017,.652,ink);
  }
  if(x> -717&&x< -699){
    const u=x+(paired?-.196:.196),Z=z+.43;
    buf('mingduSigns',x,z).quad([u-.175,y+1.104,Z],[u+.175,y+1.104,Z],
      [u+.175,y+1.334,Z],[u-.175,y+1.334,Z],[0,0,1],
      [[.816,.004],[.996,.004],[.996,.121],[.816,.121]],[.86,.86,.86]);
  }
  solid(x,z,.85,.87);
}

export function mingduArcade(site){
  const {ground,box,lin,buf,solid}=site;
  lettering(site);
  planters(site);
  shelter(site);
  const back=-146.78,front=-144.18;
  for(const [a,b,signs,dark] of arcadeBays){
    const mid=(a+b)/2,y=ground(mid,front)+.116,L=b-a,bay=L/signs.length;
    const base=dark?'#302e32':'#725c50';
    // A continuous parapet and a deeper shadow line below the signs.
    // Close the gap to the two towers set behind the retail line.
    const z0=dark?-149.66:-147.33;
    box('plain',mid,y-1.5,(back+z0)/2,L,8.94,back-z0,base);
    solid(mid,(back+z0)/2,L,back-z0);
    box('plain',mid,y+3.62,(front+back)/2,L,3.82,front-back+.08,base);
    box('metal',mid,y+3.55,(front+back)/2,L,.083,front-back+.07,'#392f29');
    box('plain',mid,y+7.39,front,L,.104,.173,dark?'#3a3634':'#927766');
    for(let i=0;i<signs.length;i++){
      const id=signs[i],x=a+bay*(i+.5),X=x-bay/2,w=bay-.854;
      const low=ground(x,back)+.126;
      pier(site,X,ground(X,front)+.116,front,dark,i===0&&a!==arcadeBays[0][0]);
      box('plain',x,low-.28,back+.175,bay-.037,.385,.418,'#c3a688');
      box('metal',x,low+.105,back+.048,bay-.07,3.53,.075,'#2b2827');
      const pane=buf('foyer',x,back);
      for(let j=0;j<4;j++){
        const u=X+.105+j*(bay-.21)/4,v=u+(bay-.21)/4-.054;
        const z=back+.102,H=y+3.45;
        const tint=id===1||id===6?'#9dabad':j===0?'#7f7166':'#87998c';
        pane.quad([u,low+.13,z],[v,low+.13,z],[v,H,z],[u,H,z],[0,0,1],
          [[.02,.03],[.97,.03],[.97,.97],[.02,.97]],lin(tint));
      }
      box('metal',x,low+2.38,back+.115,bay-.06,.067,.078,'#393531');
      for(const s of [-1,1]){
        box('metal',x+s*.115,low+.86,back+.188,.038,.69,.083,'#c5b69a');
        box('metal',x+s*.115,low+1.13,back+.119,.042,.063,.18,'#c5b69a');
      }
      if(id===8){
        // Frosted band and blue centre line behind the pull handles.
        const glass=buf('metal',x,back);
        for(const [h,d,tone] of [[.065,.116,'#bbd7de'],[.029,.121,'#244d87']]){
          const l=X+.11,r=X+bay-.11,z=back+d,H=low+1.27;
          glass.quad([l,H-h,z],[r,H-h,z],[r,H+h,z],[l,H+h,z],
            [0,0,1],[[0,0],[1,0],[1,1],[0,1]],lin(tone));
        }
      }
      if(id===7||id===8||id>=10&&id%2===0){
        const X=x+(id%2?1:-1)*w*.239;
        box('white',X,low+1.127,back+.139,.458,.7,.027,'#dfe6da');
        box('metal',X,low+1.675,back+.158,.45,.14,.016,id===7?'#19816c':'#316ab7');
        for(let j=0;j<4;j++)
          box('metal',X,low+1.58-j*.106,back+.161,.322,.024,.018,'#42535a');
      }
      if(id===1||id===4||id===6&&i===0){
        for(const s of [-1,1]){
          const X=x+s*.59;
          box('metal',X,low+.096,back+.353,1.055,1.78,.534,'#41566b');
          box('metal',X,low+1.018,back+.625,.744,.627,.041,'#abb4b9');
          box('white',X,low+1.104,back+.65,.522,.456,.035,'#233446');
          box('metal',X,low+.884,back+.706,.837,.083,.266,'#868c8d');
        }
      }
      // Leave a strip of masonry between sign boxes and lanterns.
      box('metal',x,y+3.636,front+.207,w,1.658,.411,'#383437');
      const u=id%2/2+.004,U=u+(id===15?.302:.492),V=1-(id>>1)/8-.004,v=V-.117;
      const z=front+.423,l=x-w/2+.036,r=x+w/2-.036;
      buf('mingduSigns',x,z).quad([l,y+3.68,z],[r,y+3.68,z],[r,y+5.26,z],[l,y+5.26,z],
        [0,0,1],[[u,v],[U,v],[U,V],[u,V]],[1,1,1]);
    }
  }
  pier(site,-624.9,ground(-624.9,front)+.116,front,false);
}

// The planters are capped with a narrow pale kerb. Their long sides
// follow the slope of the street. The gaps leave room for foot traffic.
export const beds=[[-815.6,-786.8],[-784.4,-746.8],[-744.8,-723.6],[-717.5,-663.7],[-661.1,-625.7]];
function planters({buf,box,solid,ground,lin}){
  const z=-134.76;
  for(const [a,b] of beds){
    const stone=buf('plain',a,z),leaves=buf('hedge',a,z);
    const n=Math.ceil((b-a)/.82);
    const sides=[[0,0,1],[0,.707,.707],[0,1,0],[0,.707,-.707],[0,0,-1]];
    const lime=[.82,.86,.56],olive=[.54,.64,.41];
    let prev;
    for(let j=0;j<=n;j++){
      const x=a+(b-a)*j/n,y=ground(x,z)+.116,top=y+.36;
      const dz=.031*Math.sin(4*x),h=top+.44+.021*Math.sin(6*x);
      const row=[[x,top,z+.46+dz],[x,h-.09,z+.48+dz],[x,h,z+.39+dz],
        [x,h,z-.38+dz],[x,h-.08,z-.48+dz],[x,top,z-.46+dz]];
      if(prev){
        for(let i=0;i<5;i++){
          const q=[prev[i],row[i],row[i+1],prev[i+1]];
          leaves.quad(...q,sides[i],q.map(([u,v,t])=>[u*1.47,(t+v*(i<2?1:i>2?-1:0))*1.57]),
            i===2?[.99,1,.78]:i===0||i===4?olive:lime);
        }
        for(const sign of [-1,1]){
          const q=z+sign*.506,u=prev[0][0],v=prev[0][1];
          stone.quad([u,v-.51,q],[x,top-.51,q],[x,top,q],[u,v,q],
            [0,0,sign],[[u,0],[x,0],[x,.51],[u,.51]],lin('#c4ac94'));
        }
      }
      if(j===0||j===n){
        leaves.quad(row[0],row[1],row[4],row[5],[j?1:-1,0,0],[[0,0],[0,.49],[1,.49],[1,0]],olive);
        box('plain',x,top-.49,z,.07,.49,1.01,'#b0947e');
      }
      prev=row;
    }
    const steps=Math.ceil((b-a)/2);
    for(let k=0;k<steps;k++){
      const w=(b-a)/steps,x=a+(k+.5)*w;
      box('plain',x,ground(x,z)+.396,z,w+.006,.093,1.073,'#dbc6ab');
    }
    solid((a+b)/2,z,b-a,1.03);
  }
}

function shelter({ground,box,solid}){
  const x=-720.41,z=-134.66,y=ground(x,z)+.106;
  for(const s of [-1,1]){
    const X=x+s*1.995;
    box('white',X,y-.21,z,.086,2.65,.086,'#efece3');
    box('white',X,y+2.322,z,.099,.074,1.87,'#efece3');
    box('white',X,y-.13,z,.19,.36,.19,'#d6d3c9');
    solid(X,z,.14,.14);
    box('metal',x,y+2.332,z+s*.92,4.34,.108,.097,'#d3d2c3');
  }
  // Form the small curved canopy from tangent strips.
  for(let i=-3;i<=3;i++){
    const a=i*.193;
    box('metal',x,y+1.176+1.5*Math.cos(a),z+1.5*Math.sin(a),4.32,.048,.303,
      '#256452',0,a);
    for(const u of [-2.15,-1,0,1,2.15]){
      box('white',x+u,y+1.198+1.5*Math.cos(a),z+1.5*Math.sin(a),.041,.051,.303,
        '#dbe0d6',0,a);
    }
  }
  box('plain',x-1.99,y+.74,z,.125,1.3,.65,'#377867');
  box('white',x-1.99,y+1.78,z,.142,.047,.67,cream);
  box('plain',x,y+.34,z,2.89,.112,.37,'#665446');
  for(const s of [-1,1]){
    box('white',x+s*1.14,y-.1,z,.13,.46,.28,'#c8c6ba');
    solid(x+s*1.14,z,.13,.28);
  }
  solid(x,z,2.89,.37);
}
