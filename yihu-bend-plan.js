// The small louvred building beside 1座. Both the white-tile enclosure
// and the planted strip are on the inside of the estate boundary.
export const east=120.42,north=905.65,west=111.67,south=927.45;
export const bendRing=[[west,north],[west,south],[east,south],[east,north]];
export const bendRoof=ground=>{
  const base=ground(east,916.55)+.31;
  return {p:bendRing,lo:base-.85,top:base+7.54,floors:2,st:4,name:''};
};
export const enclosure=[[116.22,877.85],[116.67,888.2],[116.99,894.7],
  [117.96,901.18],[112.56,901.98],[112.56,north]];
export const approach=[[121.64,920.45],[124.45,920],[127.19,918.89],[131.68,914.8]];

export function atBend(D){
  return !!(D.yihuBend&&D.buildings[1124]?.[3]==='1座'&&
    D.roads[19]?.[4]==='倚湖路'&&D.roads[5]?.[4]==='环湖南路');
}

export function bendClear({x,z,k}){
  if(k>2||x<105||x>134||z<864||z>934)return false;
  return z<=877.85?x<124.3:
    z<=904?x<119.5+Math.max(0,z-897)*.49:
    x<Math.min(133.5,124.4+(z-904)*.85);
}
export function bendCut(x,z,i){
  if(i===19)return z<878.5||x<132.4&&x>128.2&&z>912.8&&z<917.27||
    z>902.21&&z<904.35&&x<123;
  if(i===622)return z>865.55||x>=116.7&&z>863;
  return i===5&&x<127;
}
export function bendLift(x,z){
  if(x<102||x>135||z<859||z>929)return 0;
  if(x>=105.4&&x<=127&&z>=865.6&&z<=874.6||
    x>=116.75&&x<=124.35&&z>=863&&z<865.6||
    x>=118.73&&x<=124.23&&z>874.6&&z<=878.4)return .192;
  if(z>=874.6&&z<882.2&&x>=107.25&&x<116.15)return .101;
  if(x<111||z<902)return 0;
  if(z>=904.2&&x>=120.33&&x<121.96&&z<927.6||
    z>=904.19&&z<north&&x>=111.54&&x<120.5||
    z>=902.02&&z<=904.58&&x>=116.32&&x<=122.43&&Math.abs(z-903.7+(x-118)*.115)<.69)return .104;
  for(let i=1;i<approach.length;i++){
    const [a,b]=approach[i-1],[c,d]=approach[i];
    const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
    if(Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<1.05)return .11;
  }
  return 0;
}
