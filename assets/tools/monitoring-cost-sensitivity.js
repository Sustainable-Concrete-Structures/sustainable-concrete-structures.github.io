/* Pre-posterior decision costs stay fixed while the price of monitoring varies. */
window.MonitoringCostSensitivity = (() => {
  'use strict';
  const get = id => document.getElementById(id);
  const chart = get('cost-chart');
  const probe = get('cost-probe');
  const colors = ['#00635a', '#834514'];
  const svgNS = 'http://www.w3.org/2000/svg';
  let plans = [];
  let currency = 'EUR';
  let maximum = 1;
  let followsQuote = true;
  let width = 0;
  const formatTick = new Intl.NumberFormat('en', {notation:'compact', maximumSignificantDigits:3});
  let formatPrice;

  function svg(tag, attrs, content) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (content !== undefined) node.textContent = content;
    return node;
  }
  function niceStep(value) {
    const power = 10 ** Math.floor(Math.log10(value));
    const multiple = [1,2,2.5,5,10].find(n => n * power >= value) || 10;
    return multiple * power;
  }
  function net(plan, price) {
    const value = plan.gross - price;
    const tolerance = 4 * Number.EPSILON * Math.max(plan.gross, price);
    return Math.abs(value) <= tolerance ? 0 : value;
  }
  function money(value) {
    return formatPrice.format(Math.abs(value) < 0.005 ? 0 : value);
  }
  function updateReadout() {
    const cost = Number(probe.value);
    const values = plans.map(p => p.name + ' ' + money(net(p,cost)));
    get('cost-readout').textContent = 'At a monitoring cost of ' + money(cost) + ', net VoI is ' +
      (plans.length === 1 ? money(net(plans[0], cost)) : values.join(' · ')) + '.';
    probe.setAttribute('aria-valuetext', money(cost));
  }
  function draw() {
    if (!plans.length || chart.clientWidth === 0) return;
    width = Math.max(250, chart.clientWidth);
    const height = width < 450 ? 276 : 315;
    const left = width < 450 ? 48 : 68;
    const right = width - 16;
    const top = 34;
    const bottom = height - 47;
    const maxGross = Math.max(...plans.map(p => p.gross));
    const minGross = Math.min(...plans.map(p => p.gross));
    const yStep = niceStep((maxGross - minGross + maximum) / 5);
    const yMin = Math.min(-yStep, Math.floor((minGross-maximum) / yStep) * yStep);
    const yMax = Math.max(yStep, Math.ceil(maxGross / yStep) * yStep);
    const x = c => left + c / maximum * (right-left);
    const y = v => bottom - (v-yMin) / (yMax-yMin) * (bottom-top);
    const line = (x1,y1,x2,y2,attrs) => svg('line',{x1,y1,x2,y2,...attrs});
    const label = (x,y,text,anchor='middle') => svg('text',{x,y,'text-anchor':anchor,fill:'#32484d'},text);
    chart.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    chart.setAttribute('height', height);
    chart.replaceChildren(
      svg('title',{id:'cost-chart-title'},'Net value of information against monitoring cost'),
      svg('desc',{id:'cost-chart-description'},plans.map(p => p.name+' breaks even at '+money(p.gross)+'.').join(' ')+' Filled circles mark the entered prices; diamonds mark zero net value.'),
      label(left,19,'Net VoI (' + currency + ')','start'),
      label((left+right)/2,height-6,'Monitoring cost (' + currency + ')')
    );
    const nY = Math.round((yMax-yMin)/yStep);
    for (let i=0; i<=nY; i++) {
      const value = yMin+i*yStep;
      chart.append(line(left,y(value),right,y(value),{stroke:'#d9e2e0'}),label(left-5,y(value)+4,formatTick.format(value),'end'));
    }
    const xStep = niceStep(maximum / (width<450 ? 4 : 6));
    for (let i=0; i<=Math.floor(maximum/xStep+1e-9); i++) {
      const tick = Math.min(maximum,i*xStep);
      chart.append(line(x(tick),bottom,x(tick),bottom+4,{stroke:'#617578'}),
        label(x(tick),bottom+19,formatTick.format(tick),tick===maximum?'end':'middle'));
    }
    chart.append(line(left,top,left,bottom,{stroke:'#617578'}),line(left,bottom,right,bottom,{stroke:'#617578'}),
      line(left,y(0),right,y(0),{stroke:'#52696b','stroke-width':1.6}));
    const selected = Number(probe.value);
    chart.append(line(x(selected),top,x(selected),bottom,{stroke:'#708386','stroke-dasharray':'2 5'}));
    plans.forEach((p,i) => {
      const color=colors[i];
      const stroke={'stroke':color,'stroke-width':3};
      if (i) stroke['stroke-dasharray']='8 5';
      chart.append(line(x(0),y(p.gross),right,y(net(p,maximum)),stroke));
      const zx=x(p.gross), zy=y(0), r=i?4:6;
      const zero = svg('polygon',{points:[[zx,zy-r],[zx+r,zy],[zx,zy+r],[zx-r,zy]].map(v=>v.join(',')).join(' '),fill:'white',stroke:color,'stroke-width':2});
      zero.append(svg('title',{},p.name+' breaks even at '+money(p.gross)));
      const quote=svg('circle',{cx:x(p.price),cy:y(net(p,p.price)),r:i?3:4.5,fill:color,stroke:'white','stroke-width':1});
      quote.append(svg('title',{},p.name+' at the entered cost of '+money(p.price)+': '+money(net(p,p.price))+' net VoI'));
      chart.append(zero,quote);
    });
  }
  function inspect(cost) {
    followsQuote=false;
    probe.value=String(cost);
    draw();
    updateReadout();
  }
  probe.addEventListener('input', () => inspect(Number(probe.value)));
  function downloadFile(filename, content, type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const link=document.createElement('a');
    link.href=url; link.download=filename; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  get('cost-export-plot').addEventListener('click', () => {
    const plot=chart.cloneNode(true);
    const height=Number(chart.getAttribute('height'));
    const footerHeight=24+plans.length*37;
    plot.setAttribute('viewBox','0 0 '+width+' '+(height+footerHeight));
    plot.setAttribute('width',width);
    plot.setAttribute('height',height+footerHeight);
    plot.setAttribute('font-family','Arial, sans-serif');
    plot.setAttribute('font-size','12');
    plot.insertBefore(svg('rect',{x:0,y:0,width,height:height+footerHeight,fill:'white'}),plot.firstChild);
    plans.forEach((p,i)=>{
      const top=height+19+i*37;
      plot.append(svg('line',{x1:9,y1:top-4,x2:34,y2:top-4,stroke:colors[i],'stroke-width':3,'stroke-dasharray':i?'8 5':'none'}));
      plot.append(svg('text',{x:41,y:top,fill:'#193438'},p.name+' · break-even '+money(p.gross)));
      plot.append(svg('text',{x:41,y:top+16,fill:'#465c5e'},'Entered cost '+money(p.price)+' · net VoI '+money(net(p,p.price))));
    });
    downloadFile('monitoring-cost-sensitivity.svg',new XMLSerializer().serializeToString(plot),'image/svg+xml;charset=utf-8');
  });
  get('cost-export').addEventListener('click', () => {
    const costs=new Set([0,maximum,Number(probe.value),...plans.flatMap(p=>[p.price,p.gross])]);
    for(let i=1;i<50;i++) costs.add(maximum*i/50);
    const rows=[['currency','monitoring_cost',...plans.map(p=>p.name+'_net_VoI')]];
    for (const c of [...costs].sort((a,b)=>a-b)) rows.push([currency,c,...plans.map(p=>net(p,c))]);
    const csv = rows.map(row => row.map(cell => typeof cell === 'number' ? Number(cell.toPrecision(15)) : cell).join(',')).join('\r\n');
    downloadFile('monitoring-cost-sensitivity.csv',csv+'\r\n','text/csv;charset=utf-8');
  });
  const resetButton = document.querySelector('#assumptions button[type=reset]');
  resetButton.addEventListener('click', () => {followsQuote=true;});
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    if (chart.clientWidth>0 && Math.abs(chart.clientWidth-width)>1) draw();
  }).observe(chart);

  return {update(newPlans, newCurrency) {
    plans=newPlans;
    currency=newCurrency;
    formatPrice=new Intl.NumberFormat('en',{style:'currency',currency,minimumFractionDigits:0,maximumFractionDigits:2});
    const extent=Math.max(...plans.flatMap(p=>[p.price,p.gross]));
    const target=extent>0?Math.max(0.01,extent*1.18):1;
    const step=niceStep(target/5);
    maximum=Math.ceil(target/step)*step;
    const previous=Number(probe.value);
    probe.max=String(maximum);
    probe.value=String(followsQuote?plans[0].price:Math.min(previous,maximum));
    const legend=get('cost-legend'), thresholds=get('cost-thresholds');
    legend.replaceChildren(); thresholds.replaceChildren();
    plans.forEach((p,i)=>{
      const key=document.createElement('span');
      key.className='key';
      const swatch=document.createElement('span');
      swatch.className='swatch'+(i?' swatch-b':'');
      swatch.setAttribute('aria-hidden','true');
      key.append(swatch,p.name);
      legend.append(key);
      const button=document.createElement('button');
      button.type='button';
      button.textContent=(plans.length>1?p.name+' · ':'')+'Break-even '+money(p.gross);
      button.addEventListener('click',()=>inspect(p.gross));
      thresholds.append(button);
    });
    const markers=document.createElement('span');
    markers.className='help';
    markers.textContent='◇ Break-even　● Entered monitoring cost';
    legend.append(markers);
    draw(); updateReadout();
  }};
})();
