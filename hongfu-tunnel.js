// Hongfu / Grand Tunnel, photographed just before opening in April 2017.
// Stationing is shared by the geometry, the ramp cut-outs and the rider.
import {hongfuGantry} from './hongfu-gantry.js';
import {MeshBasicMaterial,MeshStandardMaterial,RepeatWrapping,DoubleSide} from './lib/three.module.min.js';

const up=[0,1,0],down=[0,-1,0],white=[1,1,1];
const point=(q,o,y)=>[q.x-q.v*o,q.y+y,q.z+q.u*o];
const uv=[[0,0],[0,1],[1,1],[1,0]];
const grey=k=>[k,k,k];
function materials({mats,cv,tx,rng}){
  // One repeating bay. Bake a cool LED wash, seams between lining panels
  // and the grime line over the drain. No point light per luminaire.
  const [canvas,g]=cv(512,384);
  const wash=g.createLinearGradient(0,0,0,384);
  for(const [stop,color] of [[0,'#444449'],[.15,'#b9b9be'],[.5,'#b1b2b6'],[.84,'#a6a5a6'],[1,'#474443']])
    wash.addColorStop(stop,color);
  g.fillStyle=wash;g.fillRect(0,0,512,384);
  const light=g.createRadialGradient(256,82,12,256,82,240);
  light.addColorStop(0,'#f3f5ff');light.addColorStop(1,'rgba(233,238,255,0)');
  g.fillStyle=light;g.fillRect(0,0,512,384);
  const r=rng(934);
  for(let i=0;i<1450;i++){
    g.fillStyle='rgba(42,39,27,'+(.05+.15*r())+')';
    g.fillRect(r()*512,383-r()**3*36,1,2+r()*10);
  }
  for(let x=0;x<512;x+=64){
    g.fillStyle='#23242721';g.fillRect(x,0,1,384);
    g.fillStyle='#f9ffff35';g.fillRect(x+1,0,1,384);
  }
  const map=tx(canvas);map.wrapS=RepeatWrapping;
  const paint={vertexColors:true,side:DoubleSide};
  mats.boreWall=new MeshBasicMaterial({...paint,map,color:'#cacad0'});
  mats.boreLight=new MeshBasicMaterial(paint);
  const [drain,slots]=cv(128,32);
  slots.fillStyle='#635f56';slots.fillRect(0,0,128,32);
  for(let x=0;x<128;x+=16){
    slots.fillStyle='#968e7e';slots.fillRect(x,5,10,25);
    slots.fillStyle='#25252a';slots.fillRect(x,4,10,24);
  }
  const grille=tx(drain);grille.wrapS=RepeatWrapping;
  mats.boreGrille=new MeshBasicMaterial({...paint,map:grille});
  mats.boreFloor=new MeshBasicMaterial({...paint,map:mats.road.map});
  // Keep the open ramp lit by the sun and streetlamps as elsewhere.
  mats.rampBed=new MeshStandardMaterial({...paint,map:mats.road.map,roughness:.92});
}

function ventilator(W,q,o,compact){
  const B=W.buf('boreLight',q.x,q.z),n=compact?12:20;
  const v=(a,r,d)=>point(q,o+r*Math.sin(a),4.18+r*Math.cos(a)).map((c,i)=>c+d*[q.u,0,q.v][i]);
  const body=(a,b,r,R,col)=>{
    for(let j=0;j<n;j++){
      const t=2*Math.PI*j/n,h=2*Math.PI*(j+1)/n;
      const k=col*(.82+.32*Math.cos(t)+.28*Math.sin(t*3.0));
      B.quad(v(t,r,a),v(h,r,a),v(h,R,b),v(t,R,b),down,uv,[k*.94,k,k*1.05]);
    }
  };
  body(-1.65,1.65,.42,.42,.45);
  for(const s of [-1,1]){
    body(s*.84,s*.9,.432,.432,.1);
    body(s*1.65,s*1.74,.42,.445,.86);
    body(s*1.74,s*1.74,.445,.38,.68);
    body(s*1.74,s*1.2,.38,.36,.086);
    body(s*1.2,s*1.2,.36,0,.013);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,d=s*1.22;
      B.quad(v(a,.085,d),v(a+.34,.085,d),v(a+.6,.36,d),v(a+.24,.36,d),down,uv,grey(.095));
    }
    W.box('boreLight',...point(q,o+s*.22,4.59),.056,.54,.16,'#55595b',-q.h);
  }
}

export function makeHongfuTunnel(W,route,compact){
  materials(W);
  hongfuGantry(W,route,compact);
  const {entry,exit,length,sample}=route,{box,buf,ground,lin}=W;
  const sets=new Set([0,length,entry,exit]);
  for(const {s,l} of route.parts){
    const n=Math.ceil(l/(s<entry||s>=exit?2.2:3));
    for(let i=0;i<n;i++)sets.add(s+i*l/n);
  }
  const stations=[...sets].sort((a,b)=>a-b).map(sample);
  function top(q,o){
    const [x,,z]=point(q,o,0);
    return ground(x,z)+1-q.y;
  }
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],s=(a.s+b.s)/2,open=s<entry||s>=exit;
    const light=open?'white':'boreLight',floor=open?'rampBed':'boreFloor';
    function strip(m,l,h,r,H,n,c,Y=h,V=H,scale=1){
      const B=buf(m,a.x,a.z),u=a.s*scale,v=b.s*scale;
      B.quad(point(a,l,h),point(a,r,H),point(b,r,V),point(b,l,Y),n,
        [[u,0],[u,1],[v,1],[v,0]],c);
    }
    const lightPool=q=>1+.086*Math.cos((q.s-4)*Math.PI/4);
    const f=lightPool(a),g=lightPool(b);
    buf(floor,a.x,a.z).quad(point(a,-3.25,0),point(a,3.25,0),point(b,3.25,0),point(b,-3.25,0),up,
      [[a.s*.157,0],[a.s*.157,1],[b.s*.157,1],[b.s*.157,0]],
      grey(open?.56:1.02),undefined,open?undefined:[f,f,g,g]);
    if(!open){
      strip(light,-3.21,4.85,3.21,4.85,down,lin('#424145'));
      strip(light,-2.38,4.81,2.38,4.81,down,lin('#535355'));
    }
    for(const j of [-1,1]){
      const normal=[j*a.v,0,-j*a.u],opposite=normal.map(v=>-v),l=j*3.2,r=j*3.6;
      // Slotted kerb, toe of the wall, narrow ledge and crown.
      strip(light,j*2.84,0,j*2.92,.34,normal,lin('#888378'));
      strip(light,j*2.92,.34,l,.34,up,lin('#b7b1a5'));
      strip('boreGrille',j*2.7,.013,j*2.81,.013,up,white,.013,.013,1.4);
      strip(light,j*2.58,.017,j*2.66,.017,up,lin('#ecebe1'));
      if(open){
        const h=top(a,l),H=top(b,l);
        strip('plain',l,.34,l,h,normal,white,.34,H,.42);
        strip('plain',r,-.35,r,h,opposite,lin('#ece8da'),-.35,H,.42);
        strip('white',l,h,r,h,up,lin('#cbc7bc'),H,H);
        strip('metal',l-j*.01,h-.56,l-j*.01,h-.52,normal,lin('#8a857b'),H-.56,H-.52);
        // A narrow fillet joins the sloping outside face to the adjacent road.
        strip('white',r,h-1.025,j*4.1,h-1.025,up,lin('#a8a49e'),H-1.025,H-1.025);
        if(s<entry)for(const y of [.14,.32])
          strip('metal',j*3.4,h+y,j*3.4,h+y+.047,normal,lin('#476463'),H+y,H+y+.047);
      }else{
        strip('boreWall',l,.33,l,4.85,normal,white,.33,4.85,1/8);
        strip(light,j*3.06,4.29,j*3.06,4.44,normal,lin('#25262b'));
        strip(light,j*3.06,4.29,l,4.29,down,lin('#292b2d'));
        strip(light,j*2.23,4.61,j*2.23,4.7,normal,lin('#222227'));
        strip(light,j*2.23,4.61,j*2.36,4.61,down,lin('#313238'));
      }
    }
    if(s>entry+145)strip(light,-.067,.018,.067,.018,up,lin('#efece1'));
    else for(const j of [-1,1])
      strip(light,j*.032,.018,j*.121,.018,up,lin('#efece1'));
  }

  // Close both exposed ends of each parapet. Cut mesh edges and the
  // road centre coincide but crossfall can leave a slit at the lip.
  for(const s of [0,length]){
    const q=sample(s),dir=s?-1:1;
    for(const j of [-1,1]){
      const a=j*3.2,b=j*3.6,H=top(q,a);
      buf('white',q.x,q.z).quad(point(q,a,-.23),point(q,a,H),
        point(q,b,H),point(q,b,-.23),[-dir*q.u,0,-dir*q.v],uv,lin('#d8d6cf'));
    }
    buf('white',q.x,q.z).quad(point(q,-3.26,-.3),point(q,3.26,-.3),
      point(q,3.26,0),point(q,-3.26,0),[dir*q.u,0,dir*q.v],uv,lin('#77746e'));
  }

  // The portal face follows the shallow arch over the five light housings.
  for(const s of [entry,exit]){
    const q=sample(s),j=s===entry?-1:1;
    const arch=o=>4.85-.35*(o/3.6)**2;
    for(let i=0;i<16;i++){
      const a=-3.6+i*.45,b=a+.45,h=top(q,a),H=top(q,b);
      buf('white',q.x,q.z).quad(point(q,a,arch(a)),point(q,b,arch(b)),
        point(q,b,H),point(q,a,h),[q.u*j,0,q.v*j],uv,lin('#f8f7f0'));
    }
  }
  // Roadside rumble markings, skewed towards the direction of travel.
  const bar=(s,l,r,w,skew=0,colour='#f4f2e6')=>{
    const a=sample(s),b=sample(s+w),c=sample(s+skew),d=sample(s+skew+w);
    buf(s<entry?'white':'boreLight',a.x,a.z).quad(point(a,l,.027),point(b,l,.027),
      point(d,r,.027),point(c,r,.027),up,uv,lin(colour));
  };
  for(let s=1;s<entry+147;s+=1.64)for(const j of [-1,1]){
    bar(s,.145*j,.386*j,.71,.18);
    bar(s,2.24*j,2.56*j,.71,-.18);
  }
  for(const [s,n] of [[9,2],[32,2],[53,3],[70,3],[85,4],[114,3],[151,4],[178,4]])
    for(let i=0;i<n;i++)for(const j of [-1,1])bar(s+.37*i,.41*j,2.2*j,.19);
  for(let s=entry+148;s<exit-22;s+=4.7)bar(s,-2.35,-2.04,1.74);
  for(const s of [entry-1.3,exit+.8]){
    bar(s,-2.83,2.83,.43,0,'#3e3e3f');
    const q=sample(s+.21);
    for(let o=-2.8;o<2.83;o+=.096)
      box('metal',...point(q,o,.035),.034,.012,.41,'#999690',-q.h);
  }
  for(let s=0;s<entry;s+=2.8){
    const q=sample(s);
    for(const j of [-1,1])box('metal',...point(q,j*3.4,top(q,j*3.2)+.18),.055,.43,.052,'#475b5a',-q.h);
  }
  for(let s=entry+2;s<exit;s+=8){
    const q=sample(s);
    for(const j of [-1,1]){
      box('boreLight',...point(q,j*2.24,4.56),.37,.12,.58,'#1b1c1e',-q.h);
      box('boreLight',...point(q,j*2.24,4.49),.28,.024,.45,[1.8,1.88,1.99],-q.h);
      box('boreLight',...point(q,j*3.184,.61),.035,.068,.19,'#6adfc4',-q.h);
    }
  }
  // Direction panels on the outside of the tight bend.
  for(let s=entry+78;s<entry+145;s+=1.52){
    const q=sample(s),B=buf('boreLight',q.x,q.z);
    // All four corners and the arrow paint share one tangent plane,
    // even across a bend between adjacent wall panels.
    const face=(l,r,h,H,t,color,o)=>B.quad(
      ...[[l,h],[l+t,H],[r+t,H],[r,h]].map(([d,y])=>
        [q.x+d*q.u-o*q.v,q.y+y,q.z+d*q.v+o*q.u]),
      [q.v,0,-q.u],uv,lin(color));
    face(-.57,.57,1.42,2.15,0,'#1549a0',3.095);
    for(const d of [-.46,.04]){
      face(d,d+.21,1.46,1.785,.23,'#f5f9fc',3.082);
      face(d+.23,d+.44,1.785,2.11,-.23,'#f5f9fc',3.082);
    }
  }
  for(let s=entry+41;s<exit-18;s+=51){
    const q=sample(s);
    box('boreLight',...point(q,3.14,1.34),.12,1.4,.79,'#89898a',-q.h);
    box('boreLight',...point(q,3.07,1.34),.035,1.29,.72,'#c5c6c6',-q.h);
    box('boreLight',...point(q,3.047,1.62),.02,.24,.6,'#be2924',-q.h);
    for(const d of [-.25,0,.25]){
      const p=sample(s+d);
      box('boreLight',...point(p,3.027,1.62),.01,.16,.015,'#e2daca',-p.h);
    }
    box('boreLight',...point(q,3.13,2.32),.15,.11,.33,'#f4f6fb',-q.h);
    box('boreLight',...point(q,3.13,2.42),.15,.09,.24,'#bf4634',-q.h);
    box('boreLight',...point(q,3.046,1.25),.02,.16,.057,'#494342',-q.h);
  }
  for(const s of [entry+59,entry+221,entry+473,exit-91])
    for(const o of [-.86,.86])ventilator(W,sample(s),o,compact);
}
