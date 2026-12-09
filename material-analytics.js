(function(){
  const key='blacksmith-internal-items-v1',orderKey='blacksmith-ready-orders-v1';
  function data(){return JSON.parse(localStorage.getItem(key)||'{}');}
  function sourceOrders(order){
    if(!order.analyticsSourceOrders?.length)return [order];
    return order.analyticsSourceOrders.map(source=>({...source,workStatus:order.workStatus,
      processingStartedAt:source.processingStartedAt||order.processingStartedAt,
      completedAt:source.completedAt||order.completedAt}));
  }
  function usageEvent(order,existing){
    const craftingDate=order.processingStartedAt||order.processedAt||order.craftingCompletedAt;
    const historical=order.historicalImport===true;
    const historyDate=historical?window.blacksmithPaymentReportDate(order):null;
    if(existing){
      const date=craftingDate||historyDate;
      return existing.dateBasis!=='crafting'&&date&&(!existing.date||historical)
        ?{...existing,date,dateBasis:craftingDate?'crafting':'historical'}:existing;
    }
    const result=window.blacksmithOrderMaterials(order,{allowPartial:historical});
    const parsed=window.blacksmithAnalyticsItems?.(order);
    const event={
      orderId:order.id,name:order.name,
      count:historical&&parsed?parsed.items.reduce((sum,item)=>sum+item.quantity,0):order.count||0,
      date:craftingDate||historyDate||order.completedAt||(order.workStatus==='processing'?new Date().toISOString():null),
      dateBasis:craftingDate?'crafting':historyDate?'historical':order.completedAt?'archive':order.workStatus==='processing'?'observed':'unknown',
      ...(historical?{historicalImport:true}:{}),
      materials:result.materials,missingRecipes:result.missing,
      ...(parsed?{items:parsed.items,itemParseErrors:parsed.missing,itemsBasis:historical?'historical':'processing'}:{})
    };
    return event;
  }
  window.blacksmithRecordMaterialUsage=function(order){
    const saved=data(),events=new Map((saved.materialUsage||[]).map(event=>[event.orderId,event]));
    let changed=false;
    for(const source of sourceOrders(order)){
      const existing=events.get(source.id),event=usageEvent(source,existing);
      if(event===existing)continue;
      events.set(source.id,event);
      changed=true;
    }
    if(changed){
      saved.materialUsage=[...events.values()];
      localStorage.setItem(key,JSON.stringify(saved));
    }
    return events.get(order.id)||null;
  };
  window.blacksmithForgetMaterialUsage=function(id){const saved=data(),order=JSON.parse(localStorage.getItem(orderKey)||'[]').find(o=>o.id===id),ids=new Set([id,...(order?.analyticsSourceOrders||[]).map(o=>o.id)]);saved.materialUsage=(saved.materialUsage||[]).filter(e=>!ids.has(e.orderId));localStorage.setItem(key,JSON.stringify(saved));};
  window.blacksmithUsageDate=function(value){if(!value)return null;if(/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/.test(value))return value.slice(0,10);const date=new Date(value);if(Number.isNaN(date.getTime()))return null;const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);return ['year','month','day'].map(type=>parts.find(p=>p.type===type).value).join('-');};
  window.blacksmithPaymentReportDate=order=>[order.paidAt,order.importedOrderAt,order.completedAt].map(window.blacksmithUsageDate).find(Boolean)||null;
  window.blacksmithAnalyticsUsage=function({includeItems=false}={}){
    const saved=data(),active=JSON.parse(localStorage.getItem(orderKey)||'[]');
    const orders=[...(saved.orderHistory||[]),...active],lookup=new Map(),eligible=new Set();
    for(const order of orders){
      lookup.set(order.id,order);
      for(const source of sourceOrders(order)){
        lookup.set(source.id,source);
        if(order.historicalImport||source.historicalImport||order.workStatus==='processing'||order.completedAt)eligible.add(source.id);
      }
    }
    const events=new Map((saved.materialUsage||[])
      .filter(event=>!event.historicalImport||lookup.has(event.orderId))
      .map(event=>[event.orderId,event]));
    let failures=0;
    for(const id of eligible){
      try{events.set(id,usageEvent(lookup.get(id),events.get(id)));}
      catch(_){failures++;}
    }
    const results=[...events.values()].map(event=>{
      const date=saved.analyticsCraftingDates?.[event.orderId];
      const dated=typeof date==='string'?{...event,date,dateBasis:'crafting'}:event;
      const order=lookup.get(event.orderId);
      if(!includeItems||Array.isArray(dated.items)||!order)return dated;
      try{
        const parsed=window.blacksmithAnalyticsItems(order);
        return parsed.items.length?{...dated,items:parsed.items,itemParseErrors:parsed.missing,itemsBasis:'reconstructed'}:dated;
      }catch(_){return dated;}
    });
    return {events:results,failures};
  };
  window.blacksmithUsagePeriod=function(mode,anchor){const d=new Date(anchor+'T12:00:00Z');if(mode==='weekly')d.setUTCDate(d.getUTCDate()-d.getUTCDay());else if(/^q[1-4]$/.test(mode)){d.setUTCMonth((Number(mode[1])-1)*3,1);}else if(mode==='monthly')d.setUTCDate(1);else{const end=new Date(d);end.setUTCDate(end.getUTCDate()+1);const year=d.getUTCFullYear()-(mode==='year3'?3:1),month=d.getUTCMonth();d.setUTCFullYear(year,month,1);d.setUTCDate(Math.min(Number(anchor.slice(8)),new Date(Date.UTC(year,month+1,0)).getUTCDate()));return {start:d.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};}const start=d.toISOString().slice(0,10);if(mode==='weekly')d.setUTCDate(d.getUTCDate()+7);else d.setUTCMonth(d.getUTCMonth()+(mode[0]==='q'?3:1));return {start,end:d.toISOString().slice(0,10)};};
window.blacksmithShiftUsagePeriod=function(mode,anchor,step){const d=new Date(anchor+'T12:00:00Z');if(mode[0]==='q')d.setUTCFullYear(d.getUTCFullYear()+step);else if(mode==='weekly')d.setUTCDate(d.getUTCDate()+step*7);else if(mode==='monthly'){d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+step);}else {const month=d.getUTCMonth(),day=d.getUTCDate(),year=d.getUTCFullYear()+step*(mode==='year3'?3:1);d.setUTCFullYear(year,month,1);d.setUTCDate(Math.min(day,new Date(Date.UTC(year,month+1,0)).getUTCDate()));}return d.toISOString().slice(0,10);};
window.blacksmithUsageHeading=function(mode,period){const labels={weekly:'Week',monthly:'Month',q1:'1st Qtr',q2:'2nd Qtr',q3:'3rd Qtr',q4:'4th Qtr',year1:'1 year',year3:'3 year'};const last=new Date(period.end+'T12:00:00Z');last.setUTCDate(last.getUTCDate()-1);return labels[mode]+': '+period.start+' to '+last.toISOString().slice(0,10);};
  window.blacksmithSummarizeUsage=function(events,start,end){const materials={},selected=events.filter(e=>{const date=window.blacksmithUsageDate(e.date);return date&&date>=start&&date<end;});for(const e of selected)for(const [code,quantity]of Object.entries(e.materials||{}))materials[code]=(materials[code]||0)+quantity;return {materials,orders:selected.length,items:selected.reduce((sum,e)=>sum+e.count,0),estimatedDates:selected.filter(e=>['archive','observed','historical'].includes(e.dateBasis)).length,missingRecipes:selected.filter(e=>e.missingRecipes?.length).length};};
  const panel=document.getElementById('materialAnalyticsPanel');if(!panel)return;
  panel.innerHTML='<h2>Material Analytics</h2><p class="note">Recipe-based material usage recorded when “Processing order” is checked, including reinforcement. Imported History orders without a crafting date use the same date as Tek Revenue. Moving an order to complete or history does not count it twice. Inventory is not deducted. Quarters use the selected year; 1 year and 3 year run through the selected date. Weeks run Sunday through Saturday; reports use Central Time.</p><div class="catalog-tabs" role="group" aria-label="Usage period"><button type="button" class="catalog-tab" id="usageWeekly" aria-pressed="true">Weekly</button><button type="button" class="catalog-tab" id="usageMonthly" aria-pressed="false">Monthly</button><button type="button" class="catalog-tab" id="usageQ1" aria-pressed="false">1st Qtr</button><button type="button" class="catalog-tab" id="usageQ2" aria-pressed="false">2nd Qtr</button><button type="button" class="catalog-tab" id="usageQ3" aria-pressed="false">3rd Qtr</button><button type="button" class="catalog-tab" id="usageQ4" aria-pressed="false">4th Qtr</button><button type="button" class="catalog-tab" id="usageYear1" aria-pressed="false">1 year</button><button type="button" class="catalog-tab" id="usageYear3" aria-pressed="false">3 year</button></div><div class="row"><button type="button" class="btn btn-secondary" id="usagePrevious">Previous period</button><label for="usageDate">Report ending date (quarters use its year)<input type="date" class="form-control" id="usageDate"></label><label id="usageYearLabel" hidden>Quarter year<input type="number" min="1900" max="9998" step="1" class="form-control" id="usageYear"></label><button type="button" class="btn btn-secondary" id="usageNext">Next period</button><button type="button" class="btn btn-secondary" id="usageToday">Current period</button></div><h3 id="usagePeriodHeading"></h3><label for="usageSearch">Search materials<input type="search" class="form-control" id="usageSearch"></label><p id="usageSummary" role="status" aria-live="polite"></p><p id="usageNotice" class="note"></p><figure id="usagePie" aria-label="Material usage pie chart"></figure><div id="usageTable" class="availability-table"></div><button type="button" class="btn btn-secondary" id="usageExport">Download CSV</button><details><summary id="usageOlderTitle">Older records with missing or approximate dates</summary><p class="note">Older records are calculated from the recipes currently available. Dates from import, payment, archive, or first-tracked processing are estimates when the crafting date is missing. Undated records are excluded until you enter their crafting date.</p><div id="usageOlder"></div></details><p id="usageStatus" role="status"></p>';
  const get=id=>document.getElementById(id);let mode='weekly',report=null;
  const today=()=>window.blacksmithUsageDate(new Date().toISOString());get('usageDate').value=today();
  window.blacksmithMaterialSlices=function(materials){const entries=Object.entries(materials).filter(([,qty])=>qty>0).sort((a,b)=>b[1]-a[1]),total=entries.reduce((sum,[,qty])=>sum+qty,0);let angle=0;return entries.map(([code,quantity],index)=>{const start=angle;angle+=quantity/total*360;return {code,quantity,percent:quantity/total*100,start,end:angle,color:'hsl('+Math.round(index*137.508%360)+' 60% 43%)'};});};
  const chartStyle=document.createElement('style');chartStyle.textContent='#usagePie{margin:24px 0;padding:18px;border:1px solid var(--line);border-radius:12px}#usagePie .pie-layout{display:flex;align-items:center;gap:24px;flex-wrap:wrap}#usagePie svg{width:280px;max-width:100%;height:auto;flex-shrink:0}#usagePie .pie-legend{flex:1;min-width:min(240px,100%);display:grid;gap:6px}#usagePie .pie-key{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:7px;padding:8px;cursor:pointer}#usagePie .pie-swatch{width:14px;height:14px;display:inline-block;flex-shrink:0;border-radius:3px}#usagePie [role=button]{cursor:pointer;outline-offset:3px}#usagePie [role=button]:focus-visible,#usagePie .pie-key:focus-visible{outline:3px solid var(--accent)}#usagePie figcaption{font-size:13px;color:var(--muted);margin:10px 0}#usagePie .pie-detail{font-weight:600;min-height:1.6em;margin:12px 0;padding:12px;border:2px solid var(--line);border-radius:8px;background:var(--panel)}#usagePie .pie-key{touch-action:manipulation}';document.head.append(chartStyle);
  let clearChartSelection=()=>false;document.addEventListener('pointerdown',event=>{if(!get('usagePie').contains(event.target))clearChartSelection();});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&clearChartSelection())event.preventDefault();});get('usagePie').addEventListener('click',event=>{if(!event.target.closest('.pie-key,[role=button]'))clearChartSelection();});
  function renderPie(materials){clearChartSelection=()=>false;const figure=get('usagePie');figure.replaceChildren();const slices=window.blacksmithMaterialSlices(materials),heading=document.createElement('h3');heading.textContent='Material usage breakdown';figure.append(heading);if(!slices.length){const empty=document.createElement('p');empty.textContent='No material usage to chart for this period.';figure.append(empty);return;}
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 300');svg.setAttribute('role','group');svg.setAttribute('aria-label','Material quantities for the selected period');const legend=document.createElement('div');legend.className='pie-legend';const detail=document.createElement('p');detail.className='a11y-status';detail.setAttribute('role','status');detail.setAttribute('aria-live','polite');detail.textContent='';const segments=[],legendButtons=[];let selectedCode=null;const clear=()=>{if(selectedCode===null)return false;selectedCode=null;detail.textContent='Material selection cleared.';detail.style.borderColor='';for(const segment of segments){segment.style.opacity='1';segment.setAttribute('aria-pressed','false');}for(const key of legendButtons){key.setAttribute('aria-pressed','false');key.style.borderColor='';key.style.boxShadow='';}return true;};clearChartSelection=clear;
    for(const slice of slices){const name=BLACKSMITH.materialsKey[slice.code]||slice.code,label=name+': '+slice.quantity.toLocaleString()+' units ('+slice.percent.toFixed(1)+'%)';let shape;
      if(slices.length===1){shape=document.createElementNS(ns,'circle');shape.setAttribute('cx','150');shape.setAttribute('cy','150');shape.setAttribute('r','140');}else{const point=angle=>{const r=(angle-90)*Math.PI/180;return [150+140*Math.cos(r),150+140*Math.sin(r)];};const a=point(slice.start),b=point(slice.end);shape=document.createElementNS(ns,'path');shape.setAttribute('d','M150 150 L'+a.join(' ')+' A140 140 0 '+(slice.end-slice.start>180?1:0)+' 1 '+b.join(' ')+' Z');}
      shape.setAttribute('fill',slice.color);shape.setAttribute('stroke','var(--panel)');shape.setAttribute('stroke-width','2');shape.setAttribute('role','button');shape.setAttribute('aria-pressed','false');shape.setAttribute('tabindex','0');shape.setAttribute('aria-label',label);const title=document.createElementNS(ns,'title');title.textContent=label;shape.append(title);svg.append(shape);segments.push(shape);const button=document.createElement('button');button.type='button';button.className='pie-key';button.setAttribute('aria-label',label);button.setAttribute('aria-pressed','false');legendButtons.push(button);const swatch=document.createElement('span');swatch.className='pie-swatch';swatch.style.background=slice.color;swatch.setAttribute('aria-hidden','true');button.append(swatch,document.createTextNode(name+' · '+slice.quantity.toLocaleString()+' · '+slice.percent.toFixed(1)+'%'));const select=()=>{if(selectedCode===slice.code){clear();return;}selectedCode=slice.code;detail.textContent=label;detail.style.borderColor=slice.color;for(const segment of segments){segment.style.opacity=segment===shape?'1':'0.4';segment.setAttribute('aria-pressed',String(segment===shape));}for(const key of legendButtons){const selected=key===button;key.setAttribute('aria-pressed',String(selected));key.style.borderColor=selected?slice.color:'';key.style.boxShadow=selected?'inset 4px 0 0 '+slice.color:'';}};shape.addEventListener('click',select);shape.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});button.addEventListener('click',select);legend.append(button);
    }
    const layout=document.createElement('div');layout.className='pie-layout';layout.append(svg,legend);figure.append(detail,layout);
  }
  let displayedMaterials=[];
  function renderResults(){
    if(!report)return;
    const summary=report,query=get('usageSearch').value.trim().toLowerCase();
    const root=get('usageTable');root.replaceChildren();const rows=Object.entries(summary.materials).filter(([code])=>!query||code.toLowerCase()===query||(BLACKSMITH.materialsKey[code]||code).toLowerCase().includes(query)).sort(([a],[b])=>(BLACKSMITH.materialsKey[a]||a).localeCompare(BLACKSMITH.materialsKey[b]||b));get('usageExport').disabled=!rows.length;
    displayedMaterials=rows;
    get('usageSummary').textContent=summary.orders+' processed orders · '+summary.items+' crafted items · '+rows.length+(query?' matching':'')+(rows.length===1?' material':' materials');
    get('usagePie').hidden=Boolean(query&&!rows.length);
    renderPie(Object.fromEntries(rows));
    if(!rows.length)root.textContent=query?'No materials match your search.':'No dated material usage recorded for this period.';else{const table=document.createElement('table');table.className='table';const head=document.createElement('thead'),tr=document.createElement('tr');for(const text of ['Material','Units used']){const th=document.createElement('th');th.textContent=text;tr.append(th);}head.append(tr);table.append(head);const body=document.createElement('tbody');for(const [code,qty]of rows){const row=document.createElement('tr');for(const value of [BLACKSMITH.materialsKey[code]||code,qty.toLocaleString()]){const td=document.createElement('td');td.textContent=value;row.append(td);}body.append(row);}table.append(body);root.append(table);}
  }
  get('usageSearch').addEventListener('input',renderResults);
  function render(){get('usageYearLabel').hidden=!/^q[1-4]$/.test(mode);get('usageYear').value=(get('usageDate').value||today()).slice(0,4);let usage;try{usage=window.blacksmithAnalyticsUsage();}catch(error){get('usageStatus').textContent='Could not read analytics: '+error.message;return;}const {events,failures}=usage,period=window.blacksmithUsagePeriod(mode,get('usageDate').value||today()),summary=window.blacksmithSummarizeUsage(events,period.start,period.end);report={...period,...summary};
    for(const [id,value]of [['usageWeekly','weekly'],['usageMonthly','monthly'],['usageQ1','q1'],['usageQ2','q2'],['usageQ3','q3'],['usageQ4','q4'],['usageYear1','year1'],['usageYear3','year3']])get(id).setAttribute('aria-pressed',String(mode===value));get('usagePeriodHeading').textContent=window.blacksmithUsageHeading(mode,period);
    get('usageNotice').textContent=[summary.estimatedDates?summary.estimatedDates+' orders use estimated dates, including dates from imported History.':'',summary.missingRecipes?summary.missingRecipes+' orders have unrecognized items or missing recipes; materials for those items are excluded.':'',failures?failures+' processed orders could not be calculated.':''].filter(Boolean).join(' ');
    renderResults();
    const older=events.filter(e=>e.dateBasis!=='crafting');get('usageOlderTitle').textContent='Older records with missing or approximate dates ('+older.length+')';get('usageOlder').replaceChildren();for(const e of older){const row=document.createElement('div');row.className='history-card';const label=document.createElement('p');label.textContent=e.name+' · '+(e.date?'Approximate date: '+window.blacksmithUsageDate(e.date):'No crafting date recorded');const date=document.createElement('input');date.type='date';date.className='form-control';date.value=window.blacksmithUsageDate(e.date)||'';date.setAttribute('aria-label','Crafting date for '+e.name);const apply=document.createElement('button');apply.type='button';apply.className='btn btn-secondary';apply.textContent='Save crafting date';apply.addEventListener('click',()=>{if(!date.value)return;const saved=data();saved.analyticsCraftingDates={...saved.analyticsCraftingDates,[e.orderId]:date.value};localStorage.setItem(key,JSON.stringify(saved));render();window.blacksmithNotify('Crafting date saved for analytics.');});row.append(label,date,apply);get('usageOlder').append(row);}
  }
  get('usageYear').addEventListener('change',()=>{const year=Number(get('usageYear').value);if(Number.isInteger(year)&&year>=1900&&year<=9998){get('usageDate').value=String(year)+'-01-01';render();}});
  for(const [id,value]of [['usageWeekly','weekly'],['usageMonthly','monthly'],['usageQ1','q1'],['usageQ2','q2'],['usageQ3','q3'],['usageQ4','q4'],['usageYear1','year1'],['usageYear3','year3']])get(id).addEventListener('click',()=>{mode=value;render();});get('usageDate').addEventListener('change',render);get('usageToday').addEventListener('click',()=>{get('usageDate').value=today();render();});
  for(const [id,step]of [['usagePrevious',-1],['usageNext',1]])get(id).addEventListener('click',()=>{get('usageDate').value=window.blacksmithShiftUsagePeriod(mode,get('usageDate').value||today(),step);render();});
  get('usageExport').addEventListener('click',()=>{if(!report)return;const rows=[['Period start','Period end (exclusive)','Material','Units used'],...displayedMaterials.map(([code,qty])=>[report.start,report.end,BLACKSMITH.materialsKey[code]||code,qty])];const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='blacksmith-materials-'+mode+'-'+report.start+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);window.blacksmithNotify('Material report downloaded.');});
  window.addEventListener('hashchange',()=>{if(['#analytics','#material-analytics'].includes(location.hash))render();});window.addEventListener('blacksmith-order-updated',render);if(['#analytics','#material-analytics'].includes(location.hash))render();
})();
