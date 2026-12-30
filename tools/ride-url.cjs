// Give each caller its own URL so it can change the query and bookmark.
// Only the garden bakers take a positional URL. Other tools take paths.
module.exports=function rideURL(args=[],env=process.env){
  const explicit=args.find(arg=>arg&&!arg.startsWith('-'));
  return new URL(explicit||env.RIDE_URL||'http://127.0.0.1:8791/');
};
