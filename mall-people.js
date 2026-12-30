import {circuit} from './campus-life.js';

// The Baidu views in docs/wonderland-food.md locate the doors and stop.
// The visits and walking speeds are inferred, independent of bus service.
export function mallPeople(D,add){
  if(!D?.suitesSite)return;
  // Stay inside the stone balls at gate 5, west of the vehicle entrance.
  for(const [start,top,s] of [[2,'#ca6652',.97],[10,'#3b7586',.92]])
    add('foodStreet',{...circuit(300,-616,5,1.05,1.12,start),dodge:.39,lift:.098},top,s);
  // In front of the seats, looking east along the westbound approach.
  for(const [x,h,top] of [[381.18,.36,'#ad4761'],[383.23,1.09,'#547d66']])
    add('mallStop',{x,z:-619.27,h,speed:0,lift:.098,day:true},top,.96);
  // Companions under the tallest illuminated flower on the north court.
  for(const [r,top,s] of [[5,'#e2a841',.97],[5.96,'#5690ad',1]])
    add('flowerCourt',{...circuit(451,-954,0,r,.21*r,1.47*r),lift:.07,dodge:.32},top,s);
  // Compare the dishes at Wuu’s west cabinet, leaving the doorway free.
  for(const [x,z,h,top,s] of [[326.17,-619.39,2.43,'#de9b4a',.97],[327.04,-619.52,-2.68,'#407880',.88]])
    add('wuuCase',{x,z,h,speed:0,lift:.098,day:true,dry:true},top,s,true);
}
