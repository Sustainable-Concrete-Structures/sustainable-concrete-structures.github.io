importScripts('../sensor-placement/engine.js?v=platform-review-1','core.js?v=platform-review-1');
self.onmessage=e=>{
  try{const result=EDMFCore.analyse(e.data.data,e.data.options,progress=>self.postMessage({progress}));
    self.postMessage({result});}
  catch(error){self.postMessage({error:error.message||String(error)});}
};
