// 鸿福路 at the triple menu, east of the barbecue canopies.
// The pair stand either side of the centre, facing the display.
export function menuReaders(D,add){
  if(!D?.suitesSite)return;
  for(const [x,z,h,top,size] of [[396.77,-621.13,2.84,'#46858b',.98],[397.71,-621.22,-2.86,'#d37753',.94]])
    add('menuReaders',{x,z,h,speed:0,day:true,dry:true},top,size);
}
