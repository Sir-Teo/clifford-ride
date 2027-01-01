// Guangzhou time, the sun over the estate and the three lights that the
// game can show. China keeps UTC+8 all year, so no time zone data is needed.
const rad=Math.PI/180,lat=22.9652*rad,lng=113.323;

export function guangzhouTime(ms=Date.now()){
  const d=new Date(ms+8*3600e3),start=Date.UTC(d.getUTCFullYear(),0,0);
  return {ms,year:d.getUTCFullYear(),month:d.getUTCMonth(),date:d.getUTCDate(),weekday:d.getUTCDay(),
    hour:d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600,
    day:Math.floor((d.getTime()-start)/864e5)};
}
export const weekend=t=>t.weekday===0||t.weekday===6;

// NOAA's short series, within about a minute of the published tables.
function orbit(day){
  const g=2*Math.PI/365*(day-1+.5);
  const late=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const tilt=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  return {late,tilt};
}
export function sunTimes(day){
  const {late,tilt}=orbit(day);
  const half=Math.acos(Math.cos(90.833*rad)/(Math.cos(lat)*Math.cos(tilt))-Math.tan(lat)*Math.tan(tilt))/rad;
  const noon=(720-4*lng-late)/60+8;
  return {rise:noon-half/15,noon,set:noon+half/15};
}
// Azimuth clockwise from north and elevation, both in degrees.
export function sunAt({day,hour}){
  const {late,tilt}=orbit(day);
  const h=((hour-8)*60+4*lng+late)/4-180,H=h*rad;
  const up=Math.asin(Math.sin(lat)*Math.sin(tilt)+Math.cos(lat)*Math.cos(tilt)*Math.cos(H));
  const az=Math.atan2(-Math.sin(H),Math.tan(tilt)*Math.cos(lat)-Math.sin(lat)*Math.cos(H));
  return {az:(az/rad+360)%360,el:up/rad};
}
// 0 day, 1 the hour around sunset, 2 night.
export function lightAt(t){
  const {rise,set}=sunTimes(t.day);
  if(t.hour<rise-.15||t.hour>=set+.35)return 2;
  return t.hour>=set-.75?1:0;
}

// A chosen light keeps today's date and holds the hour that suits it:
// arrival at school, the walk home and the evening on the squares.
export const chosenHours=[7.7,17.4,20];
export function livingClock({now=()=>Date.now(),choice=0}={}){
  let live=false,pick=choice,since=now();
  return {
    get live(){return live},
    follow(){live=true},
    choose(i){live=false;pick=i;since=now()},
    read(){
      const t=guangzhouTime(now());
      if(live)return t;
      // Let the minutes run so that buses still come and go.
      t.hour=chosenHours[pick]+Math.min(25,(now()-since)/6e4)/60;
      return t;
    }
  };
}
export const clockText=h=>{
  const m=Math.floor(((h%24)+24)%24*60+1e-6);
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
};
