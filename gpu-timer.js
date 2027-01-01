// GPU time of whole frames, where the browser offers timer queries. Safari
// and Firefox do not by default. Every caller must manage without a reading.
export function gpuTimer(gl){
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const free=[],busy=[];
  let open=null,total=0,count=0,last=null;
  function poll(){
    while(busy.length){
      const q=busy[0];
      if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break;
      // A clock change in between makes every pending reading worthless.
      const broken=gl.getParameter(ext.GPU_DISJOINT_EXT);
      if(!broken){
        last=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
        if(last>0){total+=last;count++}
      }
      free.push(busy.shift());
    }
  }
  return {
    available:!!ext,
    get last(){return last},
    begin(){
      if(!ext||open)return;
      poll();
      if(busy.length>=6)return;
      open=free.pop()??gl.createQuery();
      gl.beginQuery(ext.TIME_ELAPSED_EXT,open);
    },
    end(){
      if(!open)return;
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      busy.push(open);open=null;
    },
    // Mean in milliseconds since the previous call, or null.
    take(){
      if(ext)poll();
      const mean=count?total/count:null;
      total=count=0;
      return mean;
    }
  };
}
