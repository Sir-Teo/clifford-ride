// The International School Showcase, 01:15–01:23. Grade 8 students
// displayed maths projects on chairs set on top of individual desks.
// See docs/school-film.md for the distinction between a set and its venue.
import {pi,pearl,ink} from './school-fittings.js';

const lemon='#ebeb96',metal='#e8e7db',edge='#99abae',seat='#a6babe';
const names=['Rolled paper tower','Folded star','Paper rocket','Card vehicle','Cube and pyramid','Spinning top'];

// Yellow presentation sheets with a drawing in the lower section. The
// drawings, dimensions, type and subjects are our own. No pupil names.
function sheets(W){
  const side=W.compact?172:248;
  W.art('modelSheet',3*side,2*side,(g,w,h)=>{
    g.scale(side/240,side/240);
    for(let i=0;i<6;i++){
      g.save();g.translate(i%3*240,Math.floor(i/3)*240);
      g.fillStyle=lemon;g.fillRect(0,0,240,240);
      const line=i===3?'#1b563c':'#282630';
      function section(x,y,w,h,fill='#fffff3'){
        g.fillStyle=line;g.fillRect(x,y,w,h);
        g.fillStyle=fill;g.fillRect(x+3,y+3,w-6,h-6);
      }
      section(8,9,146,35);section(162,9,70,35);
      g.fillStyle=line;g.font='bold 14px serif';g.fillText(names[i],15,30,131);
      g.font='bold 10px sans-serif';g.fillText('GRADE 8',173,30);
      for(let k=0;k<2;k++){
        const x=8+k*115;
        section(x,51,108,22);section(x,78,108,55);section(x,138,108,89,'#3783b0');
        g.fillStyle=line;g.font='bold 11px serif';g.fillText(k?'Design sketch':'Solids',x+7,66);
        for(let j=0;j<7;j++)g.fillRect(x+9,86+j*6,63+(j*29+i*5+k*17)%27,1.6);
        g.strokeStyle='#b3def0';g.lineWidth=1.35;
        const X=x+54,Y=181;
        for(const d of [0,1]){
          g.beginPath();
          const n=i%3===0?8:4;
          for(let j=0;j<=n;j++){
            const a=2*pi*j/n,b=(i+k)%2?29:20;
            g.lineTo(X+Math.sin(a)*b,Y-14+Math.cos(a)*13+d*27);
          }
          g.stroke();
        }
        for(const s of [-1,1])g.strokeRect(X+s*((i+k)%2?29:20),Y-14,0,27);
        g.fillStyle=pearl;g.fillRect(X-34,214,68,1.5);
      }
      g.restore();
    }
  });
}

function project(W,i,x,y,z,facing){
  const {cyl,box}=W;
  const p=(dx,h,dz,w,t,d,col,ry=0)=>box('plain',x+dx,y+h,z+dz,w,t,d,col,ry);
  if(i===0){
    // Fluted blue tower with broad cap, narrow panelled sides and base.
    const blue='#95b5de',light='#d8e6f7';
    p(0,0,0,.249,.018,.243,blue);
    cyl('plain',x,y+.018,z,.119,.238,light,12);
    for(let j=0;j<12;j++){
      const a=pi*j/6;
      p(.118*Math.sin(a),.017,.118*Math.cos(a),.009,.24,.009,'#afc8e7',a);
    }
    for(const h of [.083,.176])cyl('plain',x,y+h,z,.124,.006,blue,12);
    p(0,.248,0,.259,.029,.25,blue);
    p(0,.277,0,.212,.023,.216,'#a7c4eb');
    return;
  }
  if(i===3){
    // Laminated card, folded cab and wheels seen in profile.
    p(0,0,0,.368,.009,.27,'#90bf95');
    p(0,.043,0,.331,.043,.144,'#73a775');
    p(.004,.085,0,.299,.016,.158,'#b4ddbe');
    p(-.042,.098,0,.154,.05,.149,'#deebc9');
    p(-.057,.147,0,.079,.012,.103,'#82bf93');
    p(-.043,.11,.076,.121,.022,.004,'#679396');
    for(const s of [-1,1])for(const t of [-1,1]){
      const X=x+.107*s,Z=z+.087*t,b=W.buf('plain');
      for(let j=0;j<12;j++){
        const a=pi*j/6,c=a+pi/6;
        const q=(angle,r,u)=>[X+Math.sin(angle)*r,y+.048+Math.cos(angle)*r,Z+t*u];
        const face=(r,u,R,v,col)=>{
          const P=[q(a,r,u),q(c,r,u),q(c,R,v),q(a,R,v)];
          if(t<0)P.reverse();
          b.quad(...P,[0,0,t],[[0,0],[1,0],[1,1],[0,1]],W.lin(col));
        };
        face(.04,0,.03,.004,'#627575');
        face(.03,.004,.005,.007,'#d6decf');
        face(.005,.007,.0001,.008,'#344846');
      }
    }
    return;
  }
  if(i===4){
    p(0,0,0,.148,.119,.154,'#c9d4ef');
    p(0,.119,0,.156,.14,.162,pearl);
    cyl('plain',x,y+.259,z,.126,.116,'#bed2e3',4,.001);
    for(let j=0;j<3;j++){
      p((j-1)*.041,.022+.026*(j%2),facing*.078,.026,.026,.006,'#6789be');
      p((j-1)*.033,.185+.022*(j%2),facing*.082,.025,.046,.007,'#69af59');
    }
    for(const s of [-1,1])p(.096*s,.171,0,.048,.055,.048,'#e0e5dd');
    return;
  }
  const accent=i===1?'#e99995':i===2?'#dd9654':'#a3d759';
  cyl('plain',x,y,z,.084,.014,ink,12);
  cyl('metal',x,y+.012,z,.009,.16,edge,8);
  if(i===2){
    cyl('plain',x,y+.045,z,.046,.179,accent,8);
    cyl('plain',x,y+.224,z,.048,.093,'#cf554d',8,.001);
    for(const s of [-1,1])p(.05*s,.05,0,.041,.058,.017,pearl);
  }else{
    cyl('plain',x,y+.109,z,.012,.095,pearl,6,.083);
    cyl('plain',x,y+.203,z,.083,.096,accent,6,.001);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      p(.065*Math.sin(a),.193,.065*Math.cos(a),.046,.018,.142,accent,a);
    }
  }
}

export function modelShow(W,shadow){
  const p=(...args)=>W.box('plain',...args);
  sheets(W);
  for(let i=0;i<6;i++){
    const s=i<3?-1:1,x=s*1.95+(i%3-1)*.706,z=9.198;
    shadow(x,z,.706,.506,.29);
    p(x,.701,z,.696,.044,.512,'#efedcf');
    p(x,.691,z,.691,.012,.505,edge);
    p(x,.578,z,.57,.115,.43,metal);
    for(const t of [-1,1]){
      // Independent T runners and the adjustable chair feet above.
      for(const [X,h,d,height] of [[x+t*.263,0,.466,.69],[x+t*.163,.745,.415,.405]]){
        p(X,h+.006,z,.039,.034,d,metal);
        for(const k of [-1,1])p(X,h,z+k*d*.48,.046,.044,.039,edge);
        p(X,h+.034,z,.041,height-.034,.057,metal);
        p(X,h+height*.65,z,.047,.016,.063,edge);
        if(h)for(let k=0;k<3;k++)p(X+.021*t,h+.15+.031*k,z,.004,.01,.01,ink);
      }
      p(x+.18*t,1.145,z-.178*s,.026,.331,.025,metal);
    }
    p(x,.991,z,.29,.031,.029,metal);
    p(x,1.139,z,.407,.031,.409,seat);
    p(x,1.156,z,.386,.019,.391,'#bdced1');
    // Leave the carry handle punched through the back shell.
    p(x,1.329,z-.18*s,.416,.157,.033,seat);
    for(const t of [-1,1])p(x+.132*t,1.486,z-.18*s,.149,.048,.033,seat);
    p(x,1.534,z-.18*s,.389,.028,.033,seat);
    p(x,1.562,z-.18*s,.366,.009,.032,seat);
    p(x,.825,z+.256*s,.573,.012,.017,edge);
    for(const t of [-1,1])p(x+.213*t,.768,z+.245*s,.023,.387,.027,metal);
    p(x,1.363,z-.199*s,.203,.053,.014,edge);
    p(x,.506,z+.275*s,.676,.675,.01,lemon);
    const u=i%3/3,v=1-Math.floor(i/3)*.5;
    W.panel('modelSheet',x,.511,z+.282*s,.667,.666,s<0?pi:0,pearl,
      [[u+.002,v-.498],[u+.331,v-.498],[u+.331,v-.002],[u+.002,v-.002]]);
    project(W,i,x,1.175,z+.033*s,s);
  }
}
