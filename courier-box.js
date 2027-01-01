// The insulated box behind a courier, over the scooter's tail. About one
// rider in five has one, which is an assumed share. Plain colours, no name.
import * as T from './lib/three.module.min.js';
import {merge} from './models.js';

const colours=['#e3a80f','#1f7fc4','#e3a80f','#d9dcdb'];
export const courier=i=>i%5===2;

export function courierBoxes(n){
  const at=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),box=(x,y,z)=>new T.BoxGeometry(x,y,z);
  const parts=[
    [box(.43,.37,.40),at(0,1.02,-.60),'#ffffff'],
    // Lid with a lip, its seam, the reflective bands and the carrier below.
    [box(.45,.055,.42),at(0,1.225,-.60),'#e8e8e8'],
    [box(.436,.008,.406),at(0,1.192,-.60),'#181a1b'],
    [box(.436,.03,.406),at(0,.90,-.60),'#c9ccc9'],
    [box(.30,.02,.44),at(0,.825,-.56),'#1a1c1e'],
    [box(.05,.05,.012),at(0,1.19,-.806),'#3a3d3f']
  ];
  for(const s of [-1,1])parts.push([box(.022,.16,.022),at(s*.11,.745,-.55),'#1a1c1e']);
  const g=merge(parts);
  const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),n);
  mesh.name='Courier boxes';
  const tint=new T.Color();
  return {mesh,put(i,rider,matrix){
    mesh.setMatrixAt(i,matrix);
    mesh.setColorAt(i,tint.set(colours[rider%colours.length]));
  },draw(count){
    mesh.count=count;mesh.visible=count>0;
    if(!count)return;
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }};
}
