(()=>{
 const PREF='blacksmith-internal-items-v1',ORDERS='blacksmith-ready-orders-v1';
 const groups={regular:'Regular Saddles',platform:'Platform Saddles',teksaddles:'Tek Saddles',tier1:'Equipment',tier2:'Tier 2',cursed1:'Cursed Tier 1',cursed2:'Cursed Tier 2'};
 window.blacksmithAnalyticsItems=function(order){const selects=[...document.querySelectorAll('select[data-group]')],norm=s=>s.toLowerCase().replace(/[–—|:_]/g,' ').replace(/\s+/g,' ').trim(),entries=selects.map((s,key)=>({key,group:s.dataset.group,aliases:[norm(s.dataset.name),norm(s.dataset.name.split('|').pop())]})),parsed=window.parsePastedBlacksmithOrders(order.items||'',entries);return {items:[...parsed.totals].map(([key,quantity])=>{const s=selects[key];return {id:s.dataset.group+'|'+s.dataset.name,name:s.dataset.name.split('|').pop(),category:groups[s.dataset.group]||s.dataset.group,quantity};}),missing:parsed.errors};};
 window.blacksmithSummarizeItems=function(events,start,end){const selected=events.filter(e=>{const day=window.blacksmithUsageDate(e.date);return start===null||day&&day>=start&&day<end;}),totals=new Map();let units=0,included=0;for(const event of selected){if(!Array.isArray(event.items))continue;included++;const seen=new Set();for(const item of event.items){if(!item||typeof item.id!=='string'||!Number.isSafeInteger(item.quantity)||item.quantity<=0)continue;let row=totals.get(item.id);if(!row){row={id:item.id,name:item.name,category:item.category,quantity:0,orders:0};totals.set(item.id,row);}row.quantity+=item.quantity;units+=item.quantity;if(!seen.has(item.id)){row.orders++;seen.add(item.id);}}}const rows=[...totals.values()].sort((a,b)=>b.quantity-a.quantity||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));return {rows,top:rows.slice(0,25),units,orders:included,missing:selected.filter(e=>!Array.isArray(e.items)).length,reconstructed:selected.filter(e=>e.itemsBasis==='reconstructed').length,unknown:selected.filter(e=>e.itemParseErrors?.length).length,undated:selected.filter(e=>!window.blacksmithUsageDate(e.date)).length};};
 const itemSection=row=>/^(regular|platform|teksaddles)\|/.test(row.id)&&!row.id.endsWith('|Skiff')?'Saddles':'Equipment';
 window.blacksmithItemAnalyticsSection=itemSection;
 const panel=document.getElementById('itemAnalyticsPanel');if(!panel)return;panel.innerHTML='<h2>Item Analytics</h2><div class="catalog-tabs" id="itemCategories" role="group" aria-label="Item analytics category"></div><p class="note">Top 25 items by quantity processed overall or within a catalog category. Uses the same processing records as Material Analytics, including imported History orders. Imports without a crafting date use the date from Tek Revenue. Queued orders are excluded; completing or combining orders does not count them twice. Quarters use the selected year; 1 year and 3 year run through the selected date. Weeks run Sunday through Saturday; dates use Central Time.</p><div class="catalog-tabs" role="group" aria-label="Item analytics period"><button class="catalog-tab" type="button" id="itemWeekly" aria-pressed="true">Weekly</button><button class="catalog-tab" type="button" id="itemMonthly" aria-pressed="false">Monthly</button><button class="catalog-tab" type="button" id="itemQ1" aria-pressed="false">1st Qtr</button><button class="catalog-tab" type="button" id="itemQ2" aria-pressed="false">2nd Qtr</button><button class="catalog-tab" type="button" id="itemQ3" aria-pressed="false">3rd Qtr</button><button class="catalog-tab" type="button" id="itemQ4" aria-pressed="false">4th Qtr</button><button class="catalog-tab" type="button" id="itemYear1" aria-pressed="false">1 year</button><button class="catalog-tab" type="button" id="itemYear3" aria-pressed="false">3 year</button><button class="catalog-tab" type="button" id="itemAll" aria-pressed="false">All time</button></div><div class="row" id="itemPeriodControls"><button class="btn btn-secondary" type="button" id="itemPrevious">Previous period</button><label for="itemDate">Report ending date (quarters use its year)<input class="form-control" type="date" id="itemDate"></label><label id="itemYearLabel" hidden>Quarter year<input type="number" min="1900" max="9998" step="1" class="form-control" id="itemYear"></label><button class="btn btn-secondary" type="button" id="itemNext">Next period</button><button class="btn btn-secondary" type="button" id="itemToday">Current period</button></div><h3 id="itemPeriodHeading"></h3><label for="itemSearch">Search items<input type="search" class="form-control" id="itemSearch"></label><p id="itemSummary" role="status" aria-live="polite"></p><p class="note" id="itemNotice"></p><div id="itemChart" aria-label="Top items by processed quantity"></div><div id="itemTable" class="availability-table"></div><button class="btn btn-secondary" type="button" id="itemExport">Download top 25 CSV</button><p id="itemAnalyticsStatus" role="status"></p>';
 const style=document.createElement('style');style.textContent='#itemChart{display:grid;gap:14px;margin:24px 0}#itemChart .item-bar-row{display:grid;grid-template-columns:minmax(140px,1fr) minmax(60px,2fr) auto;gap:12px;align-items:center}#itemChart .item-bar-label{overflow-wrap:anywhere}#itemChart .item-bar-label small{display:block;color:var(--muted)}#itemChart .item-bar-track{height:18px;border-radius:4px;background:var(--line)}#itemChart .item-bar{height:100%;min-width:3px;border-radius:4px;background:var(--accent,#87764e)}#itemTable th,#itemTable td{padding:10px;text-align:left}@media(max-width:600px){#itemChart .item-bar-row{grid-template-columns:minmax(120px,1fr) minmax(40px,1fr) auto;gap:8px;font-size:14px}}';document.head.append(style);
 const get=id=>document.getElementById(id),today=()=>window.blacksmithUsageDate(new Date().toISOString());let mode='weekly',category='overall',report;
 function backfill(){const saved=JSON.parse(localStorage.getItem(PREF)||'{}'),orders=JSON.parse(localStorage.getItem(ORDERS)||'[]'),lookup=new Map();function add(o){lookup.set(o.id,o);for(const source of o.analyticsSourceOrders||[])add(source);}for(const o of [...(saved.orderHistory||[]),...orders])add(o);let changed=false;for(const e of saved.materialUsage||[]){if(Array.isArray(e.items))continue;const order=lookup.get(e.orderId);if(!order)continue;try{const result=window.blacksmithAnalyticsItems(order);if(result.items.length){e.items=result.items;e.itemParseErrors=result.missing;e.itemsBasis='reconstructed';changed=true;}}catch{}}if(changed)localStorage.setItem(PREF,JSON.stringify(saved));return window.blacksmithAnalyticsUsageEvents(saved);}
 const text=(tag,value,parent)=>{const e=document.createElement(tag);e.textContent=value;parent.append(e);return e;};
 const categories=[['overall','Overall'],...Object.entries(groups)];
 for(const [key,label] of categories){
   const button=text('button',label,get('itemCategories'));
   button.type='button';
   button.className='catalog-tab';
   button.setAttribute('aria-pressed',String(key===category));
   button.addEventListener('click',()=>{
     category=key;
     for(const tab of get('itemCategories').children)tab.setAttribute('aria-pressed',String(tab===button));
     renderResults();
   });
 }

 let displayedItems=[];
 function renderResults(){
   if(!report)return;
   const query=get('itemSearch').value.trim().toLowerCase();
   const overall=category==='overall';
   const ranked=overall?report.rows:report.rows.filter(row=>row.id.startsWith(category+'|'));
   const matching=ranked.map((row,index)=>({row,rank:index+1}));
   displayedItems=query
     ?matching.filter(({row})=>[row.name,row.category,itemSection(row)].some(value=>String(value||'').toLowerCase().includes(query)))
     :matching.slice(0,25);
   get('itemExport').textContent=query?'Download matching items CSV':'Download top 25 CSV';
   const units=overall?report.units:ranked.reduce((sum,row)=>sum+row.quantity,0);
   const orderCount=overall?' · '+report.orders+' processed orders':'';
   get('itemSummary').textContent=units.toLocaleString()+' processed items'+orderCount+' · '+ranked.length+' distinct items · showing '+displayedItems.length+(query?(displayedItems.length===1?' match':' matches'):'');
   const chart=get('itemChart'),tableRoot=get('itemTable');
   chart.replaceChildren();
   chart.setAttribute('aria-hidden','true');
   tableRoot.replaceChildren();
   get('itemExport').disabled=!displayedItems.length;
   if(!displayedItems.length){
     text('p',query?'No items match your search.':overall?(mode==='all'?'No processed item quantities recorded yet.':'No dated item quantities recorded for this period.'):'No processed items in this category for the selected period.',tableRoot);
     return;
   }
   const max=displayedItems[0].row.quantity;
   const sections=overall?['Saddles','Equipment']:[groups[category]];
   for(const section of sections){
     const entries=overall?displayedItems.filter(({row})=>itemSection(row)===section):displayedItems;
     if(!entries.length)continue;
     if(overall)text('h3',section,chart);
     for(const {row,rank} of entries){
       const line=document.createElement('div');
       line.className='item-bar-row';
       const label=text('span',rank+'. '+row.name,line);
       label.className='item-bar-label';
       if(overall)text('small',row.category,label);
       const track=document.createElement('div'),bar=document.createElement('div');
       track.className='item-bar-track';
       bar.className='item-bar';
       bar.style.width=(row.quantity/max*100)+'%';
       track.append(bar);
       line.append(track);
       text('strong',row.quantity.toLocaleString(),line);
       chart.append(line);
     }
     const wrap=document.createElement('div'),table=document.createElement('table');
     wrap.className='table-wrap';
     table.className='table';
     text('caption',section+(query?' — matching items':overall?' — items in the overall top 25':' — top 25'),table);
     const head=document.createElement('thead'),header=document.createElement('tr');
     for(const label of [overall?'Overall rank':'Category rank','Item','Category','Quantity','Orders']){
       text('th',label,header).scope='col';
     }
     head.append(header);
     table.append(head);
     const body=document.createElement('tbody');
     for(const {row,rank} of entries){
       const tr=document.createElement('tr');
       for(const value of [rank,row.name,row.category,row.quantity.toLocaleString(),row.orders])text('td',String(value),tr);
       body.append(tr);
     }
     table.append(body);
     wrap.append(table);
     tableRoot.append(wrap);
   }
 }
 get('itemSearch').addEventListener('input',renderResults);
 function render(){get('itemYearLabel').hidden=!/^q[1-4]$/.test(mode);get('itemYear').value=(get('itemDate').value||today()).slice(0,4);try{const failures=window.blacksmithRefreshAnalyticsUsage();const period=mode==='all'?{start:null,end:null}:window.blacksmithUsagePeriod(mode,get('itemDate').value||today()),events=backfill(),summary=window.blacksmithSummarizeItems(events,period.start,period.end);report={...period,...summary};for(const [id,v]of [['itemWeekly','weekly'],['itemMonthly','monthly'],['itemQ1','q1'],['itemQ2','q2'],['itemQ3','q3'],['itemQ4','q4'],['itemYear1','year1'],['itemYear3','year3'],['itemAll','all']])get(id).setAttribute('aria-pressed',String(mode===v));get('itemPeriodControls').hidden=mode==='all';get('itemPeriodHeading').textContent=mode==='all'?'All time':window.blacksmithUsageHeading(mode,period);get('itemNotice').textContent=[failures?failures+' orders could not be calculated.':'',summary.reconstructed?summary.reconstructed+' older orders use item lists reconstructed from their saved order details.':'',summary.missing?summary.missing+' processing records have no recoverable item list and are excluded.':'',summary.unknown?summary.unknown+' orders include unrecognized items; recognized items are counted.':'',mode==='all'&&summary.undated?summary.undated+' undated records are included in All time.':'',mode!=='all'&&events.some(e=>!window.blacksmithUsageDate(e.date))?'Undated records are excluded. Set older crafting dates in Material Analytics.':''].filter(Boolean).join(' ');
 renderResults();get('itemAnalyticsStatus').textContent='';}catch(e){get('itemAnalyticsStatus').textContent='Could not load item analytics: '+e.message;}}
 get('itemYear').addEventListener('change',()=>{const year=Number(get('itemYear').value);if(Number.isInteger(year)&&year>=1900&&year<=9998){get('itemDate').value=String(year)+'-01-01';render();}});
  for(const [id,value]of [['itemWeekly','weekly'],['itemMonthly','monthly'],['itemQ1','q1'],['itemQ2','q2'],['itemQ3','q3'],['itemQ4','q4'],['itemYear1','year1'],['itemYear3','year3'],['itemAll','all']])get(id).onclick=()=>{mode=value;render();};get('itemDate').onchange=render;get('itemToday').onclick=()=>{get('itemDate').value=today();render();};for(const [id,step]of [['itemPrevious',-1],['itemNext',1]])get(id).onclick=()=>{get('itemDate').value=window.blacksmithShiftUsagePeriod(mode,get('itemDate').value||today(),step);render();};get('itemExport').onclick=()=>{if(!report)return;const rows=[[category==='overall'?'Overall rank':'Category rank','Section','Item','Category','Quantity processed','Orders'],...displayedItems.map(({row,rank})=>[rank,itemSection(row),row.name,row.category,row.quantity,row.orders])],csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=(get('itemSearch').value.trim()?'blacksmith-matching-items-':'blacksmith-top-items-')+(category==='overall'?'':category+'-')+mode+'-'+(report.start||'all-time')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 document.addEventListener('DOMContentLoaded',()=>{get('itemDate').value=today();if(location.hash==='#item-analytics')render();});window.addEventListener('hashchange',()=>{if(location.hash==='#item-analytics')render();});for(const event of ['blacksmith-order-updated','blacksmith-order-management-updated'])window.addEventListener(event,()=>{if(location.hash==='#item-analytics')render();});
})();
