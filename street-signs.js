import {firstBend,eastPlate,southPlate} from './luyi-first-east.js';
import {driveSign} from './lake-drive-plan.js';
import {qiRoad,qiPole} from './qingyi-south.js';
// Guangzhou street plates. See docs/street-signs.md for sources and scope.
import * as T from './lib/three.module.min.js';
import {at,ground} from './world.js';
import {seg} from './navigation.js';
import {isSeventeenStreet,seventeenPole} from './cuiyi-seventeen.js';
import {isSixteenStreet} from './cuiyi-sixteen.js';
import {isFifteenStreet} from './cuiyi-fifteen.js';
import {cuiyiSouthProfile} from './cuiyi-south.js';
import {sixteenPole} from './sixteen-sign.js';
import {nineProfile} from './luyi-nine.js';
import {courtPoles} from './cuiyi-signs.js';
import {tenth} from './luyi-streets.js';
import {firstPlate} from './luyi-first-stop.js';
import {cquRoads} from './cqu-site.js';
import {hujingPlate,fifteenStreet,fifteenPole} from './hujing-shelter.js';

// Only supply readings for recognised names. In particular, never turn a
// route code or the contents of an OSM annotation into a guessed street name.
const names={
  市广路:'SHIGUANG LU',祈福大道:'QIFU DADAO',学院路:'XUEYUAN LU',鸿福路:'HONGFU LU',
  福怡路:'FUYI LU',福华路:'FUHUA LU',福荫路:'FUYIN LU',福宁路:'FUNING LU',福临路:'FULIN LU',
  环湖南路:'HUANHU NANLU',环湖北路:'HUANHU BEILU',环湖西路:'HUANHU XILU',
  倚湖路:'YIHU LU',倚湖街:'YIHU JIE',湖景路:'HUJING LU',湖景径:'HUJING JING',祈福天湖路:'QIFUTIANHU LU',
  康怡径:'KANGYI JING',青怡路:'QINGYI LU',绿怡南路:'LÜYI NANLU',绿怡东路:'LÜYI DONGLU',
  豪景西路:'HAOJING XILU',莲花大道:'LIANHUA DADAO',兴学路:'XINGXUE LU',学艺路:'XUEYI LU',
  金山大道西:'JINSHAN DADAO XI',兴业大道西:'XINGYE DADAO XI',东艺路:'DONGYI LU',
  人民路:'RENMIN LU',解放路:'JIEFANG LU',景观大道:'JINGGUAN DADAO',耀福街:'YAOFU JIE',
  白山路:'BAISHAN LU',中心路:'ZHONGXIN LU',礼贤路:'LIXIAN LU',南堤路:'NANDI LU',
  骏业路:'JUNYE LU',骏业西路:'JUNYE XILU',骏兴街:'JUNXING JIE',工业横街:'GONGYE HENGJIE',
  捷进西路:'JIEJIN XILU',捷进中路:'JIEJIN ZHONGLU',银平路:'YINPING LU',裕丰街:'YUFENG JIE',
  钟灵北路:'ZHONGLING BEILU',钟灵南路:'ZHONGLING NANLU',嘉胜路:'JIASHENG LU',
  毓秀西路:'YUXIU XILU',毓秀东路:'YUXIU DONGLU',毓宏路:'YUHONG LU',望楼岗路:'WANGLOUGANG LU',
  云市西路:'YUNSHI XILU',云市东路:'YUNSHI DONGLU',社学东路:'SHEXUE DONGLU',社学西路:'SHEXUE XILU',
  钟韦公路:'ZHONGWEI GONGLU',新六亩路:'XINLIUMU LU',宏达大街:'HONGDA DAJIE',沙南路:'SHANAN LU',
  钟四环村路:'ZHONGSIHUANCUN LU',马庄工业街:'MAZHUANGGONGYE JIE',一条树路:'YITIAOSHU LU',
  彭地大街:'PENGDI DAJIE',大市街:'DASHI JIE',钟一飞鹅街:"ZHONGYIFEI'E JIE",南浦大街:'NANPU DAJIE',
  沙田大街:'SHATIAN DAJIE',钟三横街:'ZHONGSAN HENGJIE',波兰社大街:'BOLANSHE DAJIE',
  红祠堂大街:'HONGCITANG DAJIE',石桥屋大街:'SHIQIAOWU DAJIE',趣园后街:'QUYUAN HOUJIE',
  环村中路:'HUANCUN ZHONGLU',南区大街:'NANQU DAJIE',西城大街:'XICHENG DAJIE',塘坊大街:'TANGFANG DAJIE',
  十字街:'SHIZI JIE',岗顶大街:'GANGDING DAJIE',坑口路:'KENGKOU LU',西轩大街:'XIXUAN DAJIE',
  颖川路:'YINGCHUAN LU',大塘基路:'DATANGJI LU',临海坊街:'LINHAIFANG JIE',元地社大街:'YUANDISHE DAJIE',
  西坊街:'XIFANG JIE',莲塘里大街:'LIANTANGLI DAJIE',北基街一巷:'BEIJIJIE 1 XIANG',
  胜石大街:'SHENGSHI DAJIE',石路街:'SHILU JIE',
  水松巷:'SHUISONG XIANG',塘边巷:'TANGBIAN XIANG',文明大街:'WENMING DAJIE',永安街:"YONG'AN JIE"
};
const rows={福华:'FUHUA',福临:'FULIN',福祥:'FUXIANG',青怡:'QINGYI',湖景:'HUJING',祈福天湖:'QIFUTIANHU',康怡:'KANGYI',
  蝶舞:'DIEWU',绿怡:'LÜYI',绿怡花园:'LÜYIHUAYUAN',翠湖:'CUIHU',钟四工业:'ZHONGSIGONGYE'};
const digits='〇一二三四五六七八九';
for(let i=1;i<=26;i++){
  const number=(i<10?'':i<20?'十':'二十')+(i%10?digits[i%10]:'');
  for(const [row,reading] of Object.entries(rows)){
    const road=row==='翠湖'||row==='钟四工业';
    names[row+number+(road?'路':'街')]=reading+' '+i+(road?' LU':' JIE');
  }
}
export const pinyin=name=>Object.hasOwn(names,name)?names[name]:'';

// Local +X is the right end as seen from the front (+Z). Map +Z points south.
// Canonicalising tangents lets opposite sides of a street reuse the artwork.
export function bladeAxis(tx,tz){
  const eastWest=Math.abs(tx)>=Math.abs(tz);
  const sign=(eastWest?tx:tz)<0?-1:1;
  return {angle:Math.atan2(-tz*sign,tx*sign),eastWest};
}

// Inferred setbacks from 福临路. Negative distances mark the north
// verge. Eighth already has a photographed pair of signs.
const fuxiangPosts={174:-13,703:9,259:14,261:-9,702:11,701:10,700:7,699:-11};

export function signSites(roads,index,streetName=r=>r.n){
  const sites=[],bend=firstBend(roads);
  for(const r of roads){
    if(!r.n||r.c<=2||r.c>=8||r.len<=30)continue;
    if(cuiyiSouthProfile(r.i)?.fitted(r))continue; // surveyed traffic posts on both ends
    if(bend&&(r.i===4||r.i===580)){
      const [x,z]=r.i===4?southPlate:eastPlate;
      sites.push({x,z,name:streetName(r,x),angle:r.i===4?-.066:1.79,eastWest:r.i===4,meadows:true});
    }
    const plate=firstPlate(r)||hujingPlate(r);
    if(plate){
      const [x,z]=plate;
      sites.push({x,z,name:streetName(r,x),meadows:true,...bladeAxis(1,0)});
      if(r.i===585)continue;
    }
    const court=r.i===593?tenth:nineProfile(r.i);
    if(court?.fitted(r)){
      for(const [x,z] of courtPoles(court))
        sites.push({x,z,name:streetName(r,x),meadows:true,...bladeAxis(1,0)});
      continue;
    }
    // These villa roads cross several districts. The measured corner
    // clearances apply only where the local street naming is active.
    if(r.w===5.5&&r.n.startsWith('福华')&&r.n.endsWith('街')&&r.p.length>=3){
      function corner(k,along,offset,prefix){
        if(!r.p[k+1])return;
        const [x,z,tx,tz]=at(r,r.L[k]+along);
        const name=streetName(r,x);
        if(!name.startsWith(prefix))return;
        const X=x-tz*offset,Z=z+tx*offset;
        if(index.get(X,Z).some(([a,b,q])=>q.c<8&&seg(X,Z,a,b)[0]<q.w/2+.5))return;
        sites.push({x:X,z:Z,name,corner:true,...bladeAxis(tx,tz)});
      }
      // Keep the photographed pair and yield post on 福临十一街.
      // Move Eighth toward the kerb to clear the overhanging canopy.
      if(r.i===251)corner(1,9.1,-3.46,'福临');
      else if(r.i!==261)corner(1,r.i===174?9.1:8.5,r.i===702?-4.12:4.12,'福临');
      const d=fuxiangPosts[r.i];
      if(d)corner(2,Math.abs(d),Math.sign(d)*3.75,'福祥');
    }
    // The villa streets run five metres farther to the lane moved against the
    // wire of 学院路. They still have one blade, except 十六街 at its gate.
    const lane=r.i>=627&&r.i<=643&&r.i!==630&&r.n.startsWith('绿怡花园');
    const green=r.i!==4&&r.n.startsWith('福华')&&cquRoads.includes(r.i);
    for(const end of [false,true]){
      // C区 corners carry the green estate plates in cqu-corners.js.
      if(green&&r.p.at(end?-1:0)[0]<610)continue;
      // Tenth's east end has a blue plate beside a no-entry disc.
      if(end&&r.i===259&&streetName(r,r.p.at(-1)[0])==='福祥十街')continue;
      if(!end&&(plate||bend&&r.i===580))continue;
      // Only the no-entry disc stands on the shaded west verge.
      if(r.i===597&&!end&&isFifteenStreet(r))continue;
      placement: for(const d of [7,10,14,19]){
        if(d>r.len-7)break;
        const [cx,cz,tx,tz]=at(r,end?r.len-d:d);
        for(const side of [1,-1]){
          const offset=(r.w/2+1)*side;
          let x=cx-tz*offset,z=cz+tx*offset;
          // Keep the west blade beside the new approach, out of the gate.
          if(!end&&r.i===483&&r.n==='蝶舞九街'&&r.p[0]?.join()==='-455.5,228.4'){
            x=-451.48;z=232.13;
          }
          if(!end&&r.i===485&&r.n==='蝶舞八街'&&r.p[0]?.join()==='-455,315.9'){
            x=-451.08;z=319.62;
          }
          // Keep the east pole beside the stair to the first apartment.
          if(end&&r.i===488&&r.n==='康怡五街'&&r.p.at(-1)?.join()==='-172.2,566'){
            x=-175.72;z=569.58;
          }
          if(end&&r.i===492&&r.n==='康怡二街'&&r.p.at(-1)?.join()==='-171.1,728.6'){
            x=-175.52;z=731.58;
          }
          // 十六街 has its bracket behind the two traffic discs, clear of booth 28.
          if(!end&&r.i===630&&r.n==='绿怡花园十六街'&&r.p[1]?.join()==='227.4,-395.8'){
            x=217.34;z=-399.76;
          }
          // Keep the 青怡六街 blade on the planted nose, outside the apron.
          if(r.i===78&&end&&r.n==='青怡六街'&&r.p.at(-1).join()==='-129.3,-244.3'){
            x=-138.15;z=-235.48;
          }
          // The eastern post is part of the photographed iron bracket.
          const east17=r.i===599&&end&&isSeventeenStreet(r);
          const qi=end&&qiRoad(r);
          const lake15=end&&fifteenStreet(r);
          const meadows=lake15||qi||east17||r.i===598&&end&&isSixteenStreet(r);
          if(meadows)[x,z]=lake15?fifteenPole:qi?qiPole:east17?seventeenPole:sixteenPole;
          if(index.get(x,z).some(([a,b,q])=>q.c<8&&seg(x,z,a,b)[0]<q.w/2+.5))continue;
          const name=streetName(r,x);
          if(!sites.some(s=>s.name===name&&Math.hypot(s.x-x,s.z-z)<(lane?80:70)))
            sites.push({x,z,name,meadows,...bladeAxis(tx,tz)});
          break placement;
        }
      }
    }
  }
  return sites;
}

export function paintBlade(name,eastWest){
  const canvas=document.createElement('canvas');
  canvas.width=336;canvas.height=104;
  const ctx=canvas.getContext('2d'),reading=pinyin(name);
  const font='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  const ends=eastWest?['西W','东E']:['北N','南S'];
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#d1d8da';ctx.fillRect(0,0,336,104);
  ctx.fillStyle='#fff';ctx.fillRect(2,2,332,100);
  const blue=ctx.createLinearGradient(0,0,0,104);
  blue.addColorStop(0,'#1262ad');blue.addColorStop(1,'#034796');
  ctx.fillStyle=blue;ctx.beginPath();ctx.roundRect(5,5,326,94,6);ctx.fill();
  ctx.fillStyle='#fff';
  for(const side of [0,1]){
    const [zh,letter]=ends[side],x=side?313:23;
    ctx.font='600 23px '+font;ctx.fillText(zh,x,37);
    ctx.font='bold 20px sans-serif';ctx.fillText(letter,x,73);
    ctx.fillRect(side?293:41,17,2,70);
  }
  const size=Math.min(reading?51:62,234/name.length);
  ctx.font='700 '+size+'px '+font;
  const spacing=Math.min(69,239/name.length);
  if(/[0-9]/.test(name))ctx.fillText(name,168,54,236);
  else [...name].forEach((ch,i)=>ctx.fillText(ch,168+(i-(name.length-1)/2)*spacing,reading?42:56,spacing));
  if(reading){
    ctx.font='bold 19px sans-serif';ctx.fillText(reading,168,81,236);
  }
  return canvas;
}

export function bladeGeometry(){
  // Both faces use the same upright name. On the reverse, exchange
  // only the two compass labels. Keep the border and dividers in place.
  const positions=[],uv=[],indices=[];
  function vertex(x,y,face,u=x,v=y){
    positions.push((x/336-.5)*1.75,(y/104-.5)*.54,face*.023);
    uv.push(u/336,v/104);
  }
  function quad(){
    const i=positions.length/3;
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function panel(face,l,r,b,t,shift=0){
    quad();
    for(const [x,y] of [[l,b],[r,b],[r,t],[l,t]])
      vertex(face>0?x:336-x,y,face,x+shift,y);
  }
  panel(1,0,336,0,104);
  panel(-1,0,336,0,16);
  panel(-1,0,336,88,104);
  panel(-1,0,8,16,88);
  panel(-1,8,38,16,88,290);
  panel(-1,38,298,16,88);
  panel(-1,298,328,16,88,-290);
  panel(-1,328,336,16,88);
  const rim=[[0,0],[336,0],[336,104],[0,104]];
  for(let i=0;i<4;i++){
    quad();
    const a=rim[i],b=rim[(i+1)%4];
    for(const [p,f] of [[a,1],[a,-1],[b,-1],[b,1]])vertex(...p,f,.5,.5);
  }
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  return blade;
}

export function streetSigns(scene,roads,index,streetName,compact=false){
  const sites=signSites(roads,index,streetName).filter(s=>!s.meadows&&!(roads[620]?.lakeDrive&&driveSign(s))),materials=new Map(),blade=bladeGeometry();
  const group=new T.Group(),matrix=new T.Matrix4();
  // A flared foot, two collars and a tapered post in one shared profile.
  const profile=[[.092,0],[.092,.07],[.067,.09],[.055,.42],[.062,.43],[.062,.47],
    [.041,.49],[.035,2.31],[.054,2.32],[.054,2.37],[.04,2.39],[.04,2.46]];
  const poles=new T.InstancedMesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),8),
    new T.MeshStandardMaterial({color:0x9aa1a3,metalness:.6,roughness:.4}),sites.length);
  poles.count=0;poles.castShadow=true;poles.matrixAutoUpdate=false;group.matrixAutoUpdate=false;scene.add(group,poles);
  function material({name,eastWest}){
    const key=name+(eastWest?'EW':'NS');
    if(!materials.has(key)){
      const map=new T.CanvasTexture(paintBlade(name,eastWest));
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      map.onUpdate=function(){if(this.image){this.image.width=this.image.height=1}this.onUpdate=null};
      materials.set(key,new T.MeshStandardMaterial({map,roughness:.45,emissiveMap:map,emissive:0x333333}));
    }
    return materials.get(key);
  }
  // Allow a short return trip without repainting full-quality plates.
  const used=new Set();
  let sx=Infinity,sz=Infinity;
  return (x,z)=>{
    if((x-sx)**2+(z-sz)**2<400)return;
    sx=x;sz=z;group.clear();poles.count=0;
    // Keep the canvas and GPU texture only while a nearby sign needs them.
    // Both ends of a street can share one material.
    used.clear();
    for(const s of sites){
      const d2=(s.x-x)**2+(s.z-z)**2;
      // Only the nearest villa junctions are visible between terraces.
      if(d2>=(s.corner?76**2:130**2)){
        if(compact||d2>=180**2)s.mesh=null;
        else if(s.mesh)used.add(s.mesh.material);
        continue;
      }
      const y=ground(s.x,s.z);
      poles.setMatrixAt(poles.count++,matrix.makeTranslation(s.x,y,s.z));
      if(!s.mesh){
        const m=s.mesh=new T.Mesh(blade,material(s));
        m.position.set(s.x,y+2.68,s.z);m.rotation.y=s.angle;
        m.updateMatrix();m.matrixAutoUpdate=false;
      }
      s.mesh.castShadow=d2<48**2;
      group.add(s.mesh);
      used.add(s.mesh.material);
    }
    for(const [key,m] of materials){
      if(used.has(m))continue;
      materials.delete(key);
      m.map.dispose();
      if(m.map.image)m.map.image.width=m.map.image.height=1;
      m.dispose();
    }
    poles.instanceMatrix.clearUpdateRanges();
    poles.instanceMatrix.addUpdateRange(0,poles.count*16);
    poles.instanceMatrix.needsUpdate=true;
    poles.computeBoundingSphere();
  };
}
