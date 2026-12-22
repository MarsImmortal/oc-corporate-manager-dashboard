const transient=new Set([408,429,500,502,503,504]);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Only use this for GETs. A lost write response must be reconciled from stored state.
export async function retryRead(request,{attempts=4,wait=sleep,now=Date.now}={}){
  for(let attempt=0;attempt<attempts;attempt++){
    let response;
    try{response=await request();}catch(error){if(attempt===attempts-1)throw error;}
    if(response&&!transient.has(response.status))return response;
    if(attempt===attempts-1)return response;
    const header=response?.headers.get('retry-after'),seconds=header===null||header===undefined?NaN:Number(header);
    const retryAfter=Number.isFinite(seconds)?seconds*1000:Date.parse(header||'')-now();
    const delay=Math.min(30000,Math.max([1000,3000,10000][Math.min(attempt,2)],Number.isFinite(retryAfter)?retryAfter:0));
    await response?.body?.cancel();await wait(delay);
  }
  throw Error('At least one read attempt is required');
}
