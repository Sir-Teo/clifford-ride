// What the street is made of: how often each body, colour and plate turns
// up. docs/vehicles.md says which shares were counted and which assumed.

// The bodies in models/cars.json, in order. The electric ones have no
// grille and always carry the green plate.
export const bodies=['sedan','suv','hatch','mpv','compact','wagon','offroad','coupe'];
export const electric=[false,false,true,false,true,true,false,true];

// Of 29 parked cars, 16 are saloons, ten are SUVs or crossovers, two are
// people carriers and one is a hatchback.
export const parkedMix=[0,1,5,0,7,0,3,0,1,5,0,6,0,7,0,1,5,0,2,0,1,0,7,0,5,3,0,1,6];

// Traffic is a smaller draw from the same street with every body in it.
export const trafficMix=[0,1,5,0,7,3,0,1,5,0,6,2,0,4,0,7,1,5,0,1,0,3,5,7,0,6];

const colours=[[.18,'#f4f4f2'],[.36,'#eceae4'],[.56,'#1b1c1f'],[.66,'#c4c8cc'],[.76,'#565a60'],
  [.86,'#7d1f1f'],[.93,'#8d7558'],[.98,'#2c4f7c'],[1,'#a9c6bc']];
// u runs evenly from 0 to 1.
export const carColour=u=>(colours.find(c=>u<c[0])??colours[8])[1];

// A car in exactly this yellow is a taxi and shows its roof lamp.
export const taxiPaint='.9,.57,.02';
export const taxi=taxiPaint.split(',').map(Number);
// An electric saloon in traffic.
export const taxis=[8];

// The sheet has four columns of plates and the last is green. A few of
// the petrol bodies are plug-in hybrids and share it.
export function plateNumber(no,ev){
  const row=no>>2,col=no%4;
  return 4*row+(ev?3:col===3&&row%4?row%3:col);
}
export const greenPlate=(no,ev)=>plateNumber(no,ev)%4===3;
export const plateShader=`float plateNumber(float no,float ev){
  float row=floor(no/4.),col=mod(no,4.);
  if(ev>.5)col=3.;else if(col>2.5&&mod(row,4.)>.5)col=mod(row,3.);
  return 4.*row+col;
}`;
