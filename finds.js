import {eastArmFind} from './qingyi-east.js';
import {entryApron} from './qingyi-entry.js';
// Things to find while riding: real places, small street scenes and things that happen. Scenes and their words are made up.
import * as T from './lib/three.module.min.js';
import {gardenDriveway} from './garden-lane.js';
import {approachPaving} from './lake-approach.js';
import {onLakePlaza} from './lake-plaza.js';
import {pierTop} from './lake-pier.js';
import {apronHeight} from './hupan-paving.js';
import {sceneBuildings} from './hupan-site.js';
import {rng,ground,roadY} from './world.js';
import {namedStreets,discoveryReach,discoveryIndex} from './discovery-roads.js';
import {merge} from './models.js';
import {withinRoadDistance} from './navigation.js';
import {cquPoint,vergeGaps} from './cqu-site.js';
const PI=Math.PI,M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const O=(x,y,z,a,b,c,k,rx=0,ry=0,rz=0)=>[new T.SphereGeometry(1,16,12),M(x,y,z,rx,ry,rz,a,b,c),k],B=(x,y,z,w,h,d,k,rx=0,ry=0,rz=0)=>[new T.BoxGeometry(w,h,d),M(x,y,z,rx,ry,rz),k],C=(x,y,z,r,h,k,R=r,n=14,rx=0,ry=0,rz=0)=>[new T.CylinderGeometry(r,R,h,n),M(x,y,z,rx,ry,rz),k],
 tube=(pts,r,k,n=14)=>[new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7),null,k],lathe=(pr,k,m,n=18)=>[new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),n),m||null,k];
const cat=(c,d,sit)=>{const L=[];if(sit){L.push(O(0,.15,-.03,.085,.13,.11,c,-.25),O(0,.25,.045,.062,.1,.065,c,.15),O(0,.24,.095,.04,.075,.03,d),O(-.055,.06,-.02,.05,.06,.1,c),O(.055,.06,-.02,.05,.06,.1,c));for(const s of[-1,1])L.push(C(s*.032,.1,.09,.018,.19,c,.02,8),O(s*.032,.014,.108,.023,.015,.034,d));L.push(tube([[.03,.03,-.12],[.13,.025,-.1],[.17,.025,.02],[.12,.025,.12]],.019,d))}
  else L.push(O(0,.075,0,.1,.08,.19,c),O(.03,.07,-.1,.1,.075,.1,c),O(-.03,.03,.17,.022,.018,.07,d),O(.045,.03,.17,.022,.018,.07,d),tube([[.06,.03,-.19],[.16,.025,-.13],[.17,.025,.02],[.12,.03,.12]],.02,d));
  const y=sit?.385:.105,z=sit?.075:.2;L.push(O(0,y,z,.062,.054,.058,c),O(0,y-.018,z+.048,.028,.02,.022,'#efe8dc'),O(0,y-.008,z+.069,.007,.005,.005,'#c4746c'));for(const s of[-1,1]){L.push([new T.ConeGeometry(.026,.05,5),M(s*.036,y+.058,z-.004,-.1,0,-s*.25),d]);L.push(O(s*.024,y+.01,z+.052,.009,sit?.009:.002,.005,'#1c1d12'))}return L};
const pot=(x,z,s,k='#b04a33')=>lathe([[0,0],[.13,0],[.17,.2],[.2,.24],[.2,.28],[.165,.28],[.16,.24],[0,.24]],k,M(x,0,z,0,0,0,s)),kum=(x,z,s,seed)=>{const r=rng(seed),L=[pot(x,z,s,'#a5261e'),C(x,.42*s,z,.016*s,.4*s,'#5d4a33')];for(let i=0;i<60;i++){const a=r()*7,h=r(),R=.27*(1-h*.8)*s;L.push([new T.SphereGeometry(1,6,5),M(x+Math.cos(a)*R,(.5+h*.62)*s,z+Math.sin(a)*R,r()*3,a,0,.085*s,.045*s,.075*s),new T.Color().setHSL(.28+r()*.05,.5,.13+r()*.09)])}for(let i=0;i<34;i++){const a=r()*7,h=r(),R=(.33*(1-h*.78))*s;L.push([new T.SphereGeometry(1,7,6),M(x+Math.cos(a)*R,(.46+h*.6)*s,z+Math.sin(a)*R,0,0,0,.025*s),'#e8871b'])}return L};
const stool=(x,z,k)=>[C(x,.21,z,.13,.42,k,.17,12),C(x,.43,z,.16,.03,k,.16,16)];
const chair=(x,z,a)=>{const m=M(x,0,z,0,a,0),w='#c39a58',L=[];for(const s of[-1,1]){L.push(tube([[s*.25,0,.22],[s*.25,.36,.2],[s*.25,.6,.12],[s*.25,.62,-.14]],.016,w),tube([[s*.24,0,-.3],[s*.24,.34,-.16],[s*.24,.66,-.2],[s*.22,1.02,-.36]],.016,w))}for(let i=0;i<9;i++)L.push(B(0,.37,.2-i*.045,.48,.012,.036,i%2?w:'#b38a4a'));for(let i=0;i<11;i++)L.push(B(0,.45+i*.052,-.19-i*.0135,.46,.042,.012,i%2?w:'#b38a4a',-.26));return L.map(([g,q,k])=>[g,q?m.clone().multiply(q):m,k])};
const bird=()=>{const w='#f4f4ee',L=[O(0,.62,-.02,.085,.095,.2,w,.35),O(0,.58,-.2,.045,.035,.13,w,.55),tube([[0,.68,.13],[0,.82,.2],[0,.9,.12],[0,1.02,.14],[0,1.08,.2]],.024,w,18),O(0,1.085,.215,.03,.028,.05,w),[new T.ConeGeometry(.013,.15,8),M(0,1.078,.32,1.62),'#d9a320']];for(const s of[-1,1])L.push(C(s*.035,.27,-.02,.009,.54,'#25282a',.009,7),O(s*.035,.008,.02,.03,.006,.05,'#25282a'),O(s*.018,1.095,.24,.005,.005,.005,'#111'),O(s*.07,.63,-.06,.03,.075,.19,'#e9ebe6',.4));return L};
const wing=s=>{const g=new T.PlaneGeometry(.62,.24,8,2),p=g.attributes.position;g.rotateX(-PI/2);g.translate(.31,0,0);for(let i=0;i<p.count;i++){const x=p.getX(i);p.setXYZ(i,s*x,Math.sin(x*2.6)*.07,p.getZ(i)*(1-x*.75)-.02-x*.12)}g.computeVertexNormals();return merge([[g,null,'#f6f6f1']])};
const KINDS={
 steam:()=>{const L=[B(0,.36,0,.9,.72,.55,'#aeb5b7'),B(0,.725,0,.96,.03,.6,'#c9cfd0'),B(0,.36,.28,.8,.5,.01,'#8f979a')];for(const[x,n]of[[-.24,5],[.24,3]]){for(let i=0;i<n;i++)L.push(C(x,.8+i*.105,0,.19,.095,i%2?'#c99a55':'#d5a863',.19,24),[new T.TorusGeometry(.192,.008,6,24),M(x,.845+i*.105,0,PI/2),'#8f6530']);L.push(C(x,.8+n*.105-.035,0,.15,.03,'#d9b06c',.195,24),O(x,.8+n*.105-.005,0,.022,.016,.022,'#8f6530'))}return L},
 bag:()=>[B(0,.21,0,.3,.38,.15,'#2f62b0'),O(0,.4,0,.15,.06,.075,'#2f62b0'),B(0,.15,.09,.24,.2,.05,'#27529a'),B(0,.24,.118,.2,.012,.006,'#e8c24a'),B(0,.33,.078,.1,.05,.006,'#f0efe9'),tube([[-.05,.43,-.02],[-.03,.5,-.02],[.03,.5,-.02],[.05,.43,-.02]],.009,'#1e3e74'),C(.17,.13,.02,.034,.2,'#7fc1c9',.034),C(.17,.245,.02,.025,.04,'#e86d5a')],
 kick:()=>[B(0,.085,0,.1,.02,.44,'#e2547c'),...[[-.045,.25],[.045,.25],[0,-.25]].map(([x,z])=>C(x,.05,z,.048,.022,'#2a2c30',.048,18,0,0,PI/2)),C(0,.4,.24,.013,.64,'#d3d7d9',.013,10,-.12),C(0,.71,.2,.012,.27,'#d3d7d9',.012,10,0,0,PI/2),...[-1,1].map(s=>C(s*.125,.71,.2,.017,.08,'#7a4fb0',.017,10,0,0,PI/2)),...[-1,1].map(s=>B(s*.165,.63,.2,.004,.14,.02,'#f3c744'))],
 melon:()=>{const L=[B(0,.02,0,1.3,.03,.8,'#4f7fa8')],r=rng(3);const m=(x,y,z,s)=>{L.push(O(x,y,z,s,s*.92,s*1.1,'#2f6b34'));for(let i=0;i<8;i++)L.push([new T.TorusGeometry(s*1.002,.006,4,20,PI),M(x,y,z,PI/2,i*PI/8,PI/2,1,.92,1.0),'#17401f'])};for(let i=0;i<4;i++)for(let j=0;j<2;j++)m(-.42+i*.27+r()*.03,.16,-.15+j*.29,.125+r()*.012);m(-.28,.37,0,.125);m(0,.37,-.01,.13);L.push(O(.48,.12,.28,.12,.115,.004,'#dce8c6',-.6),O(.48,.123,.285,.108,.103,.005,'#d8323a',-.6),O(.48,.105,.27,.12,.1,.06,'#2f6b34',-.6),B(.05,.23,.41,.4,.22,.012,'#efe6cf',-.2));return L},
 barber:()=>[C(0,.03,0,.26,.05,'#b9bfc2',.3,24),C(0,.22,0,.045,.36,'#cfd4d6'),B(0,.44,0,.52,.1,.5,'#8b1f22'),B(0,.8,-.27,.5,.62,.09,'#8b1f22',-.13),B(0,1.2,-.33,.24,.14,.08,'#8b1f22',-.13),...[-1,1].flatMap(s=>[B(s*.3,.62,.02,.07,.05,.42,'#2a2020'),C(s*.3,.52,.16,.018,.18,'#cfd4d6')]),B(0,.17,.38,.34,.02,.16,'#aeb4b6',.3),C(.72,.8,-.2,.012,1.6,'#a9afb1'),B(.72,1.45,-.18,.36,.5,.02,'#7a4a2a'),B(.72,1.45,-.168,.31,.45,.006,'#b9ccd2')],
 broom:()=>{const L=[C(0,.7,-.05,.013,1.25,'#c79a5a',.013,8,-.18),C(0,.16,.06,.03,.24,'#b08444',.13,12,-.18),B(.42,.05,.05,.26,.02,.24,'#3c7f66'),B(.42,.1,-.07,.26,.1,.02,'#3c7f66'),C(.42,.45,-.1,.011,.7,'#3c7f66')],r=rng(9);for(let i=0;i<46;i++){const a=r()*7,d=Math.sqrt(r())*.34;L.push([new T.CircleGeometry(.045+r()*.02,5),M(-.45+Math.cos(a)*d,.02+(.34-d)*.3*r(),.1+Math.sin(a)*d,-PI/2+(r()-.5),r(),r()*6,1,.6,1),['#b98a3a','#9a6a2a','#7d7a34','#b5522c'][r()*4|0]])}return L},
 boots:()=>{const L=[];for(const[x,z,a]of[[-.09,0,.1],[.09,.03,-.15]]){const m=M(x,0,z,0,a,0);for(const[g,q,k]of[C(0,.15,-.03,.052,.26,'#e8b92c',.048),O(0,.045,.045,.05,.045,.1,'#e8b92c'),B(0,.012,.03,.1,.024,.22,'#3a3a34'),C(0,.283,-.03,.045,.004,'#4a3c12')])L.push([g,m.clone().multiply(q),k])}const Q=M(.62,.33,-.05,1.2,.3,.2);for(let i=0;i<8;i++){const u=new T.SphereGeometry(.56,2,5,i*PI/4,PI/4,0,1.02);u.scale(1,.75,1);u.translate(0,-.12,0);L.push([u,Q,i%2?'#c0392b':'#e9d9c2'])}for(const[g,q,k]of[C(0,.02,0,.008,.62,'#33373a'),C(0,.33,0,.006,.08,'#33373a'),[new T.TorusGeometry(.04,.009,6,12,PI),M(.04,-.29,0,PI,0,0),'#6b4326']])L.push([g,Q.clone().multiply(q),k]);return L},
 duck:()=>{const L=[lathe([[0,.02],[.34,.02],[.42,.17],[.44,.18],[.44,.2],[.41,.19],[.33,.04],[0,.04]],'#d94f4a',null,28),C(0,.14,0,.395,.01,'#6fa9bd',.395,28)];for(const[x,z,a,s]of[[-.1,.05,.5,1],[.14,-.08,-1,.8],[.1,.17,2,.7]]){const m=M(x,.15,z,0,a,0,s);for(const[g,q,k]of[O(0,.03,0,.06,.045,.08,'#f4c62e'),O(0,.1,.045,.04,.04,.04,'#f4c62e'),O(0,.095,.09,.02,.008,.02,'#e2711f'),O(.02,.112,.075,.006,.006,.006,'#1a1a1a'),O(-.02,.112,.075,.006,.006,.006,'#1a1a1a'),O(0,.05,-.08,.02,.025,.03,'#f4c62e',-.6)])L.push([g,m.clone().multiply(q),k])}return L},
 umbrella:()=>{const L=[],m=M(0,.44,0,1.12,0,.12);for(let i=0;i<8;i++){const g=new T.SphereGeometry(.62,3,6,i*PI/4,PI/4,0,1.05);g.scale(1,.62,1);g.translate(0,-.2,0);L.push([g,m,i%2?'#d6453f':'#f1e6d6'])}for(const[g,q,k]of[C(0,-.12,0,.009,.82,'#b9bfc2'),C(0,-.53,.0,.018,.12,'#6b4327'),C(0,.22,0,.008,.08,'#b9bfc2')])L.push([g,m.clone().multiply(q),k]);return L},
 peel:()=>{const L=[],r=rng(12);for(const[x,z]of[[-.42,0],[.42,.06]]){L.push(C(x,.3,z,.38,.03,'#c9a564',.36,28),[new T.TorusGeometry(.385,.022,6,30),M(x,.325,z,PI/2),'#a9813f'],C(x,.14,z,.16,.28,'#8d6a45',.18,12));for(let i=0;i<44;i++){const a=r()*7,d=Math.sqrt(r())*.33;L.push([new T.SphereGeometry(.045+r()*.015,6,3,0,PI*1.3,0,1.1),M(x+Math.cos(a)*d,.322+r()*.012,z+Math.sin(a)*d,r()*.8,r()*7,r()*.8,1,.6,1),['#c8641c','#a94f18','#d97e2a','#8d4215'][r()*4|0]])}}return L},
 lion:()=>{const L=[...stool(0,0,'#9aa0a2')],r='#c8261f',y='#f0b92e',w='#f6f2e8';L.push(O(0,.78,0,.33,.29,.31,r),O(0,.63,.24,.27,.09,.17,w),O(0,.72,.3,.13,.09,.09,y),O(0,1.05,.05,.07,.13,.07,y),O(0,.56,.2,.24,.045,.15,'#7c1512'));for(const s of[-1,1])L.push(O(s*.14,.86,.25,.085,.085,.05,w),O(s*.14,.86,.29,.04,.045,.03,'#17191a'),O(s*.15,.97,.2,.11,.03,.05,y,0,0,s*.35),O(s*.33,.95,.02,.06,.13,.09,y,0,0,-s*.6),O(s*.24,.7,.24,.05,.05,.05,'#2f8a57'));for(let i=0;i<15;i++){const a=PI*(i/14);L.push(O(Math.cos(a)*.3,.62+Math.sin(a)*.46-.02,.12,.05,.05,.05,w))}for(let i=0;i<9;i++)L.push(O((i-4)*.055,.54,.33,.03,.075,.025,w));L.push(O(0,.62,-.3,.3,.2,.2,y),O(0,.5,-.42,.3,.12,.2,r));return L},
 dog:()=>{const c='#c99a5e',d='#b07f45',L=[O(0,.14,0,.14,.12,.3,c),O(.02,.12,-.2,.15,.12,.15,c)];for(const s of[-1,1])L.push(tube([[s*.07,.12,.2],[s*.085,.05,.27],[s*.09,.032,.44]],.03,c),O(s*.09,.032,.45,.036,.028,.045,c),O(s*.15,.05,-.2,.05,.045,.13,d));L.push(O(0,.24,.3,.095,.09,.1,c),O(0,.2,.4,.045,.04,.08,'#e2c79c'),O(0,.215,.475,.018,.014,.014,'#1d1a18'),tube([[0,.13,-.33],[.1,.1,-.42],[.2,.06,-.38]],.024,d));for(const s of[-1,1])L.push(O(s*.085,.27,.27,.02,.07,.045,d,0,0,s*.35),O(s*.038,.262,.385,.011,.008,.007,'#1d1a18'));return L},
 rackets:()=>{const L=[];for(const[x,a,k]of[[-.16,.35,'#2f6fb2'],[.18,-.5,'#d6453f']]){const m=M(x,.02,0,0,a,0);L.push([new T.TorusGeometry(.115,.008,6,28),m.clone().multiply(M(0,0,-.2,PI/2,0,0,1,1.25,1)),k]);const f=C(0,0,.09,.006,.32,'#cfd4d6',.006,8,PI/2),h=C(0,0,.3,.015,.16,'#26292b',.015,10,PI/2);for(const[g,q,c]of[f,h])L.push([g,m.clone().multiply(q),c]);for(let i=-4;i<5;i++)for(const v of[0,1]){const b=v?B(0,0,-.2+i*.029,.2*Math.sqrt(1-(i/5)**2),.002,.002,'#eef0ee'):B(i*.023,0,-.2,.002,.002,.26*Math.sqrt(1-(i/5)**2),'#eef0ee');L.push([b[0],m.clone().multiply(b[1]),b[2]])}}for(const[x,z]of[[.02,.12],[.42,-.1]])L.push(O(x,.03,z,.016,.016,.016,'#f4f1e6'),C(x+.045,.036,z,.014,.07,'#fbfbf7',.034,12,0,0,PI/2));return L},
 tea:()=>{const L=[B(0,.38,0,1.1,.05,.5,'#7a4a2a'),B(0,.19,0,1,.34,.42,'#8f5a34')],c='#b8742c';L.push(lathe([[0,.4],[.13,.4],[.2,.5],[.2,.62],[.11,.74],[.1,.8],[.14,.88],[.12,.98],[.04,1.03],[0,1.03]],c,null,26),O(0,1.05,0,.03,.035,.03,'#e0b04a'),C(0,.52,.23,.014,.1,'#e0b04a',.014,8,PI/2),C(0,.545,.27,.007,.06,'#e0b04a'));for(let i=0;i<6;i++)L.push(C(-.44+(i%3)*.11,.445,-.05+(i/3|0)*.14,.036,.08,'#f1efe8',.028,14),C(-.44+(i%3)*.11,.48,-.05+(i/3|0)*.14,.032,.006,'#3a1f10',.032,14));L.push(B(.4,.58,0,.22,.32,.02,'#a8261e'),B(.4,.62,.012,.06,.06,.004,'#f0d9a0'),B(.4,.53,.012,.06,.06,.004,'#f0d9a0'));return L},
 can:()=>{const L=[C(0,.14,0,.11,.24,'#3f8f6b',.12,20),tube([[.1,.08,0],[.24,.16,0],[.36,.33,0]],.017,'#3f8f6b'),C(.38,.355,0,.045,.03,'#357a5b',.025,14,0,0,-.85),tube([[-.1,.07,0],[-.23,.14,0],[-.2,.27,0],[-.06,.3,0]],.013,'#357a5b'),tube([[-.08,.25,0],[0,.36,0],[.08,.25,0]],.012,'#357a5b')],r=rng(4);L.push(B(.05,.09,.5,1.2,.18,.34,'#d9dcd8'),B(.05,.182,.5,1.12,.01,.27,'#4a3524'));for(let i=0;i<7;i++)for(let j=0;j<7;j++){const a=j/7*2*PI+r();L.push(O(-.45+i*.165+Math.cos(a)*.045,.24+r()*.03,.5+Math.sin(a)*.045,.05,.012,.028,['#4f8a34','#62a03e','#3f7a2e'][r()*3|0],0,-a,.6))}return L},
 mango:()=>{const L=[],r=rng(21);for(const[x,z,a]of[[-.3,0,.08],[.32,.04,-.1]]){for(const y of[.02,.13,.13])L.push(B(x,y,z,.5,.02,.36,'#b9935c',0,a));for(const s of[-1,1])L.push(B(x+Math.sin(a)*s*.18,.13,z+Math.cos(a)*s*.18,.5,.2,.016,'#b9935c',0,a),B(x+Math.cos(a)*s*.25,.13,z-Math.sin(a)*s*.25,.016,.2,.36,'#a9834e',0,a));for(let i=0;i<26;i++)L.push(O(x+(r()-.5)*.38,.22+r()*.045,z+(r()-.5)*.26,.05,.042,.068,['#e3a72c','#d98f2a','#b9a83a','#e8bd4a'][r()*4|0],0,r()*7))}L.push(B(.32,.42,-.17,.24,.16,.01,'#efe6cf',-.15),B(.32,.42,-.163,.15,.05,.004,'#a8261e',-.15));return L},
 nap:()=>cat('#c9853f','#a9642a',false),sit:()=>cat('#3b3a3c','#222225',true),
 egret:bird,
 mahjong:()=>{const L=[B(0,.72,0,.86,.05,.86,'#7a4a2a'),B(0,.748,0,.78,.012,.78,'#1f6b4a')];for(const x of[-.36,.36])for(const z of[-.36,.36])L.push(B(x,.35,z,.05,.7,.05,'#6b3f24'));const r=rng(8);for(let k=0;k<4;k++)for(let i=0;i<13;i++){const a=k*PI/2,u=(i-6)*.032,c=Math.cos(a),s=Math.sin(a);L.push(B(u*c+.3*s,.778,-u*s+.3*c,.029,.045,.022,i%4?'#f3efe2':'#e6e0cd',0,a),B(u*c+.311*s,.778,-u*s+.311*c,.029,.045,.01,'#2d8a5c',0,a))}for(let i=0;i<16;i++)L.push(B((r()-.5)*.3,.764,(r()-.5)*.3,.029,.02,.042,'#f3efe2',0,r()*6));[[0,.72,'#c33a2c'],[.72,0,'#2c62a8'],[0,-.72,'#c33a2c'],[-.72,0,'#2c62a8']].forEach(([x,z,k])=>L.push(...stool(x,z,k)));L.push(C(.33,.8,.33,.025,.1,'#c9d8c4',.022));return L},
 chess:()=>{const L=[C(0,.35,0,.13,.7,'#a9a69c',.2,16),C(0,.72,0,.46,.07,'#bdbab0',.46,28)];for(let i=0;i<9;i++)L.push(B((i-4)*.062,.757,0,.004,.003,.56,'#4c4a44'));for(let i=0;i<10;i++)L.push(B(0,.757,(i-4.5)*.062,.5,.003,.004,'#4c4a44'));const r=rng(4);for(let i=0;i<19;i++)L.push(C(((r()*9|0)-4)*.062,.768,((i%10)-4.5)*.062,.025,.018,i%2?'#d9b27a':'#e6c794',.025,12),C(((r()*9|0)-4)*.062,.767,((i%10)-4.5)*.062,.016,.0215,i%2?'#a62a22':'#25322c',.016,10));for(const[x,z]of[[0,.78],[0,-.78],[.78,.1]])L.push(C(x,.22,z,.17,.44,'#b3b0a6',.13,16));return L},
 quilt:()=>{const L=[];for(const s of[-1,1])L.push(C(s*1.05,.75,-.22,.016,1.55,'#b9c0c2',.016,8,.29),C(s*1.05,.75,.22,.016,1.55,'#b9c0c2',.016,8,-.29));L.push(C(0,1.5,0,.017,2.3,'#cfd5d6',.017,8,0,0,PI/2));const g=new T.PlaneGeometry(1.5,1.15,24,10),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05+Math.sin(p.getX(i)*7)*.018+(p.getY(i)<0?-.05*p.getY(i):0));g.computeVertexNormals();const b=g.clone().rotateY(PI);L.push([g,M(-.15,.95,.02),'#b8344a'],[b,M(-.15,.95,-.02),'#e9c9c4']);for(let i=0;i<12;i++)for(let j=0;j<7;j++)if((i+j)%2)L.push([new T.CircleGeometry(.035,8),M(-.8+i*.12,.5+j*.15,.115+Math.sin((-.65+i*.12)*7)*.018),j%3?'#f0d9a4':'#f3efe4']);L.push(B(.86,1.28,.03,.3,.42,.012,'#5f8fb8'),B(.86,1.28,-.03,.3,.42,.012,'#5f8fb8'));return L},
 kumquat:()=>[...kum(-.38,0,1,3),...kum(.38,.05,1.08,9),B(-.38,.62,.3,.05,.09,.008,'#d4231c'),B(.42,.75,.27,.05,.09,.008,'#d4231c')],
 radio:()=>[...chair(0,0,0),B(.52,.24,0,.36,.03,.36,'#8d5e36'),...[[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]].map(([x,z])=>B(.52+x,.12,z,.03,.24,.03,'#74492a')),B(.52,.335,-.05,.24,.15,.07,'#8e2a22'),C(.46,.335,-.012,.045,.01,'#22262a',.045,16,PI/2),B(.58,.36,-.012,.08,.04,.006,'#e9e2c8'),C(.63,.52,-.06,.003,.3,'#c9ced0',.003,6,0,0,-.4),C(.44,.31,.1,.035,.1,'#dfe7e2',.03),C(.6,.32,.1,.042,.14,'#3f7f6d',.042),C(.6,.4,.1,.03,.03,'#d8d8d0',.034)],
 parcels:()=>{const L=[],r=rng(6);[[0,0,.5,.34,.4,.05],[.52,.05,.38,.28,.34,-.2],[-.45,.08,.32,.44,.3,.15],[.05,0,.36,.24,.3,-.1,.34],[.5,.03,.26,.18,.24,.3,.28],[-.1,.36,.3,.16,.24,.4]].forEach(([x,z,w,h,d,a,y=0])=>{L.push(B(x,y+h/2,z,w,h,d,['#b98d5b','#c49a68','#a97f50'][r()*3|0],0,a),B(x,y+h/2,z,w*.16,h+.004,d+.004,'#d9c8a4',0,a),B(x+Math.sin(a)*(d/2+.003)+w*.2*Math.cos(a),y+h*.58,z+Math.cos(a)*(d/2+.003)-w*.2*Math.sin(a),w*.36,h*.34,.004,'#f2f2ee',0,a))});return L},
 cage:()=>{const L=[C(0,.03,0,.22,.05,'#7d8488',.26,20),C(0,.95,0,.018,1.9,'#8b9296',.02,10),tube([[0,1.86,0],[0,1.98,.05],[0,2,.2],[0,1.92,.3]],.014,'#8b9296')],y=1.42,z=.3;L.push(C(0,y,z,.17,.03,'#6d4524',.17,22),tube([[0,1.92,z],[0,1.86,z]],.006,'#c9a24a'));for(let i=0;i<22;i++){const a=i/22*2*PI,c=Math.cos(a),s=Math.sin(a);L.push(tube([[c*.16,y,z+s*.16],[c*.165,y+.2,z+s*.165],[c*.13,y+.34,z+s*.13],[c*.02,y+.43,z+s*.02]],.0032,'#a87b45',8))}L.push([new T.TorusGeometry(.165,.005,6,28),M(0,y+.2,z,PI/2),'#8a5f30'],C(0,y+.12,z,.005,.3,'#8a5f30',.005,6,0,0,PI/2),O(0,y+.18,z,.034,.042,.055,'#7d6a2f',.4),O(0,y+.225,z+.035,.026,.024,.026,'#8b7636'),[new T.ConeGeometry(.007,.022,6),M(0,y+.222,z+.068,1.6),'#d8b45a'],O(0,y+.15,z-.07,.012,.006,.045,'#5d4f24',.3));return L},
 fish:()=>[B(0,.3,0,.36,.025,.3,'#2f6a57'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>C(a*.15,.15,b*.12,.011,.31,'#9aa2a4',.011,7,b*.2,0,-a*.2)),lathe([[0,0],[.12,0],[.15,.27],[.156,.28],[.14,.27],[.11,.02],[0,.02]],'#d7dcd8',M(.42,0,.05)),C(.42,.2,.05,.135,.01,'#54707a',.135,18),tube([[.32,.02,.4],[.3,.5,.9],[.28,1,1.5],[.26,1.35,2.3]],.009,'#23282b'),C(.32,.03,.4,.02,.3,'#1b1d1f',.02,8,.9),O(-.3,.05,.1,.12,.05,.09,'#c7a467'),C(-.3,.1,.1,.09,.07,'#d2b277',.11)],
 ball:()=>{const L=[O(0,.11,0,.11,.11,.11,'#f1f1ec')];const g=new T.IcosahedronGeometry(1,0).attributes.position,s=new Set();for(let i=0;i<g.count;i++){const v=new T.Vector3().fromBufferAttribute(g,i).normalize(),k=v.toArray().map(q=>q.toFixed(1)).join();if(s.has(k))continue;s.add(k);L.push([new T.CircleGeometry(.036,5),new T.Matrix4().compose(v.clone().multiplyScalar(.1085).add(new T.Vector3(0,.11,0)),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v),new T.Vector3(1,1,1)),'#1d1f22'])}return L}};
// a second set of small scenes
Object.assign(KINDS,{
 claypot:()=>{const L=[lathe([[0,0],[.17,0],[.2,.05],[.17,.2],[.21,.3],[.18,.3],[.14,.2],[0,.2]],'#8c5a3c',null,20),C(0,.215,0,.13,.03,'#d8501f',.13,16),lathe([[0,.3],[.14,.3],[.23,.38],[.235,.45],[0,.45]],'#3a2a22',null,24),lathe([[.24,.45],[.2,.5],[.06,.55],[0,.55]],'#5b4030',null,24),O(0,.575,0,.03,.025,.03,'#2c1f19'),tube([[.22,.42,0],[.33,.43,0],[.42,.45,0]],.022,'#3a2a22')];for(let i=0;i<3;i++)L.push(C(.62+(i%2)*.02,.03+i*.055,.05,.1,.05,'#f2efe6',.05,18));for(const s of[-1,1])L.push(C(.62+s*.012,.19,.05,.005,.3,'#a9713f',.004,6,PI/2,.2));L.push(B(-.45,.12,.05,.34,.24,.26,'#c0a070'));for(let i=0;i<6;i++)L.push(C(-.54+(i%3)*.09,.26,-.02+(i/3|0)*.13,.028,.16,'#1d1b1a',.028,9,PI/2,i*.4));return L},
 cane:()=>{const L=[],r=rng(5);for(const s of[-1,1])L.push(C(s*.5,.45,-.12,.02,.95,'#8a8f90',.02,8,.16),C(s*.5,.45,.12,.02,.95,'#8a8f90',.02,8,-.16));L.push(C(0,.9,0,.02,1.1,'#8a8f90',.02,8,0,0,PI/2));for(let i=0;i<13;i++){const x=-.42+i*.07,t=-.17-r()*.05,h=1.75+r()*.35;L.push(C(x,h/2,.2+r()*.05,.021,h,i%4?'#4a2434':'#6b3a44',.024,9,t));for(let j=1;j<7;j++){const y=j*h/7;L.push(C(x,y,.2+(y-h/2)*Math.tan(t),.025,.012,'#b59a86',.025,9,t))}}L.push(C(.72,.14,.25,.15,.28,'#3f7f6d',.12,18));for(let i=0;i<7;i++)L.push(C(.72+(r()-.5)*.16,.3,.25+(r()-.5)*.16,.022,.24,'#e6dca6',.022,8,(r()-.5)*.5,0,(r()-.5)*.5));return L},
 lantern:()=>{const L=[B(0,.02,0,1.05,.03,.6,'#b98d5b')];for(const[x,z,a]of[[-.27,0,.3],[.27,.05,-.2]]){const m=M(x,.24,z,0,0,a);L.push([new T.SphereGeometry(.23,20,12),m.clone().multiply(M(0,0,0,0,0,0,1,.82,1)),'#c81e1c']);for(let i=0;i<10;i++)L.push([new T.TorusGeometry(.232,.005,4,16,PI),m.clone().multiply(M(0,0,0,0,i*PI/5,PI/2,.82,1,1)),'#e8b440']);for(const[g,q,c]of[C(0,.19,0,.09,.04,'#e8b440'),C(0,-.19,0,.09,.04,'#e8b440')])L.push([g,m.clone().multiply(q),c])}for(const s of[-1,1])for(let i=0;i<9;i++)L.push(C(s*.27+(i-4)*.012,.04,.36,.004,.22,'#e0a52c',.004,5,PI/2,(i-4)*.06));return L},
 bike:()=>{const L=[],w=(x)=>{L.push([new T.TorusGeometry(.23,.025,8,30),M(x,.66,0),'#1d1f21'],[new T.TorusGeometry(.2,.008,6,30),M(x,.66,0),'#d4d9db'],C(x,.66,0,.025,.08,'#c5cacc',.025,10,PI/2));for(let i=0;i<9;i++)L.push(C(x,.66,0,.0025,.4,'#d4d9db',.0025,4,0,0,i*PI/9))};w(-.38);w(.38);const k='#d8437a';L.push(tube([[-.38,.66,0],[-.12,.62,0],[-.2,.26,0],[-.38,.66,0]],.016,k),tube([[-.12,.62,0],[.24,.24,0],[-.2,.26,0]],.018,k),tube([[.38,.66,0],[.3,.42,0],[.22,.08,0]],.016,k),tube([[.16,.05,-.22],[.23,.08,0],[.16,.05,.22]],.013,'#c5cacc'),O(-.24,.07,0,.13,.05,.07,'#24272a'),C(-.12,.62,0,.075,.012,'#8e9598',.075,18,PI/2),B(.75,.07,.2,.36,.14,.2,'#b8282a'),C(.75,.19,.2,.012,.3,'#2a2c2e',.012,8,0,0,PI/2),lathe([[0,0],[.16,0],[.21,.13],[.2,.13],[.15,.02],[0,.02]],'#3f78b0',M(-.75,0,.22)),C(-.75,.09,.22,.18,.008,'#7d99a3',.18,18));return L},
 fan:()=>{const L=[C(0,.025,0,.2,.05,'#e7e9e6',.22,24),C(0,.42,0,.016,.8,'#c9cecf'),O(0,.9,-.06,.07,.07,.12,'#e7e9e6'),B(.05,.12,.12,.12,.05,.05,'#3f8fb0')];for(const z of[.02,.13])for(let i=0;i<4;i++)L.push([new T.TorusGeometry(.07+i*.06,.004,4,30),M(0,.9,z),'#cfd5d6']);for(let i=0;i<24;i++){const a=i*PI/12;L.push(tube([[Math.cos(a)*.03,.9+Math.sin(a)*.03,.14],[Math.cos(a)*.2,.9+Math.sin(a)*.2,.135],[Math.cos(a)*.25,.9+Math.sin(a)*.25,.075],[Math.cos(a)*.2,.9+Math.sin(a)*.2,.015]],.003,'#cfd5d6',7))}for(let i=0;i<3;i++){const a=i*2*PI/3;L.push(O(Math.cos(a)*.11,.9+Math.sin(a)*.11,.075,.1,.055,.008,'#6fb3c9',0,.25,a))}L.push(C(0,.9,.08,.035,.05,'#3f8fb0',.035,14,PI/2),tube([[0,.03,-.2],[.2,.012,-.4],[.5,.012,-.3],[.7,.012,-.5]],.006,'#e7e9e6'),...stool(.6,.2,'#d8432b'));return L},
 slippers:()=>{const L=[B(0,.012,0,1.5,.02,.5,'#7a5a48')];[['#3f78b0',1],['#d8437a',.9],['#2a2c2e',1.08],['#e8b92c',.66]].forEach(([k,s],i)=>{for(const e of[-1,1]){const x=-.54+i*.36+e*.065,a=e*(.05+i*.05);L.push(O(x,.034,0,.045*s,.014,.125*s,k,0,a),O(x,.043,-.01,.036*s,.01,.108*s,'#e9e4d8',0,a),[new T.TorusGeometry(.044*s,.014,6,14,PI),M(x,.035,.045*s,0,a,0,1,.9,2.4),k])}});return L},
 thermos:()=>{const L=[...stool(0,0,'#8a6a42'),...stool(.5,.1,'#8a6a42')];L.push(C(0,.63,0,.075,.36,'#c4262c',.08,22),C(0,.84,0,.045,.07,'#d6dadb',.07,18),C(0,.9,0,.036,.06,'#b88a58',.03,14),tube([[.07,.8,0],[.15,.76,0],[.15,.58,0],[.08,.54,0]],.01,'#d6dadb'));for(let i=0;i<5;i++){const a=i*1.26;L.push(O(Math.sin(a)*.04,.64+Math.cos(a)*.04,.078,.025,.025,.006,'#f2c7cf'))}L.push(O(0,.64,.083,.014,.014,.005,'#e8b92c'));for(const[x,z]of[[.44,.08],[.57,.13]])L.push(lathe([[0,.445],[.042,.445],[.045,.53],[.04,.53],[.036,.46],[0,.46]],'#f4f2ea',M(x,0,z)),C(x,.531,z,.046,.006,'#2f5fa8',.046,16),C(x,.515,z,.038,.004,'#7a4a22',.038,14),[new T.TorusGeometry(.024,.006,5,12),M(x+.052,.49,z),'#f4f2ea']);return L},
 turtle:()=>{const L=[lathe([[0,.02],[.3,.02],[.38,.16],[.4,.17],[.4,.185],[.365,.175],[.29,.04],[0,.04]],'#e9ece9',null,28),C(0,.1,0,.335,.008,'#7f9a86',.335,28),O(.1,.1,-.08,.13,.06,.1,'#8d8a80'),O(-.16,.08,.12,.07,.05,.06,'#a19d92')],m=M(.09,.165,-.07,0,-.6,0);for(const[g,q,k]of[O(0,.02,0,.075,.045,.09,'#4a5a2c'),O(0,.008,0,.08,.02,.095,'#8f8a4a'),O(0,.03,.115,.024,.02,.032,'#6a7a3c'),O(-.02,.032,.12,.008,.006,.016,'#c8342a'),O(.02,.032,.12,.008,.006,.016,'#c8342a'),O(0,.035,.142,.005,.005,.004,'#15160f'),...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>O(a*.075,.004,b*.055,.03,.01,.018,'#6a7a3c',0,a*b*-.6))])L.push([g,m.clone().multiply(q||M()),k]);for(let i=0;i<6;i++)L.push(O(.55+i*.02,.006,.1+i*.03,.02,.004,.014,'#4f8a3a',0,i));return L},
 pomelo:()=>{const L=[],r=rng(8);let y=.14;for(const n of[4,3,2,1]){for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i-(n-1)/2)*.27,z=(j-(n-1)/2)*.27,k=['#c9c24a','#d6c552','#b9bd48'][r()*3|0];L.push(O(x,y,z,.135,.135,.135,k),O(x,y+.1,z,.07,.075,.07,k),C(x,y+.18,z,.008,.03,'#5a4a2c',.01,6))}y+=.2}L.push(B(.78,.16,.2,.04,.32,.3,'#8a6a42'),B(.8,.34,.2,.02,.22,.34,'#f0dc9c',0,0,-.15));return L},
 kite:()=>{const L=[],m=M(0,.42,0,-.35,.2,0),k=['#d8432b','#f0b92e','#2f6fb2'];const w=(a,b,c,q)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));g.setIndex([0,1,2]);L.push([g,m,q])};for(const s of[-1,1]){w([0,.38,0],[s*.52,.3,0],[0,.02,.01],k[0]);w([s*.52,.3,0],[s*.38,-.02,0],[0,.02,.01],k[1]);w([0,.02,.01],[s*.38,-.02,0],[s*.2,-.38,0],k[2]);L.push([new T.CircleGeometry(.05,14),m.clone().multiply(M(s*.28,.2,.012)),'#f4f0e4'])}for(const[g,q,c]of[C(0,0,.015,.006,.78,'#c9a564',.006,6),C(0,.3,.015,.006,1.02,'#c9a564',.006,6,0,0,PI/2)])L.push([g,m.clone().multiply(q),c]);for(const s of[-1,1])L.push(tube([[s*.05,.1,.12],[s*.2,.03,.4],[s*.05,.02,.62],[s*.22,.02,.9]],.01,k[1]));L.push([new T.TorusGeometry(.1,.018,8,22),M(.62,.03,.2,PI/2),'#8a5a36'],C(.62,.03,.2,.075,.03,'#f3f0e6',.075,18));return L},
 sausage:()=>{const L=[];for(const s of[-1,1])L.push(C(s*.7,.72,-.2,.018,1.5,'#a9874e',.018,8,.27),C(s*.7,.72,.2,.018,1.5,'#a9874e',.018,8,-.27));L.push(C(0,1.42,0,.017,1.7,'#b8965a',.017,8,0,0,PI/2));for(let i=0;i<9;i++){const x=-.56+i*.14;if(i%4===3){L.push(B(x,1.13,0,.09,.5,.03,'#7a3a24'),B(x+.028,1.13,.002,.03,.5,.032,'#d9b48a'))}else for(const z of[-.03,.03]){L.push(tube([[x,1.4,0],[x+.006,1.3,z],[x,1.0,z*1.3]],.019,i%2?'#8f2a20':'#a5382a'),O(x,1.41,z,.02,.012,.012,'#e9dcc0'));L.push(tube([[x,.99,z*1.3],[x+.004,.9,z*1.35],[x,.78,z*1.3]],.018,i%2?'#8f2a20':'#a5382a'))}}return L},
 ladder:()=>{const L=[];for(const s of[-1,1])L.push(C(s*.22,.75,.24,.018,1.56,'#c3c8ca',.018,6,-.3),C(s*.2,.75,-.24,.016,1.56,'#aab0b2',.016,6,.3));for(let i=1;i<5;i++)L.push(B(0,i*.3,.47-i*.093,.42,.025,.08,'#c3c8ca'));L.push(B(0,1.5,0,.44,.03,.16,'#d8432b'));for(const[x,z,k]of[[.55,.2,'#f1e9d6'],[.75,-.02,'#d9b98a']])L.push(C(x,.13,z,.12,.26,'#d5d9da',.12,20),C(x,.262,z,.108,.008,k,.108,20),[new T.TorusGeometry(.12,.005,5,20,PI),M(x,.25,z,.5),'#8e9598']);L.push(C(.98,.05,.3,.035,.26,'#f1e9d6',.035,12,0,.4,PI/2),tube([[.86,.05,.3],[.8,.05,.45],[.95,.05,.62]],.008,'#8e9598'),B(-.6,.004,.25,.8,.006,.6,'#d8dad4',0,.2));return L},
 erhu:()=>[...chair(0,0,0),...((m)=>[C(0,0,0,.055,.13,'#4a2418',.055,6,PI/2),C(0,0,.068,.05,.006,'#8f8468',.05,6,PI/2),C(0,.36,0,.011,.74,'#3a1c14'),tube([[0,.72,0],[0,.79,.015],[0,.8,.06]],.011,'#3a1c14'),C(0,.62,-.05,.009,.13,'#3a1c14',.013,8,PI/2),C(0,.55,-.05,.009,.13,'#3a1c14',.013,8,PI/2),C(-.006,.33,.035,.0015,.6,'#dfe3e4',.0015,4),C(.006,.33,.035,.0015,.6,'#dfe3e4',.0015,4),tube([[.06,-.02,.05],[.12,.3,.06],[.06,.6,.05]],.005,'#c9a564')].map(([g,q,k])=>[g,m.clone().multiply(q||M()),k]))(M(.04,.45,.04,-.18,.3,.22)),...stool(.62,.15,'#8a6a42'),B(.62,.45,.15,.24,.012,.3,'#f2eee0',0,.2)],
 bowl:()=>{const L=[...stool(0,0,'#8a6a42'),lathe([[0,.45],[.1,.45],[.17,.53],[.17,.61],[.13,.68],[.145,.69]],'#b9d3d6',null,26),C(0,.625,0,.16,.006,'#a9cdd0',.16,24)];for(const[x,y,z,a]of[[-.06,.64,.03,.4],[.06,.645,-.04,2.4],[.02,.64,.08,-1]]){const m=M(x,y,z,0,a,0);for(const[g,q,k]of[O(0,0,0,.016,.016,.034,'#ea5a1c'),O(0,0,-.045,.004,.018,.022,'#f2803a')])L.push([g,m.clone().multiply(q),k])}L.push(...stool(.5,.1,'#d8432b'),C(.5,.5,.1,.04,.1,'#e8c24a',.04,14));return L},
 cardboard:()=>{const L=[],r=rng(14);L.push(B(0,.16,0,.9,.035,.55,'#3f6f9a'));for(const a of[-1,1])for(const b of[-1,1])L.push(C(a*.34,.07,b*.2,.065,.035,'#1d1f21',.065,14,PI/2));for(const s of[-1,1])L.push(tube([[-.43,.17,s*.22],[-.5,.6,s*.22],[-.56,.98,s*.2]],.014,'#b9bfc1'));L.push(C(-.56,.98,0,.014,.42,'#b9bfc1',.014,8,PI/2));let y=.19;for(let i=0;i<17;i++){const h=.03+r()*.02;L.push(B((r()-.5)*.08,y+h/2,(r()-.5)*.06,.7+r()*.16,h,.46+r()*.12,['#b98d5b','#c49a68','#a97f50','#cfa979'][r()*4|0],0,(r()-.5)*.16));y+=h}for(const x of[-.2,.2])L.push(B(x,.19+(y-.19)/2,0,.012,y-.18,.62,'#e4e0d2'));for(let i=0;i<5;i++)L.push(C(.62+(i%2)*.1,.12,-.15+i*.08,.032,.22,'#a9cfd6',.036,10));return L}
});
// kind, English title and line, Chinese title and line
const SCENES=[
['nap','Off duty','Employed to catch mice. Currently in a meeting.','下班了','本职是抓老鼠，目前正在开会。'],['nap','Warm spot','Moves forty centimetres every hour, exactly as fast as the sun.','暖位','每小时挪四十厘米，和太阳同速。'],['nap','Three names','Every house on this street feeds this cat, and each calls it something else.','三个名字','整条街都在喂它，每家叫法都不一样。'],['nap','Do not disturb','She heard you the first time.','请勿打扰','你喊第一声时它就听见了。'],
['sit','Neighbourhood watch','Has seen you go past twice. Has written nothing down, yet.','巡逻员','看见你经过两次了，暂时没记下来。'],['sit','The landlord','The people indoors only pay the bills.','房东','屋里那几位只负责交钱。'],['sit','Waiting for the fish van','It comes at five. The cat has never been late.','等鱼车','五点来，猫从不迟到。'],['sit','Staring contest','You blinked.','对视','你先眨眼了。'],
['egret','Standing order','No phone, no hurry, perfect patience.','站岗','不看手机，十足耐心。'],['egret','The better fisherman','The man with the rod down the shore would like a word.','真正的钓手','岸边拿竿的那位有话要说。'],['egret','White on green','It lets you get this close, and no closer.','一点白','只许你走到这里。'],['egret','Shallow end','Knows exactly how deep the lake is. It is up to the knee.','浅水区','湖有多深它最清楚：到膝盖。'],
['mahjong','Last round','They said last round at three o’clock.','最后一圈','三点钟就说是最后一圈了。'],['mahjong','Gone for tea','The tiles are face down. Nobody trusts anybody.','喝茶去了','牌都扣着，谁也不信谁。'],['mahjong','One short','Four stools, three players, and a street full of excuses.','三缺一','四张凳，三个人，一街借口。'],
['chess','Horse to seven','The game has been paused since lunch. Do not touch the red cannon.','马八进七','午饭停到现在，红炮别动。'],['chess','Advice, free of charge','Two people play. Six people know better.','免费指点','两个人下，六个人教。'],['chess','Draw','Both sides claim they let the other one off.','和棋','双方都说是自己让的。'],
['quilt','Sun day','After a week of rain, the whole street airs its bedding.','晒被日','下了一周雨，整条街都在晒被子。'],['quilt','Grandmother’s pattern','Older than the building behind it.','外婆的花色','比后面那栋楼还老。'],['quilt','Weather forecast','If this goes back inside in a hurry, so should you.','天气预报','它要是急着收，你也该走了。'],
['kumquat','Gold by the door','Kumquat trees for luck. The fruit is counted.','门前有金','年桔招财，果子都数过。'],['kumquat','Still going','Bought for New Year. Kept alive out of stubbornness.','还活着','过年买的，全靠倔强养到现在。'],['kumquat','A pair','One came from the flower market. The other came along.','一对','一盆是花市买的，另一盆是跟来的。'],['kumquat','Not for eating','Somebody tried one. The street heard about it.','不好吃','有人尝过，全街都知道了。'],
['radio','Opera hour','The tea is cold, the radio is warm.','粤曲时间','茶凉了，收音机还热着。'],['radio','Reserved','No name on the chair. None needed.','留座','椅子上没写名字，也不用写。'],['radio','The newsroom','All news on this street passes this chair first.','新闻中心','街上的消息都先经过这张椅子。'],['radio','Back in five minutes','It has been five minutes since Tuesday.','五分钟就回','从星期二到现在，还没满五分钟。'],
['parcels','Third floor, no lift','The courier has done the maths.','三楼，没电梯','快递员算过账了。'],['parcels','Just one thing','That is what was said before the sale.','只买一件','大促之前是这么说的。'],['parcels','Leave with the neighbour','The neighbour has left them with the street.','放邻居家','邻居把它们放街上了。'],
['cage','Morning walk','The bird is out for some air. The owner is out for some gossip.','遛鸟','鸟出来透气，主人出来聊天。'],['cage','Soloist','Sings for buses. Ignores taxis.','独唱','见公交就唱，不理出租车。'],['cage','Good acoustics','Hung here because the wall answers.','音响不错','挂在这里，因为墙会回声。'],
['fish','No bites','Four hours, one hat, zero fish.','没口','四小时，一顶帽，零条鱼。'],['fish','The big one','It got away. It gets bigger each time he tells it.','那条大的','跑了，每讲一遍就大一圈。'],['fish','Quiet business','He says he comes for the fish.','清静生意','他说是来钓鱼的。'],
['steam','Breakfast, all day','Lift the lid and the whole street turns round.','全日早餐','一掀盖，整条街都回头。','shop'],['steam','Sold out at nine','What you can smell is the last basket.','九点卖完','你闻到的是最后一笼。','shop'],['steam','Quality control','The cook eats every tenth one.','质检','每蒸十个，师傅吃一个。','shop'],
['bag','Forgotten twice','Homework inside. That may be the reason.','又忘了','作业在里面，可能就是原因。','school'],['bag','Saving a place','The queue for the swings is taken seriously.','占位','排队荡秋千是很严肃的事。','school'],['bag','Heavier than it looks','So is the timetable.','比看起来重','课表也是。','school'],
['kick','Parked, legally','Better than most cars on this street.','规范停车','比这条街上大多数车停得好。'],['kick','Fastest in the building','By her own timing.','全楼最快','她自己计的时。'],['kick','Gone in for supper','It was called three times.','回家吃饭','喊了三遍才回去。'],
['melon','Knock first','A good one answers.','先敲一敲','好瓜会回应。','shop'],['melon','Sweet or your money back','Nobody has ever asked for the money.','不甜不要钱','从来没人来退过。','shop'],['melon','Half each','Two spoons. No plates.','一人一半','两把勺子，不用盘子。','shop'],
['barber','Open-air salon','One style. It suits everyone.','露天理发','只有一种发型，人人合适。'],['barber','Just the sides','The conversation takes longer than the haircut.','修修两边','聊天比剪头发久。'],['barber','Next, please','The chair has heard everything.','下一位','这张椅子什么都听过。'],
['broom','A losing battle','The tree has more leaves than she has mornings.','扫不完','树上的叶子比早晨还多。'],['broom','Nearly done','A breeze is on its way.','快扫完了','风已经在路上了。'],['broom','Tidy pile','For four more minutes.','整整齐齐','还能维持四分钟。'],
['boots','Ready for it','The forecast said sun. She has lived here longer than the forecast.','早有准备','预报说晴天，她在这里住得比预报久。'],['boots','Drying off','The puddle won.','晾干','水坑赢了。'],['boots','Plum rain kit','Everything here is waiting for June.','梅雨装备','都在等六月。'],
['duck','Small harbour','Three in port. No departures today.','小港口','三艘在港，今日停航。'],['duck','Swimming lesson','One of them is showing off.','游泳课','有一只在炫耀。'],['duck','Bath time, abandoned','Wet footprints lead indoors.','洗到一半','湿脚印一路通向屋里。'],
['ball','Over the wall','Someone is deciding who has to ask for it back.','飞过墙了','有人正在商量谁去要回来。'],['ball','Extra time','The match stopped for dinner. The score is disputed.','加时','比赛因晚饭中断，比分有争议。'],['ball','Free kick','Go on. Nobody is looking.','任意球','踢吧，没人看见。'],['umbrella','Dry by noon','Left open on the pavement, like everyone else’s hopes for the weekend.','中午就干','撑开晾在路边，像大家对周末的指望。'],['umbrella','Borrowed in 2019','The owner still asks. The borrower still means to.','2019年借的','主人还在问，借的人一直打算还。'],['umbrella','Two for one','Shared by two people yesterday. Only one of them got wet.','两人一伞','昨天两个人撑，只湿了一个。'],['umbrella','Shade for hire','A grasshopper has moved in.','租个阴凉','住进来一只蚂蚱。'],
['peel','Patience, sliced','Tangerine peel for the soup. Better in ten years.','慢慢来','晒陈皮煲汤用，再放十年更好。'],['peel','Do not sit here','The tangerine peel needs the whole wall.','此处勿坐','整面矮墙都要留给陈皮晒太阳。'],['peel','Turned at three','Someone comes out every hour to turn them, and to see who is passing.','三点翻面','每小时出来翻一次，顺便看看谁路过。'],['peel','Smells like December','Stop for a moment and close your eyes.','十二月的味道','停下脚步，闭上眼睛闻一闻。'],
['lion','Resting between festivals','It has blinked at every shop opening for years.','两节之间','多年来每家新店开张它都眨过眼。'],['lion','Feed it lettuce','That is the rule, and nobody argues with a lion.','请喂生菜','规矩如此，没人跟狮子争。'],['lion','Front half','The back half has gone for noodles.','前半只','后半只去吃面了。'],['lion','Practice at seven','The drummer lives upstairs. Everybody knows.','七点练习','鼓手住楼上，全楼都知道。'],
['dog','Speed bump','Lies here because it is cool. Moves for nobody.','减速带','躺这儿凉快，谁来都不挪。'],['dog','On patrol','The patrol has been horizontal since breakfast.','巡逻中','早饭后一直是躺着巡逻。'],['dog','Knows your footsteps','One ear went up. That was the greeting.','听得出你的脚步声','抬了一只耳朵，算是打招呼。'],['dog','Waiting','She gets off the bus at six. He has checked twice.','等人','她六点下公交，他已经看过两回了。'],
['rackets','Best of three','Best of five. Best of seven, then.','三局两胜','那就五局三胜，要不七局四胜。'],['rackets','Wind stopped play','It was losing that stopped play.','因风暂停','其实是因为快输了。'],['rackets','No net required','The net is an argument about where the net is.','不用网','网就是争论网在哪儿。'],['rackets','Third shuttle today','The other two live on the balcony of number eight.','今天第三个','另外两个在八号阳台上。'],
['tea','Twenty-four flavours','Herbal tea. All of them taste of being good for you.','廿四味','凉茶，每一味都写着对你好。','shop'],['tea','Bitter first','The sweet comes afterwards, according to the seller.','先苦','后面会甜，老板说的。','shop'],['tea','For what you ate last night','No questions are asked. The cup is just larger.','昨晚吃了什么','老板不问，只是换了大杯。','shop'],['tea','Drink it in one go','That is medical advice from everybody’s grandmother.','一口闷','所有外婆给的医嘱。','shop'],
['can','Half past six, twice a day','You could set a clock by these vegetables.','早晚六点半','这几棵菜可以用来对表。'],['can','Farm, one metre long','Enough choy sum for one dinner and many conversations.','一米农场','够吃一顿菜心，够聊很多天。'],['can','Ask before picking','Then you will be given twice as much.','先问再摘','问了会给你双份。'],['can','Rain expected','Watered anyway, to be on the safe side.','预报有雨','还是浇了，保险一点。'],
['mango','Fell off a tree','The tree is just there, so this may even be true.','树上掉的','树就在那边，说不定是真的。','shop'],['mango','Eat today','By tomorrow it is a decision.','今天就吃','到明天就是另一回事了。','shop'],['mango','Try one','You have now agreed to buy two kilos.','试一个','这就等于买了四斤。','shop'],['mango','Ripe by the smell','The nose knows from three houses away.','闻香知熟','隔三家都闻得到。','shop']];
SCENES.push(['claypot','Crust at the bottom','The burnt rice is the part people argue over.','锅底那层','大家争的就是那层饭焦。','shop'],
['claypot','Eighteen minutes','Lift the lid early and the cook will know.','十八分钟','提前掀盖，师傅会知道的。','shop'],
['claypot','One stove, one queue','Six people are pretending not to be in a hurry.','一炉一队','六个人都装作不着急。','shop'],
['claypot','Extra sausage','Said quietly, so the next table does not hear.','多加腊肠','小声说，别让隔壁桌听见。','shop'],
['cane','Taller than the seller','The black ones are for chewing, not for juice.','比老板还高','黑皮的是拿来啃的，不是榨汁的。','shop'],
['cane','Peeled while you wait','Three strokes per side. No measuring.','现削','一面三刀，从来不量。','shop'],
['cane','Sweet at the root','Old advice, and still the first piece to go.','根头最甜','老话说的，也总是先卖完。','shop'],
['cane','Good for the throat','So she says to everyone, coughing or not.','润喉','咳不咳嗽，她都这么说。','shop'],
['lantern','Up by the weekend','They were also going up last weekend.','周末挂','上周末也是这么说的。'],
['lantern','A pair, always','One lantern would look like a mistake.','成双','只挂一个，像挂错了。'],
['lantern','Tassels tangled','Eleven months in a box will do that.','穗子打结','在箱子里待了十一个月。'],
['lantern','Left a little','No, right. No, it was fine before.','往左一点','不对，往右。算了，刚才就挺好。'],
['bike','Upside down hospital','The patient is expected home by supper.','倒立诊所','病人晚饭前可以出院。'],
['bike','Follow the bubbles','The hole always hides on the last turn.','看气泡','洞总是在最后一圈才出现。'],
['bike','Third puncture','She knows exactly which corner does it.','第三次爆胎','她知道是哪个转角干的。'],
['bike','Raise the saddle','She has grown again. Nobody was told.','座位调高','又长高了，没人通知。'],
['fan','Third speed','The first two are for show.','三档','前两档是摆设。'],
['fan','Outdoor cooling','Pointing at the street, for everybody.','户外空调','对着街吹，人人有份。'],
['fan','Older than the flat','It has outlived two air conditioners.','比房子老','已经送走了两台空调。'],
['fan','Still turning its head','It looks left, looks right, and disapproves.','还会摇头','看看左，看看右，都不同意。'],
['slippers','Four at home','You can count a family by its slippers.','四口在家','数拖鞋就知道几口人。'],
['slippers','Shoes off, please','The floor was mopped ten minutes ago.','请脱鞋','十分钟前刚拖过地。'],
['slippers','Smallest pair','Bought a size up. Still a race.','最小那双','买大了一码，照样跑得飞快。'],
['slippers','Two lefts','Someone went to the shop in a hurry.','两只左脚','有人出门买东西太急了。'],
['thermos','Hot water, always','For guests, for colds, for no reason.','多喝热水','待客、感冒、没事，都行。'],
['thermos','Wedding present','The peonies have hardly faded.','结婚时的','牡丹还没怎么褪色。'],
['thermos','Two cups','One of them is for whoever walks past.','两只杯','有一只是给路过的人的。'],
['thermos','Cork, not plastic','It pops if you fill it too full.','软木塞','装太满会自己弹出来。'],
['turtle','Taking the sun','It has been on that rock since Tuesday.','晒背','从星期二就趴在那块石头上。'],
['turtle','Escape plan','Step one is taking a while.','逃跑计划','第一步还在进行。'],
['turtle','Older than the children','And treated with more respect.','比孩子大','辈分也更高。'],
['turtle','Lettuce only','It has made its views on cucumber clear.','只吃生菜','对黄瓜的态度很明确。'],
['pomelo','Pick the heavy one','Weigh one in each hand and look serious.','挑重的','一手一个掂一掂，表情要认真。','shop'],
['pomelo','From the bottom, please','Every day somebody asks. Every day, no.','要最下面那个','天天有人问，天天不行。','shop'],
['pomelo','Keep the peel','One dish needs it, and so does the fridge.','皮别扔','能做菜，也能放冰箱。','shop'],
['pomelo','Thirty in the pyramid','He rebuilds it each time one is sold.','三十个','每卖一个就重新堆一次。','shop'],
['kite','No wind','The kite is ready. The sky has not replied.','没风','风筝准备好了，天没回话。'],
['kite','Fetched from a tree','A long pole and four opinions were needed.','从树上救下来','用了一根长竿和四个人的意见。'],
['kite','Grandfather’s turn','He said he would hold it for a minute.','轮到爷爷','他说只帮忙拿一分钟。'],
['kite','Two tails','One came off a different kite.','两条尾巴','有一条是别的风筝上的。'],
['sausage','North wind season','A dry week, and out they all come.','北风起','干上一个星期，全都挂出来了。'],
['sausage','Guarded by a cat','This may not be the best arrangement.','猫看着','这个安排可能不太好。'],
['sausage','Ten days to go','She turns them round every morning.','还要十天','她每天早上都来翻一翻。'],
['sausage','A little rose wine','The recipe stops there. The rest is a secret.','放点玫瑰露','配方就说到这里，其余保密。'],
['ladder','Wet paint','Two people have already checked.','油漆未干','已经有两个人摸过了。'],
['ladder','Not quite the same white','It will match when it dries, he says.','白得不太一样','他说干了就一样了。'],
['ladder','Back after lunch','The wall is half new and half 1996.','午饭后回来','这面墙一半新，一半是1996年的。'],
['ladder','Hold the ladder','The person holding it has gone to take a call.','扶一下梯子','扶梯子的人接电话去了。'],
['erhu','Two strings','Enough for everything he wants to say.','两根弦','想说的都够说了。'],
['erhu','Practice, day nine','The neighbours have been very kind.','练习第九天','邻居们都很客气。'],
['erhu','The horse one','Every pupil wants to play the horse one.','赛马那首','每个学生都想拉赛马。'],
['erhu','Requests taken','He plays the same tune whatever you ask.','可以点歌','点什么都拉同一首。'],
['bowl','Out for some light','Three passengers, no fixed route.','出来见见光','三位乘客，没有固定路线。'],
['bowl','Changing the water','They are waiting in the good bowl.','换水中','暂时住在好碗里。'],
['bowl','Won at a fair','Given a week. That was four years ago.','游园赢的','都说活不过一周，四年了。'],
['bowl','A pinch, no more','The tin is empty because of the smallest child.','一小撮就好','罐子空了，是最小那个孩子干的。'],
['cardboard','Folded flat','Every box on the street ends up here.','压平','整条街的纸箱最后都在这儿。'],
['cardboard','Early shift','She knows which day each shop unpacks.','早班','哪家哪天拆货，她都知道。'],
['cardboard','By the kilo','The bottles are counted one by one.','论斤','瓶子是一个一个数的。'],
['cardboard','Steeper than it looks','Lend a hand if you are going uphill.','比看着陡','上坡的话帮忙推一把。']);
// true lines for real places; others say what the map calls them
// Place sources and map measurements are recorded in docs/place-facts.md.
const FACT={
 '祈福大道正门':['A service centre for Hong Kong and Macao residents opened on the estate in 2021.','2021年，祈福新邨内设立了为港澳居民服务的港澳（钟村）服务中心。'],
 '市广路站':['One of Line 22’s first four stops, named after Shiguang Road. “Clifford Estates” was proposed too.','这里是地铁22号线首批开通的四座车站之一。有人提议叫“祈福新邨站”，最终以市广路命名。'],
 '祈福交通中心':['Look for 祈福新邨 on the red 312. Clifford Estates was its terminus until October 2026.','留意红色312路车身上的“祈福新邨”。这是2026年10月线路调整前的总站。'],
 '祈福英语实验学校':['Clifford International School shares this campus. Its 400-metre track has eight lanes.','国际部与双语部共用这片校园。这里的400米环形跑道有八条分道。'],
 '广州番禺区毓贤学校':['Look for the red lettering above the white gate. Behind the classrooms, one lap of the track is 300 metres.','白色校门上方是红色校名。教学楼背后的操场跑道一圈长300米。'],
 '祈福精英幼儿园':['The kindergarten opened in 2003. Look for the blue crest above the entrance and the yellow slide by the climbing wall.','幼儿园于2003年开园。找找门楼上的蓝色园徽和攀爬墙旁的黄色滑梯。'],
 '祈福湖':['On this map the lake spans about 400 metres north to south, one lap of the school track.','在这张地图上，祈福湖南北长约400米，相当于祈福英语实验学校操场的一圈。'],
 '祈福医院':['The hospital dates to 2001. Its address covers Nos. 1 and 3 Hongfu Road.','祈福医院创办于2001年，在鸿福路上有两个门牌号，1号和3号。'],
 '祈福酒店':['This was one of the official hotels for the 2010 Guangzhou Asian Games.','这里是2010年广州亚运会的指定接待酒店之一。'],
 '祈福缤纷世界':['The shopping centre’s Starry Sky Canal stretches over 200 metres.','祈福缤纷世界的星空运河有200多米长。'],
 '大夫山森林公园':['In 2024, volunteers tested the water at Nanhu Reservoir in this park.','2024年，志愿者在公园里的南湖水库检测水质。']
};
const KIND={school:['A school on the real map.','真实地图上的学校。'],hospital:['A hospital on the real map.','真实地图上的医院。'],kindergarten:['A kindergarten on the real map.','真实地图上的幼儿园。'],marketplace:['A market on the real map.','真实地图上的市场。'],bus_station:['Buses start and end here.','公交在这里始发和到站。'],place:['A landmark on the real map.','真实地图上的地标。'],station:['A metro station on the real map.','真实地图上的地铁站。']};
// building years as listed on fang.com
const YEARS=[[/A区/,1993],[/B区/,1995],[/C区/,1996],[/E区/,1997],[/绿怡居/,1999],[/青怡居|康怡居|绿怡花园/,2002],[/湖景居/,2000],[/D区/,1996],[/活力花园$/,2006],[/海晴居/,2004],[/祈福名都/,2014],[/缤纷汇/,2018]],YR=n=>(YEARS.find(y=>y[0].test(n))||[])[1];
// homes and buildings per zone, from the same listings
const HOMES=[[/青怡居/,3220,164],[/康怡居/,2160,90],[/绿怡居/,1600,336],[/绿怡花园/,270,221],[/海晴居/,1788,74],[/D区/,880,220],[/活力花园$/,1200,12],[/祈福名都/,2063,15]],HM=n=>HOMES.find(h=>h[0].test(n));
// what street names mean, word for word
const NAMES={湖景:'lake view',福华:'fortune and splendour',绿怡:'green and at ease',康怡:'healthy and at ease',翠湖:'emerald lake',蝶舞:'dancing butterflies',倚湖:'leaning on the lake',青怡:'fresh and at ease',祈福天湖:'lake in the sky',环湖:'round the lake',福荫:'in the shade of good fortune',福怡:'fortune and ease',福宁:'fortune and calm',担水涌:'carry-water creek',一条树:'one tree',十字:'crossroads',水松:'water pine',石桥屋:'stone bridge house',红祠堂:'red ancestral hall',塘边:'beside the pond',大塘基:'big pond dyke',钟一飞鹅:'flying goose, Zhong First village',莲塘里:'lotus pond lane',望楼岗:'watchtower hill',永安:'lasting peace',文明:'civility',礼贤:'honour the wise',学艺:'learn a craft',兴学:'let learning flourish',新六亩:'the new six mu, a mu being a fifteenth of a hectare',沙田:'sand fields',岗顶:'top of the hill',白山:'white mountain',人民:'the people',解放:'liberation',石仔岗:'pebble hill'};
// things seen in photographs or aerial pictures of the estate: id, x, z, how near, words
const SIGHTS=[
['fuyi',-492,-690,24,['Shops opposite the hospital','Look for 包道 on the west side of 福怡路. Local listings and an older residents’ guide record these shop names, but tenants and unit numbers change.'],['医院对面的商铺','福怡路西侧可以找到包道。店名参考商户资料和早年的居民攻略，实际租户和铺位可能已经改变。']],
['channel',-600,105,26,['The channel at 海晴居','A long blue channel runs under a row of palms, between the road and the flats.'],['海晴居水道','棕榈树下一条长长的蓝色水道，隔开马路和楼房。']],
['lagoon',-733,112,32,['Lagoon at the zone entrance','Free-form water on both sides of the way in. The outline comes from aerial pictures.'],['海晴居入口水池','入口两侧都是自由形状的水池，轮廓取自航拍图。']],
['shell',-721.5,100,24,['The shell sign','海晴居 writes its name on a giant sea shell. The English name on it is Watermark.'],['贝壳招牌','海晴居的名字写在一只大贝壳上，英文名是 Watermark。']],
['wave',-695,186,34,['The wave court','From the air this paving shows as blue and white waves, just behind the round fountain.'],['波浪广场','从空中看，圆形喷泉后面的地面是蓝白相间的波浪。']],
['picket',-193,503,36,['Pool behind a picket fence','A free-form pool, boulders on the edge, and a white wooden fence round it all.'],['木栅栏里的泳池','不规则的泳池，池边有大石头，外面围着白色木栅栏。']],
['butterfly',-313,392,20,['Butterflies at 蝶舞轩','The zone is called dancing butterflies, so butterflies sit on globes by the water.'],['蝶舞轩的蝴蝶','既然叫蝶舞，水池边的圆球上就停着蝴蝶。']],
['tianhu',1370,340,110,['Towers of 天湖居','Seventeen floors in the sales records. Look for the stacks of green bay windows.'],['天湖居高楼','成交记录写着十七层，一列列绿色凸窗从下到上。']],
['yiyun',-1140,540,130,['Towers of 倚云居','Leaning on the clouds: 31 floors in the sales records.'],['倚云居高楼','名叫倚云，成交记录写着三十一层。']],
['yingfeng',-990,340,110,['Towers of 迎风阁','Facing the wind. The first floors are peach, the rest is white.'],['迎风阁高楼','迎风而立，下面几层是桃色，上面是白色。']],
['yihuwan',640,850,140,['Towers of 倚湖湾','Thirty floors in the sales records, with an open frame on top like a crown.'],['倚湖湾高楼','成交记录写着三十层，楼顶有镂空的构架，像皇冠。']]];
SIGHTS.push(['mall',392,-690,60,['Names you may know','The names on these shopfronts are tenants listed for this mall. Which unit each one has is made up.'],['熟悉的招牌','这些招牌取自商场公布过的商户名单，具体铺位是虚构的。']]);
SIGHTS.push(['wings',-313,250,45,['Butterflies on the walls','Photographs show big butterflies high on the end walls here.'],['墙上的蝴蝶','照片里，这里楼房侧墙的高处停着大蝴蝶。']],
['mosaic',509,-145,70,['Little white tiles','A photograph from zone C shows thumbnail mosaic on the wall and a steel double gate at the stairs.'],['白色马赛克','C区的一张照片里，墙上贴着小小的马赛克，楼梯口是不锈钢双开门。']],
['avenue',988,-310,80,['Trees along the terraces','Photographs of zone A show a long row of dark, round street trees in front of the houses.'],['排屋前的树','A区的照片里，屋前是一长排又圆又密的行道树。']],
['spire',-143,-529,60,['Green hat on the gate','The tower over the main gate wears a small green pyramid.'],['大门上的绿帽子','正门塔楼顶着一个绿色的小尖顶。']],
['twelve',17,-699,125,['Twelve of twelve','The property site counts 12 buildings in 活力花园. The map has the same 12.'],['十二对十二','房产网站说活力花园有12栋，地图上也正好12栋。']],
['mingdu',-592,-284,130,['Towers of 祈福名都','Thirty-two floors in the sales records, built in 2014.'],['祈福名都高楼','成交记录写着三十二层，2014年建成。']]);
const EVENTS=[['e-still','Nowhere to be','You stopped for half a minute. The street carried on without you.','不赶时间','你停了半分钟，街道照常运转。'],['e-bell','Back to class','Through the teal door and onto the reading mat.','回到课堂','穿过青绿色的门，来到阅读地毯旁。'],['e-fast','Quick feet','Your first sprint through Qifu.','加快脚步','第一次在祈福新邨奔跑。'],['e-night','Lights on','Night walk. Count the windows still awake.','亮灯','夜晚散步，数数还有几扇窗醒着。'],['e-dusk','Golden hour','Every wall on the estate is briefly the same colour.','黄金时刻','这一刻，所有的墙都是同一种颜色。'],['e-5k','Five kilometres','Further than most people walk for breakfast tea.','五公里','比大多数人去饮早茶走得远。'],['e-20','Twenty streets','You now know more street names than the taxi driver.','二十条街','你认识的街名比出租车司机多了。'],['e-100','A hundred streets','The couriers have started to nod at you.','一百条街','快递员开始跟你点头了。'],['e-grass','Short cut','It was not shorter.','抄近路','并没有更近。'],['e-lakenight','Lake after dark','The towers do the evening twice, once upside down.','夜湖','高楼把夜晚过了两遍，一遍是倒的。']];
EVENTS.push(['e-10k','Ten kilometres','Time to give your shoes a rest.','十公里','鞋子也该歇一会儿了。'],['e-top','Top of the estate','Everything from here is downhill, including the way you will brag about it.','最高处','从这里起，全是下坡。'],['e-back','Second thoughts','You took a step back.','后退','你往后退了一步。'],['e-10','Ten finds','You have started looking at things. It gets worse from here.','十个发现','你开始留意了，以后会更严重。'],['e-50','Fifty finds','The cats have begun to compare notes about you.','五十个发现','猫们开始交换关于你的情报。'],['e-200','Two hundred finds','You could give the tour now.','两百个发现','你可以当导游了。'],['e-day','Round the clock','Morning, sunset and night, all in one walk.','从早到晚','早晨、黄昏、夜晚，一次走完。'],['e-gate','Through the front door','In by the main gate, like a proper visitor.','走正门','从正门进来，像个正经客人。']);
// The west approach and the southeast landing now cover two former
// lawns. Keep these discoveries close to their original streets.
export function egretHome(x,z){
  if(approachPaving(x,z))return [247.35,757.59];
  if(onLakePlaza(x,z))return [581.8,826.36];
  return [x,z];
}

// The tangerine trays used to sit in the grass beside Second. Keep
// their seeded discovery on the lawn west of the new connecting drive.
export function trayHome(x,z){
  return x>=-116&&x<=-111&&z>10.6&&z<14.3?[-117.26,12.51]:[x,z];
}

// Two seeded fishing spots fell on paved entrances. Set the rods over
// separate gaps in the twin sails rail, outside the centre walk.
export function placeTerraceTackle(props,level){
  if(!Number.isFinite(level))return;
  for(const set of props){
    if(set.k!=='fish'||Math.abs(set.z-860.34)>.5)continue;
    const x=Math.abs(set.x-385.4)<.5?387.54:Math.abs(set.x-277.41)<.5?381.05:null;
    if(x==null)continue;
    const y=level+pierTop+.003,z=800.82;
    set.x=x;set.z=z;
    set.home=[x,y,z,PI];
    set.m.position.set(x,y,z);
    set.m.rotation.y=PI;
  }
}

// Keep the mahjong set in reach of the same street on the lawn west
// of the gate. Moving it after placement preserves every seeded find.
export function placeSailTable(props,ground){
  const table=props.find(p=>p.k==='mahjong'&&Math.hypot(p.x-383.56,p.z-862.95)<.38);
  if(table)gardenHome(table,ground,378.64,856.85,table.home[3]);
}

// The 6座 apron now covers the old melon mat. Preserve the seeded
// discovery and align its mat to the lawn, clear of the steps.
export function placeGardenMelons(props,ground){
  const tray=props.find(p=>p.k==='melon'&&Math.abs(p.x-1334.15)<.3&&Math.abs(p.z-419.62)<.3);
  if(tray)gardenHome(tray,ground,1330.6,418.35,Math.atan2(-7.5,20.8));
}

// Keep the dog clear of the raised pavement beside 3座 and the two
// drying trays on grass beside 2座. Seeded positions vary by profile.
export function placeWestFinds(props,ground){
  for(const p of props){
    if(p.k==='dog'&&Math.hypot(p.x-1258.325,p.z-347.502)<.24)
      gardenHome(p,ground,1259,347.62,-1.927);
    if(p.k==='peel'&&Math.hypot(p.x-1261.542,p.z-304.899)<.24)
      gardenHome(p,ground,1262.4,300.5,-1.484);
  }
}

// None of these scenes stands on the kerbs of C区 in the street views of
// 2 May 2017. They wait in the passages between the terraces, a few steps
// behind the hedge, where the cameras do not reach.
export function placePassageFinds(props,ground,gaps){
  const open=gaps.filter(g=>!g.end&&g.U-g.u>3.5).map(g=>{
    const u=(g.u+g.U)/2,[x,z]=cquPoint(g.s,u,11.3),[X,Z]=cquPoint(g.s,u,14);
    return {x,z,yaw:Math.atan2(X-x,Z-z)};
  });
  for(const p of props){
    if(p.k==='egret'||p.k==='fish'||p.x<403||p.x>612||p.z<-585||p.z>290)continue;
    const far=g=>Math.hypot(g.x-p.x,g.z-p.z);
    let best=-1;
    for(let i=0;i<open.length;i++)if(best<0||far(open[i])<far(open[best]))best=i;
    if(best<0)return;
    const [g]=open.splice(best,1);
    gardenHome(p,ground,g.x,g.z,g.yaw);
  }
}

function gardenHome(prop,ground,x,z,yaw){
  const y=ground(x,z)+.002;
  const slope=(u,v)=>Math.atan(ground(x+u/2,z+v/2)-ground(x-u/2,z-v/2));
  const c=Math.cos(yaw),s=Math.sin(yaw);
  prop.x=x;prop.z=z;prop.home=[x,y,z,yaw];
  prop.m.position.set(x,y,z);
  prop.m.rotation.set(-slope(s,c),yaw,slope(c,-s),'YXZ');
}

// New median beds on 福怡路 and parked rows on 青怡路 and 环湖南路
// overlap a few original slots. Profile-specific scenes share some slots.
// Relocate only after seeding and measuring reach so save IDs stay stable.
export function clearFindSlots(props,surf){
  const moves=[
    [-485.3,-254.38,-470.3,-255.38,-PI/2],
    [-486.27,-601.79,-485.52,-599.04,PI/2],
    [-487.48,-648.59,-502.48,-648.59,PI/2],
    [-486.19,-180.21,-501.19,-180.21,PI/2],
    [-319.32,-450.67,-325.57,-449.42,PI/2],
    [-318.96,-350.51,-304.71,-351.76,-PI/2],
    [-310.93,-341.78,-325.18,-341.78,PI/2],
    [-237.45,-243.6,-243.45,-237.35,0],
    [-319.32,-452.75,-325.57,-452.75,PI/2],
    [-268.66,-251.09,-268.41,-256.34,0],
    [537.65,857.71,535.9,852.22,0],
    // Street widening left both games of mahjong and several smaller
    // scenes in the paved lanes. Use the adjoining gaps in the rows.
    [-.63,-213.39,-34.38,-208.64,PI],
    [-318.22,56.04,-322.22,52.79,PI/2],
    [-23.82,-113.97,-26.07,-108.97,PI],
    [-24.94,-113.97,-26.19,-108.97,PI],
    [-76.27,-247.03,-83.52,-243.28,PI],
    [-318.22,-160.2,-324.72,-160.45,PI/2],
    [-309.92,-79.73,-306.42,-80.23,-PI/2],
    [-310.08,-121.82,-306.58,-121.82,-PI/2],
    [-317.8,-46.62,-324.3,-49.12,PI/2],
    [-45.5,-15.55,-42.25,-11.55,PI]
  ];
  for(const [x,z,X,Z,a] of moves){
    const p=props.find(q=>Math.abs(q.x-x)<.05&&Math.abs(q.z-z)<.05);
    if(p)gardenHome(p,surf,X,Z,a);
  }
}

export function fitStreetScenes(list,ground,measure){
  const props=list.filter(p=>p.home);
  // Five samples give the centre height and two local slopes. Avoid
  // pitching a stool off a kerb when its footprint spans two levels.
  const supports=[];
  for(const {x,z} of props)supports.push({x,z},{x:x-.25,z},{x:x+.25,z},{x,z:z-.25},{x,z:z+.25});
  const heights=measure(supports);
  for(let i=0;i<props.length;i++){
    const p=props[i],j=5*i;
    // The fishing terrace sits above the street sampling window.
    if(Math.abs(p.home[1]-ground(p.x,p.z))>.5)continue;
    const h=heights[j],a=p.home[3],s=Math.sin(a),c=Math.cos(a);
    const slope=k=>Math.abs(heights[j+k]-heights[j+k+1])<.06?2*(heights[j+k+1]-heights[j+k]):0;
    const dx=slope(1),dz=slope(3);
    p.home[1]=p.m.position.y=h+.003;
    p.m.rotation.set(-Math.atan(dx*s+dz*c),a,Math.atan(dx*c-dz*s),'YXZ');
  }
}

export function makeFinds({S,W,surf,LM,items,nearRoad,rideable,note}){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.9,side:T.DoubleSide}),geo={},WG={},list=[],r=rng(77),used=[],busy=new Set();for(const i of items){const a=Math.round(i.x),b=Math.round(i.z);if(i.k===4)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)busy.add((a+u)*8192+b+v);else busy.add(a*8192+b)}
  // walls filed by 32 m squares, each reaching 9 m further than it stands
  const WQ=new Map();for(const w of W.walls)for(let i=Math.floor((Math.min(w[0],w[2])-9)/32);i<=Math.floor((Math.max(w[0],w[2])+9)/32);i++)for(let j=Math.floor((Math.min(w[1],w[3])-9)/32);j<=Math.floor((Math.max(w[1],w[3])+9)/32);j++){const k=i*8192+j;WQ.has(k)?WQ.get(k).push(w):WQ.set(k,[w])}
  const cell=(x,z)=>Math.floor(x/32)*8192+Math.floor(z/32);
  const bays=new Map();
  for(const b of W.D.bays){
    const x=b[0]/10,z=b[1]/10;
    for(let i=Math.floor((x-3.6)/32);i<=Math.floor((x+3.6)/32);i++)
      for(let j=Math.floor((z-3.6)/32);j<=Math.floor((z+3.6)/32);j++){
        const key=i*8192+j;
        if(!bays.has(key))bays.set(key,[]);
        bays.get(key).push(x,z);
      }
  }
  function occupied(x,z){
    const a=Math.round(x),b=Math.round(z);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(busy.has((a+i)*8192+b+j))return true;
    return false;
  }
  function free(x,z){
    if(gardenDriveway(x,z)||occupied(x,z))return false;
    const k=cell(x,z),walls=WQ.get(k),parked=bays.get(k);
    if(!walls)return false;
    if(parked)for(let i=0;i<parked.length;i+=2)
      if(Math.abs(parked[i]-x)<3.6&&Math.abs(parked[i+1]-z)<3.6)return false;
    let near=false;
    for(let i=0;i<walls.length;i++){
      const w=walls[i],a=w[0],b=w[1],c=w[2],d=w[3];
      if(Math.min(a,c)-9>x||Math.max(a,c)+9<x||Math.min(b,d)-9>z||Math.max(b,d)+9<z)continue;
      const X=c-a,Z=d-b,t=Math.max(0,Math.min(1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z||1)));
      const distance=Math.hypot(x-a-X*t,z-b-Z*t);
      if(distance<1.05)return false;
      if(distance<9)near=true;
    }
    return near&&!LM.inBld(x,z);
  }
  // A rider on either approach needs an unobstructed view.
  function seen(x,z,px,pz,tx,tz){
    for(let d=-6;d<=6;d+=12){
      const X=px+tx*d,Z=pz+tz*d,l=Math.hypot(x-X,z-Z);
      for(let t=1.2;t<l-.7;t+=.6)if(occupied(X+(x-X)*t/l,Z+(z-Z)*t/l))return false;
    }
    return true;
  }
  const open=(x,z)=>!occupied(x,z)&&!LM.inBld(x,z);
  const RD=W.roads.filter(q=>q.c>=5&&q.c<=7&&q.n&&q.len>50&&Math.abs(q.p[0][0])<1350&&Math.abs(q.p[0][1])<1050),lake=W.waters.map(w=>w.o).sort((a,b)=>Math.min(...a.map(p=>Math.hypot(p[0]-340,p[1]-553)))-Math.min(...b.map(p=>Math.hypot(p[0]-340,p[1]-553))))[0];
  const shore=[];for(const q of W.roads)if(rideable(q))for(let d=0;d<q.len;d+=4){const a=W.at(q,d);if(a[0]>210&&a[0]<650&&a[1]>340&&a[1]<880)shore.push([a[0],a[1],q.w/2,a[2],a[3],q.s])}
  const shops=W.tops.filter(t=>t.shop).map(t=>[t.p.reduce((a,q)=>a+q[0],0)/t.p.length,t.p.reduce((a,q)=>a+q[1],0)/t.p.length]),schools=W.D.pois.filter(p=>p[4]==='school'||p[4]==='kindergarten').map(p=>[p[2],p[3]]),near=(L,x,z,d)=>{for(const p of L){const X=p[0]-x,Z=p[1]-z;if(X*X+Z*Z<d*d)return true}return false};
  // The map needs every discovery location, but no street-scene meshes.
  // Keep only nearby objects in the scene and build each kind on first use.
  const empty=new T.BufferGeometry(),props=[];
  const put=(s,i,x,y,z,ry)=>{
    // Reserve the original slot to preserve the sequence of later finds.
    used.push([x,z]);
    const verge=W.D.eastArm&&eastArmFind(s[0],x,z);
    if(verge){
      [x,z]=verge;
      y=ground(x,z);
    }else if(s[0]==='egret'){
      [x,z]=egretHome(x,z);
      y=ground(x,z);
    }else if(W.D.qiEntry&&s[0]==='kumquat'&&entryApron(x,z)){
      // Retain the seeded find beside the threshold, clear of the table.
      x=-321.14;z=53.5;y=ground(x,z);
    }else if(W.D.luyiNine&&s[0]==='peel'){
      const [u,v]=trayHome(x,z);
      if(x!==u){x=u;z=v;y=ground(x,z)}
    }
    const m=new T.Mesh(empty,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;m.visible=false;
    const w=s[0]==='egret'?[1,-1].map(q=>{const g=new T.Mesh(WG[q]||(WG[q]=wing(q)),mat);g.position.set(q*.05,.68,0);g.visible=false;m.add(g);return g}):null;list.push({id:'s'+s[0]+s[1],k:s[0],w,home:[x,y,z,ry],fly:0,wait:r()*3,t:0,x,z,R:s[0]==='egret'||s[0]==='fish'?11:8.5,m,en:[s[1],s[2]],zh:[s[3],s[4]]});props.push(list[list.length-1])};
  performance.mark('F-prep');
  const forecourts=W.tops.filter(t=>t.hupan).map(t=>t.hupan);
  SCENES.forEach((s,i)=>{const wet=s[0]==='egret'||s[0]==='fish';for(let k=0;k<2200;k++){let x,z,y,ry;
      if(wet){const p=shore[r()*shore.length|0],e=r()<.5?-1:1,o=p[2]+(p[5]?4.2:2)+r()*1.6;x=p[0]-p[4]*o*e;z=p[1]+p[3]*o*e;if(!open(x,z)||used.some(u=>Math.hypot(u[0]-x,u[1]-z)<(k<700?70:30)))continue;let L=1e9,B=null;for(const v of lake){const X=v[0]-x,Z=v[1]-z,l=X*X+Z*Z;if(l<L){L=l;B=v}}L=Math.sqrt(L);if(L>(k<700?45:75)||W.inside(lake,x,z)||Math.hypot(B[0]-x,B[1]-z)>Math.hypot(B[0]-p[0],B[1]-p[1])||Math.abs(ground(x,z)-ground(p[0],p[1]))>.7||(k<1300&&!seen(x,z,p[0],p[1],p[3],p[4]))||LM.roadGap(x,z)<1.5)continue;ry=Math.atan2(B[0]-x,B[1]-z)+(s[0]==='egret'?(r()-.5)*2:0);y=ground(x,z)}
      else{const q=RD[r()*RD.length|0],a=W.at(q,8+r()*(q.len-16)),e=r()<.5?-1:1,o=q.w/2+(q.s?2.75:1.25);x=a[0]-a[3]*o*e;z=a[1]+a[2]*o*e;if(s[5]&&k<1100&&!(s[5]==='shop'?near(shops,x,z,45):near(schools,x,z,130)))continue;if(used.some(u=>(u[0]-x)**2+(u[1]-z)**2<(k<700?4900:1764))||!free(x,z)||(k<1400&&!seen(x,z,...a))||LM.roadGap(x,z)<.95)continue;ry=Math.atan2(a[3]*e,-a[2]*e)+(r()-.5)*.5;y=ground(x,z)+(q.s?roadY(q.c)+.1:0)}
      put(s,i,x,apronHeight(forecourts,x,z)??y,z,ry);break}});
  performance.mark('F-scenes');
  let got0=new Set(),streets0=new Set();try{const s=JSON.parse(localStorage.getItem('ride-finds')||'{}');got0=new Set(s.g||[]);streets0=new Set(s.s||[])}catch{}
  for(const[id,x,z,R,en,zh]of SIGHTS)list.push({id:'v'+id,t:1,x,z,R,en,zh});
  // Keep discoveries independent of how many vertices a street has.
  // 85 m includes the furthest original non-featured place (钟村第二小学).
  for(const [name,en,x,z,kind] of W.D.pois) {
    if(kind==='peak' || (!FACT[name] && !withinRoadDistance(W.roads,x,z,85)))continue;
    const f=FACT[name]||KIND[kind]||KIND.place;
    // The mapped school marker is in the far wing, 110 m from the road.
    // Let the rider find the school at its public entrance.
    if(W.D.yuxian&&name==='广州番禺区毓贤学校'){
      list.push({id:'p'+name,t:1,x:1155.57,z:270.93,R:32,
        en:['Yuxian School',f[0]],zh:['广州市番禺区毓贤学校',f[1]]});
      continue;
    }
    // Keep discoveries saved by earlier versions when correcting the
    // location or spelling of these two markers.
    const key=W.D.estatesSchool&&name==='祈福新邨学校'?'祈福新村学校':
      W.D.cultureClub&&name==='祈福文化会所网球场'?'阳光会所':name;
    list.push({id:'p'+key,t:1,x,z,R:name==='祈福湖'?190:75,
               en:[en||name,f[0]],zh:[name,f[1]]});
  }
  for(const z of W.D.zones){
    const o=W.pts(z[3]);
    if(o.length<3)continue;
    if(W.D.mingdu&&z[0]==='祈福名都'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['Clifford Landmark','At 30 Jinfu Road the two names share a pier. Walk under the taller Chinese sign and look for the crescent and stars opposite Tower 3.'],
        zh:['祈福名都','晋福路30号的南门，一边写着英文，一边是金色的「祈福名都」。从较高的中文门楣下进去，在3栋对面找找月亮和星星。']});
      continue;
    }
    if(W.D.huoli&&z[0]==='祈福新村活力花园'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['Dynamic Garden','Look for the gold butterflies by the south gate. Follow the palms between towers 1 and 13 to the stone bridge.'],
        zh:['活力花园','南门的金色蝴蝶旁有一把橙色遮阳伞。沿着1座和13座之间的棕榈树往里走，就能看到湖上的石桥。']});
      continue;
    }
    if(W.D.breeze&&z[0]==='祈福新村迎风阁'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['The Breeze','Look for the square stone sign with gold reeds. Eight towers curve around the water, with open frames above the paired balconies.'],
        zh:['迎风阁','方形石牌上刻着金色芦苇。八栋楼环池而立，成对的阳台上方是通透的屋顶构架。']});
      continue;
    }
    if(W.D.breeze&&z[0]==='祈福新邨倚云居'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['Rainbow Court','An oval sign faces the bend. Between the six towers, a short bridge crosses the narrowest part of the garden pool.'],
        zh:['倚云居','椭圆形的石牌朝着路口。六栋楼之间，一座小桥横跨水池最窄的地方。']});
      continue;
    }
    if(W.D.shore&&z[0]==='祈福新邨天湖居'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['Tianhu · Horizon','At the north entrance, look between the palms for the curved glass front. The twelve towers rise behind it.'],
        zh:['天湖居','从北入口的棕榈树之间望过去，可以看见弧形玻璃幕墙。后面是十二栋高楼。']});
      continue;
    }
    if(W.D.shore&&z[0]==='祈福新邨倚湖湾'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['Yihu Bay','Follow the bend on Yihu Road. Across from the lakefront towers, seven low buildings step down the slope. Look up for the open frames over the roof terraces.'],
        zh:['倚湖湾','沿倚湖路拐弯，临湖高楼对面有七栋依坡而建的洋房。抬头看看天台上的白色花架。']});
      continue;
    }
    if(W.D.equ&&z[0]==='祈福新邨E区'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:['E区 · 翠湖居','Follow Cuihu 26th Road between the apartment wings and the lake-side row. Look for the five angled roofs near Haojing West Road.'],
        zh:['E区 · 翠湖居','翠湖二十六路北侧的楼间有小径相通。往西到豪景西路拐弯处，可以看到五座斜排的楼房。']});
      continue;
    }
    if(W.D.aqu&&z[0]==='祈福新邨A区'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:[z[0],'On Fuxiang 8th Street, look for the green A marker and the globe lamp. A red no-entry sign marks the far end of 10th Street.'],
        zh:[z[0],'福祥八街的绿色A区街牌旁有一盏球形路灯。到福祥十街东端，可以看到红色的禁止驶入标志。']});
      continue;
    }
    if(W.D.bqu&&z[0]==='祈福新邨B区'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:[z[0],'Look for the green B marker beside the blue sign for Fulin 11th Street. Along the lane, adjacent front doors often share a single tiled canopy.'],
        zh:[z[0],'福临十一街西端，蓝色路牌旁还有一块绿色的B区街牌。沿街许多相邻的入户门共用一个红瓦雨篷。']});
      continue;
    }
    if(W.D.cqu&&z[0]==='祈福新邨C区'){
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:[z[0],'Look south along Fuhua 11th Street for arches on the third floor. On 22nd Street, the arches sit one floor lower, often behind glass.'],
        zh:[z[0],'福华十一街南侧，三楼阳台上有拱形开口。到了二十二街，拱形开口移到了二楼，有些装上了玻璃窗。']});
      continue;
    }
    if(W.D.hujing&&z[0]==='祈福新邨湖景居'){
      // Property databases count different things as a building. Use
      // the observable stairs and a detail the rider can spot instead.
      const n=W.D.hujing.sites.length;
      list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,
        en:[z[0],`The model has ${n} stair entrances here. At the east end of 湖景十八街, look for four under one roof opposite a pair across the street.`],
        zh:[z[0],`模型中有${n}个楼梯入口。湖景十八街东端，南侧长排楼有四个入口，街对面的楼有两个。`]});
      continue;
    }
    let n=0;for(const b of sceneBuildings(W.D))if(W.inside(o,b[4][0]/10,b[4][1]/10))n++;list.push({id:'z'+z[0],t:1,x:z[1],z:z[2],o,en:[z[0],(YR(z[0])?`A property site lists homes here as built in ${YR(z[0])}. `:'')+(HM(z[0])?`It counts ${HM(z[0])[1].toLocaleString('en')} homes in ${HM(z[0])[2].toLocaleString('en')} buildings.`:n>1?`${n} buildings stand here on this map.`:'A neighbourhood on the real map.')],zh:[z[0],(YR(z[0])?`房产网站标注建于${YR(z[0])}年。`:'')+(HM(z[0])?`共${HM(z[0])[1]}户，${HM(z[0])[2]}栋。`:n>1?`这张地图上，这里有${n}栋建筑。`:'真实地图上的片区。')]})}
  performance.mark('F-places');
  // every named street, measured on the map
  const ST=namedStreets(W,rideable,ground);
  performance.mark('F-streets');
  for(const b of sceneBuildings(W.D)){let x=0,z=0;const g=b[4];for(let i=0;i<g.length;i+=2){x+=g[i];z+=g[i+1]}const n=nearRoad(x/g.length/5,z/g.length/5,q=>rideable(q)&&!!q.n);if(n&&n.e<16)ST.get(n.r.n).b++}
  performance.mark('F-face');
  const A=[...ST.values()],best=(f,ok=()=>true)=>A.filter(ok).sort((a,b)=>f(b)-f(a))[0],TOP=new Map();for(const[s,e,z]of[[best(s=>s.len),'The longest named street on this map.','这张地图上最长的有名街道。'],[best(s=>-s.len),'The shortest named street on this map.','这张地图上最短的有名街道。'],[best(s=>s.hi),'It reaches higher than any other named street here.','这里地势最高的有名街道。'],[best(s=>-s.lo),'It dips lower than any other named street here.','这里地势最低的有名街道。'],[best(s=>(s.hi-s.lo)/s.len,s=>s.len>150),'The steepest climb of any longer street here.','较长的街道里数它最陡。'],[best(s=>s.b),'More buildings face it than any other street here.','临街建筑最多的一条街。']]){const o=TOP.get(s.n);TOP.set(s.n,o?[o[0]+' '+e,o[1]+z]:[e,z])}
  for(const s of A){const l=Math.round(s.len/10)*10,h=Math.round(s.hi-s.lo),k=Object.keys(NAMES).filter(k=>s.n.startsWith(k)).sort((a,b)=>b.length-a.length)[0],T0=TOP.get(s.n);list.push({id:'n'+s.n,t:3,n:s.n,en:[s.n,(T0?T0[0]+' ':'')+(k?`The name says “${NAMES[k]}”. `:'')+`About ${l} m of it is on this map${h>=3?`, with ${h} m between its lowest and highest point`:', almost level'}${s.b>1?`. ${s.b} buildings face it.`:'.'}`],zh:[s.n,(T0?T0[1]:'')+`在这张地图上约长${l}米，${h>=3?`最高处比最低处高${h}米`:'几乎平坦'}${s.b>1?`，${s.b}栋建筑临街。`:'。'}`]})}
  const byName=new Map(list.filter(l=>l.t===3).map(l=>[l.n,l]));for(const n of streets0)if(byName.has(n))got0.add('n'+n);
  for(const e of EVENTS)list.push({id:e[0],t:2,en:[e[1],e[2]],zh:[e[3],e[4]]});
  performance.mark('F-names');
  // every place can be found from the nearest street, even when a wall or a lawn lies between
  discoveryReach(W,rideable,list);
  // Keep the seeded slots, saved IDs and discovery radii. Computing the
  // street radius at the deck would award the find 70 m away at the gate.
  if(W.D.shore?.north)placeGardenMelons(props,ground);
  if(W.D.tianhuPark)placeWestFinds(props,ground);
  placeSailTable(props,ground);
  placeTerraceTackle(props,W.waters.find(w=>w.o===lake)?.y);
  clearFindSlots(props,surf);
  if(W.D.cqu)placePassageFinds(props,surf,vergeGaps);
  const nearby=discoveryIndex(list),offscreen=[];
  let previous=offscreen;
  performance.mark('F-reach');
  const got=got0,streets=streets0;let acc=0,still=0,off=0;
  const all=new Set(list.map(l=>l.id));for(const g of got)if(!all.has(g))got.delete(g);
  const total=new Set(W.roads.filter(q=>rideable(q)&&q.n).map(q=>q.n)).size,save=()=>{try{localStorage.setItem('ride-finds',JSON.stringify({g:[...got],s:[...streets]}))}catch{}};
  const seenT=new Set(),topY=Math.max(...A.map(s=>s.hi))-1.5;
  const hit=l=>{if(got.has(l.id))return;got.add(l.id);save()},ev=id=>hit(list.find(l=>l.id===id));
  return{list,got,streets,total,enterClass(){ev('e-bell')},backwards(){ev('e-back')},
    update(dt,b,on,time){
      // At a cell or mode change, retire objects left in the old view.
      // Within a cell only its local scenes can enter the 90 m radius.
      const local=on?nearby(b.x,b.z):offscreen;
      const scenes=local===previous?local:props;
      previous=local;
      for(const l of scenes){
        if(l.t!==0)continue;
        const d2=(l.x-b.x)**2+(l.z-b.z)**2;
        const visible=on&&d2<90*90;
        if(visible!==l.m.visible){
          l.m.visible=visible;
          if(visible){
            l.m.geometry=geo[l.k]??=merge(KINDS[l.k]());
            S.add(l.m);
          }else S.remove(l.m);
        }
        if(!visible)continue;
        const D=Math.sqrt(d2);
        // egrets take off when you come close and settle again once you have gone
        if(l.w){if(!l.fly&&D<7.5&&Math.abs(b.v)>.6){l.fly=.001;l.a=Math.atan2(l.x-b.x,l.z-b.z)}if(l.fly){l.fly+=dt;const t=l.fly,e=t<1?t*t/2:t-.5,f=Math.sin(t*9)*.75+.12;l.m.position.set(l.home[0]+Math.sin(l.a)*e*5,l.home[1]+Math.min(16,e*1.9),l.home[2]+Math.cos(l.a)*e*5);l.m.rotation.y+=(((l.a-l.m.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI)*Math.min(1,dt*5);l.w.forEach((w,i)=>{w.visible=true;w.rotation.z=(i?-1:1)*f});if(t>30&&D>45){l.fly=0;l.m.position.set(l.home[0],l.home[1],l.home[2]);l.m.rotation.y=l.home[3];for(const w of l.w)w.visible=false}else if(t>11)l.m.visible=false}}
        // cats turn to look at you
        else if(l.k==='sit'&&D<9){const a=Math.atan2(b.x-l.x,b.z-l.z),d=((a-l.m.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;l.m.rotation.y+=d*Math.min(1,dt*2.2)}
        else if(l.k==='ball'&&D<1.3&&Math.abs(b.v)>.8&&!l.kick){l.kick=1;l.dir=b.h;l.sp=Math.abs(b.v)*1.1+1}
        if(l.kick&&l.sp>.05){const nx=l.m.position.x+Math.sin(l.dir)*l.sp*dt,nz=l.m.position.z-Math.cos(l.dir)*l.sp*dt;if(LM.inBld(nx,nz))l.sp=0;else{l.m.position.set(nx,ground(nx,nz)+.02,nz);l.m.rotation.x+=l.sp*dt/.11*.3;l.sp*=Math.exp(-dt*1.1)}}
        if(note&&D<26&&(l.wait-=dt)<0){const v=.03*Math.max(0,1-D/26);if(l.k==='cage'){l.wait=1.2+Math.random()*3.5;const f=2400+Math.random()*900,n=2+(Math.random()*4|0);for(let i=0;i<n;i++)note(f*(1+(i%2?.16:0)+Math.random()*.05),i*.11,.075,v,'sine')}else if(l.k==='radio'){l.wait=.42;l.st=((l.st??2)+(Math.random()*3|0)-1+5)%5;if(Math.random()<.78)note([392,440,523,587,659][l.st],0,.55,v*.9,'triangle')}}}
      if(!on||(acc+=dt)<.25)return;const d=acc;acc=0;
      for(const l of local)if(!got.has(l.id)&&(l.o&&W.inside(l.o,b.x,b.z)||l.R&&Math.hypot(l.x-b.x,l.z-b.z)<l.R)){hit(l);break}
      const q=b.on;if(q&&q.e<.4&&q.r.n&&!streets.has(q.r.n)){streets.add(q.r.n);const l=byName.get(q.r.n);l?hit(l):save();if(streets.size>=20)ev('e-20');if(streets.size>=100)ev('e-100')}
      still=Math.abs(b.v)<.1?still+d:0;if(still>30)ev('e-still');off=q&&q.e>1.5&&Math.abs(b.v)>1?off+d:0;if(off>5)ev('e-grass');if(b.v>=3.9)ev('e-fast');if(b.dist>5000)ev('e-5k');if(b.dist>10000)ev('e-10k');if(got.size>=10)ev('e-10');if(got.size>=50)ev('e-50');if(got.size>=200)ev('e-200');if(b.dist>150){seenT.add(time);if(seenT.size>2)ev('e-day')}if(Math.hypot(b.x+143,b.z+529)<24)ev('e-gate');if(ground(b.x,b.z)>=topY)ev('e-top');if(b.dist>150){if(time===2)ev('e-night');if(time===1)ev('e-dusk')}if(time===2&&Math.hypot(b.x-340,b.z-553)<260)ev('e-lakenight')}}}
