'use strict';
importScripts('engine.js?v=platform-review-1');
self.onmessage = event => {
  try {
    let lastUpdate=0;
    const result=SensorPlacementEngine.analyse(event.data.data,event.data.options,p=>{
      const now=performance.now();
      if(now-lastUpdate>80||p.done===p.total){lastUpdate=now;self.postMessage({kind:'progress',...p});}
    });
    self.postMessage({kind:'result',result});
  } catch(error) { self.postMessage({kind:'error',message:error.message||String(error)}); }
};
