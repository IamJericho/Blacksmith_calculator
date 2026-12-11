(function(){
  const panel=document.getElementById('dataStoragePanel');if(!panel)return;
  const keys=['blacksmith-material-inventory-v1','blacksmith-internal-items-v1','blacksmith-ready-orders-v1','blacksmith-occupied-pickup-locations-v1','blacksmith-restock-total-minimums-v2'];
  const endpoint='https://blacksmith-sync.h255y626rp.workers.dev';const metaKey='blacksmith-cloud-sync-meta-v1',tokenKey='blacksmith-cloud-session-v1',rememberedTokenKey='blacksmith-cloud-remembered-v1';
  let token=window.BAuth.state?.token||'',meta={},remote=null,connected=false,paused=false,timer=null,busy=false,applying=false,requestMethod=null,reconnectOnReturn=false;
  try{meta=JSON.parse(localStorage.getItem(metaKey)||'{}');}catch(_){}
  let guardWrites=false,cloudCurrent=false,editedThisSession=false;
  let startupData=null;
  const pageReady=document.readyState==='loading'?new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true})):Promise.resolve();
  const box=document.createElement('section');box.className='output';box.innerHTML='<h3>Private cloud sync</h3><p class="note">Sync inventory, orders, and settings between devices. Your GitHub credential stays in the sync service. Local JSON backups still work.</p><label class="form-label" for="cloudSyncKey">Sync access key</label><input type="password" class="form-control" id="cloudSyncKey" autocomplete="off"><label class="check"><input type="checkbox" id="rememberCloudSync"> Remember connection on this device (private devices only)</label><button type="button" class="btn btn-primary" id="connectCloudSync">Connect cloud</button><button type="button" class="btn btn-secondary" id="disconnectCloudSync">Disconnect</button><button type="button" class="btn btn-secondary" id="saveCloudSync">Save cloud now</button><button type="button" class="btn btn-secondary" id="loadCloudSync">Load latest cloud data</button><p class="note">Load cloud keeps a verified recovery copy in this browser and downloads a backup before replacing this device’s data with the cloud copy. It never uploads this device’s data.</p><p id="cloudSyncStatus" role="status" aria-live="polite"></p><div id="cloudSyncChoices" hidden><p id="cloudSyncComparison" class="note"></p><button type="button" class="btn btn-secondary" id="uploadCloudSync">Initialize private cloud from this device</button></div>';
  panel.prepend(box);const get=id=>document.getElementById(id),status=get('cloudSyncStatus');
  get('rememberCloudSync').checked=!!localStorage.getItem(rememberedTokenKey);
  function rememberConnection(){}
  get('rememberCloudSync').addEventListener('change',()=>{if(token)rememberConnection();else if(!get('rememberCloudSync').checked)localStorage.removeItem(rememberedTokenKey);});
  const badge=document.createElement('a');badge.href='#data-storage';badge.className='cloud-state-badge';badge.textContent='Cloud: Not connected';const header=document.querySelector('.masthead'),slot=header.querySelector('.cloud-status-slot,.mode-tag');if(slot)slot.replaceWith(badge);else header.append(badge);const badgeAnnouncement=document.createElement('span');badgeAnnouncement.className='a11y-status';badgeAnnouncement.setAttribute('role','status');badgeAnnouncement.setAttribute('aria-live','polite');document.querySelector('.masthead').append(badgeAnnouncement);const savedTime=document.createElement('p');savedTime.className='note';status.after(savedTime);
  const editNotice=document.createElement('p');
  editNotice.className='note';
  editNotice.setAttribute('role','status');
  header.after(editNotice);
  function updateEditNotice(){
    const message=editBlocked()?'Editing is paused until the latest cloud data loads.':'';
    if(editNotice.textContent!==message)editNotice.textContent=message;
  }
  function updateBadge(){updateEditNotice();let state=!navigator.onLine?'Offline':paused&&!reconnectOnReturn?'Needs attention':busy?(requestMethod==='PUT'||requestMethod==='POST'?'Saving…':'Checking…'):reconnectOnReturn?'Retrying…':!connected?'Not connected':timer?'Changes pending':'Saved';badge.textContent='Cloud: '+state;badge.dataset.state=state==='Saved'?'saved':['Saving…','Checking…','Retrying…','Changes pending'].includes(state)?'saving':'attention';badge.title='Open cloud sync settings. '+(status.textContent||'');if(badgeAnnouncement.textContent!==badge.textContent)badgeAnnouncement.textContent=badge.textContent;savedTime.textContent=meta.lastSavedAt?'Last successful cloud save from this device: '+new Date(meta.lastSavedAt).toLocaleString(): 'No successful cloud upload recorded on this device yet. Local changes are saved separately in this browser.';}

  new MutationObserver(updateBadge).observe(status,{childList:true,characterData:true,subtree:true});window.addEventListener('offline',updateBadge);

  function canonical(value){if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';return JSON.stringify(value);}
  function snapshot(){const data={};for(const key of keys){const raw=localStorage.getItem(key);if(raw!==null)data[key]=JSON.parse(raw);}return {format:'blacksmith-data',version:1,savedAt:new Date().toISOString(),data};}
  const settingsKey='blacksmith-internal-items-v1',ordersKey='blacksmith-ready-orders-v1';
  let comparisonBase=null,comparisonBaseValue=null;
  function comparableData(data){
    const comparable={...data};
    if(Array.isArray(data[ordersKey]))comparable[ordersKey]=data[ordersKey].map(order=>{
      const packed=order?.packedItems;
      if(!packed||typeof packed!=='object'||Array.isArray(packed))return order;
      const copy={...order};
      const entries=Object.entries(packed).filter(([,count])=>count!==0);
      if(entries.length)copy.packedItems=Object.fromEntries(entries);
      else delete copy.packedItems;
      return copy;
    });
    const settings=data[settingsKey];
    if(!settings||typeof settings!=='object'||Array.isArray(settings))return comparable;
    const prefs={...settings};
    // The crafting report rebuilds these values from active orders.
    if(prefs.craftingOrdersProjectionVersion===1){
      delete prefs.items;
      delete prefs.craftingOrdersProjectionVersion;
    }
    delete prefs.previousCraftingItems;
    if(Object.keys(prefs).length)comparable[settingsKey]=prefs;
    else delete comparable[settingsKey];
    return comparable;
  }
  function matchesBase(data){
    if(typeof meta.base!=='string')return false;
    if(comparisonBase!==meta.base){
      comparisonBase=meta.base;
      try{comparisonBaseValue=canonical(comparableData(JSON.parse(meta.base)));}
      catch(_){comparisonBaseValue=null;}
    }
    return comparisonBaseValue!==null&&canonical(comparableData(data))===comparisonBaseValue;
  }
  function localMatchesBase(){
    const current=snapshot().data;
    if(matchesBase(current))return true;
    const initial=window.BAuth.initialStorage;
    return startupData!==null&&canonical(current)===startupData&&initial?.accountId===window.BAuth.state?.account?.id&&initial?.data&&matchesBase(initial.data);
  }
  function cloudContainsLocalChanges(cloudData){
    if(!meta.base)return false;
    const base=JSON.parse(meta.base),local=snapshot().data;
    const equal=(a,b)=>canonical(a)===canonical(b);
    const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
    const occupiedKey='blacksmith-occupied-pickup-locations-v1';

    function includesChanges(previous,current,cloud,path){
      if(equal(previous,current)||equal(current,cloud))return true;
      if((path===ordersKey||path===settingsKey+'.orderHistory')&&[previous,current,cloud].every(value=>value===undefined||Array.isArray(value))){
        const index=list=>{
          const entries=list||[];
          const indexed=new Map(entries.map(order=>[order?.id,order]));
          return indexed.size===entries.length&&[...indexed.keys()].every(id=>typeof id==='string'&&id)?indexed:null;
        };
        const before=index(previous),after=index(current),remote=index(cloud);
        if(!before||!after||!remote)return false;
        // A reorder can affect assignment priority, so require it to match exactly.
        const comparableOrder=list=>[...list.keys()].filter(id=>before.has(id)&&after.has(id));
        if(!equal(comparableOrder(before),comparableOrder(after)))return false;
        const localOrder=[...after.keys()].filter(id=>remote.has(id));
        if(!equal(localOrder,[...remote.keys()].filter(id=>after.has(id))))return false;
        return [...new Set([...before.keys(),...after.keys()])]
          .every(id=>{
            const x=before.get(id),y=after.get(id),z=remote.get(id);
            if(path!==ordersKey||!x||!y||!z)return equal(x,y)||equal(y,z);
            // Prove that the newer order already contains each local field change.
            // Packing entries can be compared separately because each key is one catalog item.
            const unpack=order=>({...order,packedItems:order.packedItems||{}});
            return includesChanges(unpack(x),unpack(y),unpack(z),path+'.order');
          });
      }
      if(path===occupiedKey&&[previous,current,cloud].every(value=>value===undefined||Array.isArray(value)&&value.every(item=>typeof item==='string'))){
        const before=new Set(previous),after=new Set(current),remote=new Set(cloud);
        return [...new Set([...before,...after])].every(id=>before.has(id)===after.has(id)||after.has(id)===remote.has(id));
      }
      if(record(current)&&record(cloud)&&(previous===undefined||record(previous))){
        return [...new Set([...Object.keys(previous||{}),...Object.keys(current)])].every(key=>
          includesChanges(previous?.[key],current[key],cloud[key],path?path+'.'+key:key));
      }
      return false;
    }

    return includesChanges(comparableData(base),comparableData(local),comparableData(cloudData),'');
  }
  function canReceiveCloud(latest){
    return !!latest?.backup&&(localMatchesBase()||cloudContainsLocalChanges(latest.backup.data));
  }
  async function remember(){
    const db=await recoveryDB(),record={...meta,account:recoveryAccount};
    try{
      await new Promise((resolve,reject)=>{const tx=db.transaction('sync-state','readwrite');tx.objectStore('sync-state').put(record);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(Error('The cloud comparison state could not be saved. Local data is retained.'));});
      const saved=await new Promise((resolve,reject)=>{const read=db.transaction('sync-state','readonly').objectStore('sync-state').get(recoveryAccount);read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(Error('The cloud comparison state could not be verified. Local data is retained.'));});
      if(JSON.stringify(saved)!==JSON.stringify(record))throw Error('Cloud comparison verification failed. Local data is retained.');
      // Only a small hint belongs in localStorage. The verified IndexedDB record is authoritative.
      try{localStorage.setItem(metaKey,JSON.stringify({revision:meta.revision,lastSavedAt:meta.lastSavedAt,storage:'indexeddb-v1'}));}
      catch(_){try{localStorage.removeItem(metaKey);}catch(_){} }
    }finally{db.close();}
  }
  async function prepareSyncStorage({allowMissingState=false}={}){
    const db=await recoveryDB();let saved;
    try{saved=await new Promise((resolve,reject)=>{const read=db.transaction('sync-state','readonly').objectStore('sync-state').get(recoveryAccount);read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(Error('Could not read cloud comparison storage. Local data is retained.'));});}finally{db.close();}
    if(meta.storage==='restore-in-progress'&&!allowMissingState)throw Error('A cloud restore was interrupted. Local data is retained; download this device’s data before recovery.');
    if(typeof meta.base==='string')await remember();
    else if(saved&&saved.account===recoveryAccount&&typeof saved.base==='string'){meta={...saved};delete meta.account;}
    else if(meta.storage==='indexeddb-v1'&&!allowMissingState)throw Error('The cloud comparison record is missing. Local data is retained; download this device’s data before recovery.');else meta={};
    const legacy=localStorage.getItem('blacksmith-before-auto-sync-v1');
    if(legacy!==null){
      let backup;try{backup=JSON.parse(legacy);}catch(_){throw Error('An older recovery copy could not be read. It has been retained; download it before freeing storage.');}
      await retainRecovery(backup,'Migrated automatic recovery copy');
      localStorage.removeItem('blacksmith-before-auto-sync-v1');
    }
  }
  function syncErrorMessage(error){return error?.name==='QuotaExceededError'||/quota/i.test(error?.message||'')?'Browser storage is full. Download this device’s data or an existing recovery copy before trying again.':(error?.message||'Cloud sync failed.');}
  function backupFile(backup,label){const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='blacksmith-'+label+'-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const recoveryAccount=window.BAuth.state?.account?.id;
  function recoveryDB(){return new Promise((resolve,reject)=>{
    if(!recoveryAccount||!window.indexedDB){reject(Error('Recovery storage is unavailable. This device has not been replaced.'));return;}
    let abandoned=false;const open=indexedDB.open('blacksmith-sync-recovery-v1',3);
    open.onupgradeneeded=()=>{
      const db=open.result;
      const copies=db.objectStoreNames.contains('copies')?open.transaction.objectStore('copies'):db.createObjectStore('copies',{keyPath:'id'});
      if(!copies.indexNames.contains('account-summary'))copies.createIndex('account-summary',['account','createdAt','label','id']);
      if(!db.objectStoreNames.contains('sync-state'))db.createObjectStore('sync-state',{keyPath:'account'});
    };
    open.onerror=()=>reject(Error('Could not open recovery storage. This device has not been replaced.'));
    open.onblocked=()=>{abandoned=true;reject(Error('Recovery storage is blocked by another tab. Close other Blacksmith tabs and retry.'));};
    open.onsuccess=()=>{if(abandoned){open.result.close();return;}open.result.onversionchange=()=>open.result.close();resolve(open.result);};
  });}
  async function retainRecovery(backup,label){
    const db=await recoveryDB(),id=crypto.randomUUID(),json=JSON.stringify(backup);
    try{
      await new Promise((resolve,reject)=>{const tx=db.transaction('copies','readwrite');tx.objectStore('copies').add({id,account:recoveryAccount,label,createdAt:new Date().toISOString(),json});tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(Error('Recovery backup could not be saved. No replacement was made.'));});
      const record=await new Promise((resolve,reject)=>{const tx=db.transaction('copies','readonly'),read=tx.objectStore('copies').get(id);read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(Error('Recovery backup could not be verified. No replacement was made.'));});
      if(record?.json!==json)throw Error('Recovery backup verification failed. No replacement was made.');
    }finally{db.close();}
  }
  const exportLocal=document.createElement('button');exportLocal.type='button';exportLocal.className='btn btn-secondary';exportLocal.textContent='Download this device’s data';exportLocal.addEventListener('click',()=>{try{backupFile(snapshot(),'device-safety');status.textContent='Device backup download started. Check your browser downloads; no cloud data was uploaded or replaced.';}catch(_){status.textContent='This device’s data could not be exported. Its saved records have not been changed.';}});get('loadCloudSync').after(exportLocal);
  const recoveryBox=document.createElement('details');recoveryBox.className='output cloud-recovery';
  const recoveryTitle=document.createElement('summary');recoveryTitle.textContent='Recovery copies on this browser';
  const recoveryNote=document.createElement('p');recoveryNote.className='note';recoveryNote.textContent='Copies are kept before cloud data replaces this device. Download one to inspect or restore through Data storage. Clearing browser site data deletes these copies; keep downloaded files separately.';
  const recoveryList=document.createElement('div'),recoveryStatus=document.createElement('p');recoveryStatus.setAttribute('role','status');recoveryStatus.setAttribute('aria-live','polite');
  recoveryBox.append(recoveryTitle,recoveryNote,recoveryList,recoveryStatus);box.append(recoveryBox);
  recoveryBox.addEventListener('toggle',async()=>{
    if(!recoveryBox.open)return;
    recoveryList.replaceChildren();
    recoveryStatus.textContent='Checking recovery copies…';
    let db;
    try{
      db=await recoveryDB();
      const records=await new Promise((resolve,reject)=>{
        const rows=[];
        const index=db.transaction('copies','readonly').objectStore('copies').index('account-summary');
        const range=IDBKeyRange.bound([recoveryAccount],[recoveryAccount,[]]);
        const request=index.openKeyCursor(range,'prev');
        request.onsuccess=()=>{
          const cursor=request.result;
          if(!cursor){resolve(rows);return;}
          rows.push(cursor.key);
          cursor.continue();
        };
        request.onerror=()=>reject(Error('Could not read recovery copy summaries.'));
      });
      for(const [,createdAt,label,id] of records){
        const row=document.createElement('p'),button=document.createElement('button');
        button.type='button';button.className='btn btn-secondary';
        button.textContent='Download '+new Date(createdAt).toLocaleString()+' · '+label;
        button.addEventListener('click',async()=>{
          let downloadDB;
          try{
            downloadDB=await recoveryDB();
            const record=await new Promise((resolve,reject)=>{
              const request=downloadDB.transaction('copies','readonly').objectStore('copies').get(id);
              request.onsuccess=()=>resolve(request.result);
              request.onerror=reject;
            });
            if(record?.account!==recoveryAccount)throw Error('Recovery copy unavailable.');
            backupFile(JSON.parse(record.json),'recovery');
            recoveryStatus.textContent='Recovery download started. Check your browser downloads before clearing site data.';
          }catch(_){recoveryStatus.textContent='This recovery copy could not be read. Other copies have not been changed.';}
          finally{downloadDB?.close();}
        });
        row.append(button);recoveryList.append(row);
      }
      recoveryStatus.textContent=records.length?records.length+' recovery '+(records.length===1?'copy':'copies')+' available.':'No recovery copies have been stored yet.';
    }catch(error){recoveryStatus.textContent=error.message;}finally{db?.close();}
  });
  async function request(method='GET',payload){
    if(method!=='GET'&&!navigator.onLine){
      throw Error('Offline edits cannot be uploaded. Reconnect to load the shared cloud copy.');
    }
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);requestMethod=method;reconnectOnReturn=false;updateBadge();
    const loading=method==='GET';
    try{
      let response;
      try{
        response=await fetch(endpoint+'/app/data',{method,signal:controller.signal,cache:'no-store',headers:{Authorization:'Bearer '+(window.BAuth.state?.token||''),'X-Device':window.BAuth.device,...(payload?{'Content-Type':'application/json'}:{})},...(payload?{body:JSON.stringify(payload)}:{})});
      }catch(error){
        if(error.name==='AbortError')throw error;
        reconnectOnReturn=loading;
        throw Error(loading?'The browser could not reach the cloud sync service. Local data is retained.':'The browser lost contact with the cloud sync service. Save status is unconfirmed.');
      }
      const transient=loading&&[502,503,504].includes(response.status);
      let data;
      try{data=await response.json();}
      catch(error){
        if(error.name==='AbortError')throw error;
        reconnectOnReturn=transient;
        throw Error('Cloud sync returned an unreadable response (HTTP '+response.status+').');
      }
      if(!response.ok){
        if(response.status===409){reconnectOnReturn=!loading;paused=true;connected=false;clearTimeout(timer);timer=null;get('cloudSyncChoices').hidden=true;throw Error('Another device has newer data. Local data is safe. Connect again to compare copies before saving.');}
        if(data?.loginRequired){window.BAuth.clear();window.BAuth.redirect();}
        if(data?.profileRequired)location.replace(new URL('profile.html',location.href).href);
        reconnectOnReturn=transient&&!data?.loginRequired&&!data?.profileRequired;
        const detail=typeof data?.error==='string'&&data.error.trim();
        throw Error('Cloud '+(loading?'load':'save')+' failed (HTTP '+response.status+').'+(detail?' '+detail:''));
      }
      if(!data||!Object.hasOwn(data,'revision')||(!loading&&(typeof data.revision!=='string'||!data.revision.trim()))||(loading&&!Object.hasOwn(data,'backup'))){
        throw Error(loading?'Cloud returned an incomplete load result. Local data is retained.':'Cloud returned an incomplete save result. Save status is unconfirmed.');
      }
      return data;
    }catch(error){
      if(error.name==='AbortError'){
        reconnectOnReturn=loading;
        throw Error(loading?'Cloud load timed out after 20 seconds. Local data is retained.':'Cloud save timed out after 20 seconds. Save status is unconfirmed; reconnect before retrying.');
      }
      throw error;
    }finally{clearTimeout(timeout);requestMethod=null;}
  }

  function summary(backup){const data=backup?.data||{};return `${data['blacksmith-ready-orders-v1']?.length||0} Orders; ${Object.keys(data['blacksmith-material-inventory-v1']||{}).length} inventory entries`;}
  const sectionLabels=['Inventory','Shop settings and history','Orders','Outside-room occupancy','Restock settings'];
  const diffPanel=document.createElement('details');
  diffPanel.id='cloudSyncDifferences';
  diffPanel.hidden=true;
  const diffTitle=document.createElement('summary');
  diffTitle.textContent='What is out of sync?';
  const diffContent=document.createElement('div');
  diffPanel.append(diffTitle,diffContent);
  status.after(diffPanel);

  function describeDifferences(){
    const local=comparableData(snapshot().data),cloud=comparableData(remote?.backup?.data||{});
    let baseline=null;
    try{if(meta.base)baseline=comparableData(JSON.parse(meta.base));}catch(_){}
    const equal=(a,b)=>canonical(a)===canonical(b);
    const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
    const allKeys=(...values)=>[...new Set(values.flatMap(value=>object(value)?Object.keys(value):[]))];
    const label=key=>({
      orderHistory:'Order History',outsidePickupPins:'Outside-room PIN',outsidePickupTradeTypes:'Outside-room trade type',
      outsidePickupFaceToFace:'Outside-room face-to-face setting',offlinePickupLocations:'Offline pickup locations',
      outsideOrderLocations:'Outside-order locations',materialUsage:'Material usage records',analyticsCraftingDates:'Crafting date',
      name:'Customer',orderName:'Saved customer name',items:'Items',privateNotes:'Private notes',pin:'Pickup PIN',
      packedItems:'Packed items',workStatus:'Order status',paid:'Payment received',fulfilled:'Pickup or delivery completed'
    })[key]||key.replace(/([a-z])([A-Z])/g,'$1 $2');
    const roomLabel=key=>/^[A-Z]\|\d+$/i.test(key)?key.replace('|',''):key;

    function direction(a,b,before){
      if(!baseline)return 'No last-sync baseline';
      if(equal(a,before))return 'Cloud changed';
      if(equal(b,before))return 'This device changed';
      return 'Both changed';
    }
    function row(title,a,b,before,extra=''){
      const presence=a===undefined?' · Cloud only':b===undefined?' · This device only':'';
      return title+' · '+direction(a,b,before)+presence+(extra?' · '+extra:'');
    }
    function orders(a,b,before){
      const index=value=>new Map((Array.isArray(value)?value:[]).map((order,i)=>[order?.id||'entry '+(i+1),order]));
      const left=index(a),right=index(b),saved=index(before),rows=[];
      for(const id of new Set([...left.keys(),...right.keys()])){
        const x=left.get(id),y=right.get(id);
        if(equal(x,y))continue;
        const name=(x||y)?.orderName||(x||y)?.name;
        const title=(name&&!/^<@!?\d+>$/.test(name)?name+' · ':'')+'Order '+String(id).slice(-12);
        const fields=x&&y?allKeys(x,y).filter(field=>!equal(x[field],y[field])).map(label).join(', '):'';
        const previous=saved.get(id);
        rows.push(row(title,x,y,previous,fields));
        if(!x||!y||equal(x.packedItems,y.packedItems))continue;
        const count=value=>Number.isSafeInteger(value)&&value>=0?String(value):value===undefined?'0':'Unknown';
        for(const key of allKeys(x.packedItems,y.packedItems)){
          const localCount=x.packedItems?.[key],cloudCount=y.packedItems?.[key],savedCount=previous?.packedItems?.[key];
          if(equal(localCount,cloudCount))continue;
          rows.push(title+' · Packed '+key.split('|').at(-1)+' · '+direction(localCount,cloudCount,savedCount)
            +' · This device: '+count(localCount)+' · Cloud: '+count(cloudCount)
            +(baseline?' · Last sync: '+count(savedCount):''));
        }
      }
      if(!rows.length)rows.push(row('Order list or display sequence',a,b,before));
      return rows;
    }
    function membership(a,b,before){
      const entries=value=>Array.isArray(value)?value.filter(key=>typeof key==='string'):[];
      const left=new Set(entries(a)),right=new Set(entries(b)),saved=new Set(entries(before));
      return [...new Set([...left,...right])].filter(key=>left.has(key)!==right.has(key))
        .map(key=>row('Vault '+roomLabel(key),left.has(key),right.has(key),saved.has(key),left.has(key)?'Occupied on this device':'Occupied in cloud'));
    }
    return keys.flatMap((key,i)=>{
      const a=local[key],b=cloud[key],before=baseline?.[key];
      if(equal(a,b))return [];
      let rows;
      if(i===2)rows=orders(a,b,before);
      else if(i===3)rows=membership(a,b,before);
      else rows=allKeys(a,b).flatMap(field=>{
        const x=a?.[field],y=b?.[field],old=before?.[field];
        if(equal(x,y))return [];
        if(field==='orderHistory')return orders(x,y,old).map(text=>'History · '+text);
        if(object(x)||object(y))return allKeys(x,y).filter(id=>!equal(x?.[id],y?.[id]))
          .map(id=>row(label(field)+' · '+roomLabel(id),x?.[id],y?.[id],old?.[id]));
        return [row(label(field),x,y,old)];
      });
      return [{title:sectionLabels[i],rows:rows.length?rows:[row(sectionLabels[i],a,b,before)]}];
    });
  }
  function showDifferences(){
    diffContent.replaceChildren();
    diffPanel.hidden=!remote?.backup;
    if(diffPanel.hidden)return '';
    const groups=describeDifferences();
    const note=document.createElement('p');
    note.className='note';
    note.textContent='Compared with the last successful sync. Values such as PINs, notes, and order details are hidden.';
    diffContent.append(note);
    for(const {title,rows} of groups){
      const heading=document.createElement('h4'),list=document.createElement('ul');
      heading.textContent=title+' ('+rows.length+')';
      for(const text of rows.slice(0,100)){
        const item=document.createElement('li');item.textContent=text;list.append(item);
      }
      if(rows.length>100){
        const item=document.createElement('li');item.textContent=(rows.length-100)+' additional differences';list.append(item);
      }
      diffContent.append(heading,list);
    }
    return groups.map(group=>group.title).join(', ');
  }
  function offer(){
    clearTimeout(timer);timer=null;paused=true;connected=false;
    const differences=showDifferences();
    get('cloudSyncChoices').hidden=!!remote.backup||!!window.blacksmithStaffMode;
    get('cloudSyncComparison').textContent=remote.backup?'':'This device: '+summary(snapshot())+'. Verify its data before initializing cloud storage.';
    get('uploadCloudSync').textContent='Initialize private cloud from this device';
    status.textContent=remote.backup
      ?'Cloud and local data differ. Different sections: '+differences+'. Use Load latest cloud data to keep a recovery copy and resume editing.'
      :'Cloud storage is empty. Verify local data before initializing it.';
  }
  async function replaceLocalWithCloud(latest,baseline){
    const previousMeta=meta,changes=[];
    localStorage.setItem(metaKey,JSON.stringify({storage:'restore-in-progress',lastSavedAt:meta.lastSavedAt}));
    clearTimeout(timer);timer=null;applying=true;
    try{
      for(const key of keys){
        const previous=localStorage.getItem(key);
        const next=Object.hasOwn(latest.backup.data,key)?JSON.stringify(latest.backup.data[key]):null;
        if(next===previous)continue;
        if(next===null)originalRemove.call(localStorage,key);else originalSet.call(localStorage,key,next);
        changes.push({key,previous,next});
      }
      meta={...baseline,revision:latest.revision,base:canonical(latest.backup.data)};
      await remember();
    }catch(error){
      meta=previousMeta;
      for(const {key,previous,next} of changes.reverse()){
        // Keep any edit made by the user or another tab during the IndexedDB write.
        if(localStorage.getItem(key)!==next)continue;
        if(previous===null)originalRemove.call(localStorage,key);else originalSet.call(localStorage,key,previous);
      }
      throw error;
    }finally{applying=false;}
    if(!hasDrafts())location.reload();
    else status.textContent='Cloud data loaded. Finish your draft, then reload to see the updated records.';
  }
  async function applyCloud(){
    if(!remote?.backup)return;
    window.validateBlacksmithBackup(remote.backup);
    const safety=snapshot();
    await retainRecovery(safety,'Device before cloud load');
    if(canonical(snapshot().data)!==canonical(safety.data))throw Error('Local data changed while the recovery copy was being saved. Retry loading cloud data; your changes are retained.');
    backupFile(safety,'before-cloud-restore');
    connected=false;
    await replaceLocalWithCloud(remote,meta);
  }
  function hasDrafts(){
    const editable='input:not([readonly]):not([disabled]),textarea:not([readonly]):not([disabled]),select:not([disabled]),[contenteditable=true]';
    if(document.activeElement?.matches(editable))return true;
    if(window.blacksmithHasUnsavedOrderLocation?.())return true;
    return [...document.querySelectorAll('textarea:not([readonly]):not([disabled])')].some(el=>!el.closest('[hidden]')&&el.value.trim()&&!el.matches('.order-instructions-label textarea')&&el.value!==el.defaultValue);
  }
  async function receiveLatest(latest,{preferCloud=false}={}){
    if(!latest?.backup||(!preferCloud&&!canReceiveCloud(latest)))return false;
    window.validateBlacksmithBackup(latest.backup);
    remote=latest;
    if(hasDrafts()){status.textContent='Cloud update ready. Clear or copy your draft, then leave the field to load the latest data.';return true;}
    const safety=snapshot();
    await retainRecovery(safety,'Device before automatic cloud update');
    if(canonical(snapshot().data)!==canonical(safety.data)||hasDrafts())return false;
    cloudCurrent=false;
    await replaceLocalWithCloud(latest,meta);
    return true;
  }
  async function mergeCourierUpdates(latest){
    if(!latest?.backup||!meta.base||!window.mergeBlacksmithCourierDeliveries)return false;
    let base;try{base=JSON.parse(meta.base);}catch(_){return false;}
    const merged=window.mergeBlacksmithCourierDeliveries(base,latest.backup.data,snapshot().data);if(!merged)return false;
    applying=true;try{originalSet.call(localStorage,'blacksmith-ready-orders-v1',JSON.stringify(merged['blacksmith-ready-orders-v1']||[]));meta={...meta,revision:latest.revision,base:canonical(latest.backup.data)};await remember();remote=latest;window.dispatchEvent(new Event('blacksmith-courier-delivery-updated'));}finally{applying=false;}
    status.textContent='Courier delivery status updated.';return true;
  }
  async function connect(){
    if(busy)return;
    busy=true;
    cloudCurrent=false;
    updateBadge();
    try{
      if(location.origin!=='https://iamjericho.github.io')throw Error('Use your production GitHub Pages site for cloud sync. Local file backups still work here.');
      if(token.length<32)throw Error('Sign in to check cloud data.');
      if(!navigator.onLine){reconnectOnReturn=true;return;}
      diffPanel.hidden=true;
      status.textContent='Checking private cloud data…';
      remote=await request();
      if(!remote.backup){offer();return;}
      window.validateBlacksmithBackup(remote.backup);
      const same=canonical(comparableData(snapshot().data))===canonical(comparableData(remote.backup.data));
      if(same){
        meta={...meta,revision:remote.revision,base:canonical(remote.backup.data)};
        await remember();
        editedThisSession=false;
      }else if(!editedThisSession){
        connected=false;
        paused=false;
        if(!await receiveLatest(remote,{preferCloud:true}))offer();
        return;
      }else if(meta.revision!==remote.revision&&!await mergeCourierUpdates(remote)){
        if(!await receiveLatest(remote))offer();
        return;
      }
      connected=true;
      paused=false;
      cloudCurrent=true;
      status.textContent='Cloud connected. Automatic saving is enabled.';
      get('cloudSyncChoices').hidden=true;
      schedule();
    }catch(error){
      connected=false;
      paused=true;
      status.textContent=syncErrorMessage(error);
    }finally{
      busy=false;
      updateBadge();
    }
  }
  function dataPatch(local){
    if(!remote?.dataPatch||!meta.base||!meta.revision)return null;
    const base=JSON.parse(meta.base),changes=[];
    const recordKeys=new Map([
      [ordersKey,'id'],[settingsKey+'/orderHistory','id'],[settingsKey+'/customBlueprints','customId']
    ]);
    const dictionaries=new Set(['blueprintEdits','outsidePickupPins','outsidePickupTradeTypes','outsidePickupFaceToFace','items','shopPricing']);
    const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
    const list=value=>value===undefined?[]:[value];
    const equal=(a,b)=>canonical(a)===canonical(b);
    function add(path,before,after,record,prepend){
      if(!equal(before,after))changes.push({path,before:list(before),after:list(after),record,prepend});
    }
    function diff(path,before,after){
      if(equal(before,after))return;
      const [section,field]=path,identity=recordKeys.get(path.join('/'));
      if(identity&&Array.isArray(before)&&Array.isArray(after)){
        const previous=new Map(before.map(row=>[row?.[identity],row]));
        const current=new Map(after.map(row=>[row?.[identity],row]));
        const ids=[...current.keys()];
        const retained=[...previous.keys()].filter(id=>current.has(id));
        const added=ids.filter(id=>!previous.has(id));
        const prepend=added.length>0&&equal(ids,[...added,...retained]);
        if(previous.size===before.length&&current.size===after.length&&
          [...previous.keys(),...ids].every(id=>typeof id==='string'&&id)&&
          (prepend||equal(ids,[...retained,...added]))){
          for(const [id,row] of previous)add(path,row,current.get(id),id);
          for(const id of prepend?[...added].reverse():added)add(path,undefined,current.get(id),id,prepend);
          return;
        }
      }
      const fields=path.length===1&&section!==ordersKey&&(object(before)||before===undefined)&&object(after);
      const entries=path.length===2&&section===settingsKey&&dictionaries.has(field)&&
        (object(before)||before===undefined)&&object(after);
      if(fields||entries){
        for(const key of new Set([...Object.keys(before||{}),...Object.keys(after)]))diff([...path,key],before?.[key],after[key]);
      }else add(path,before,after);
    }
    for(const key of keys)diff([key],base[key],local[key]);
    if(!changes.length||changes.length>500)return null;
    return {revision:meta.revision,changes};
  }
  async function save(){
    if(!connected||paused||!cloudCurrent||!navigator.onLine)return;
    if(busy){timer=setTimeout(()=>{timer=null;save();},300);return;}
    busy=true;
    let saved=null,refresh=false;
    try{
      let local=snapshot();
      if(localMatchesBase()){status.textContent='Cloud up to date.';return;}
      const patch=dataPatch(local.data);
      if(!patch){
        const latest=await request();
        if(latest.revision!==meta.revision){
          cloudCurrent=false;
          if(await receiveLatest(latest))return;
          if(!await mergeCourierUpdates(latest)){remote=latest;offer();return;}
          cloudCurrent=true;
        }
        local=snapshot();
        if(localMatchesBase()){status.textContent='Cloud up to date.';return;}
      }else cloudCurrent=false;
      saved=canonical(local.data);
      status.textContent='Saving private cloud data…';
      const result=await request(patch?'POST':'PUT',patch||{revision:meta.revision??null,backup:local});
      const lastSavedAt=new Date().toISOString();
      editedThisSession=canonical(snapshot().data)!==saved;
      if(result.rebased){
        meta={...meta,lastSavedAt};
        refresh=true;
        return;
      }
      meta={revision:result.revision,base:saved,lastSavedAt};
      await remember();
      remote={revision:result.revision,backup:local,dataPatch:remote?.dataPatch};
      cloudCurrent=navigator.onLine;
      status.textContent='Cloud saved at '+new Date().toLocaleTimeString();
    }catch(error){
      paused=true;
      status.textContent=syncErrorMessage(error)+' Local data and file backups remain available.';
    }finally{
      busy=false;
      if(refresh)await connect();
      else if(connected&&!paused&&saved&&canonical(snapshot().data)!==saved)schedule();
      updateBadge();
    }
  }
  function schedule(){if(!connected||paused||applying||!cloudCurrent||!navigator.onLine||localMatchesBase())return;clearTimeout(timer);timer=null;status.textContent='Local changes waiting to sync…';timer=setTimeout(()=>{timer=null;save();},2000);updateBadge();}
  const originalSet=Storage.prototype.setItem,originalRemove=Storage.prototype.removeItem;
  function shouldTrackWrite(storage,key){
    return storage===localStorage&&keys.includes(key);
  }
  function editBlocked(){
    return guardWrites&&(!navigator.onLine||!cloudCurrent||!connected||paused||applying);
  }
  function requireCurrentCloud(){
    if(!editBlocked())return;
    const message='Changes are blocked until the latest cloud data loads.';
    editNotice.textContent=message;
    throw new Error(message);
  }
  window.blacksmithRestoreCloudBackup=async function(backup){
    requireCurrentCloud();
    if(busy)throw Error('Wait for the cloud check or save to finish, then retry the restore.');
    const local=snapshot();
    busy=true;
    cloudCurrent=false;
    updateBadge();
    try{
      await retainRecovery(local,'Device before file restore');
      const latest=await request();
      if(latest.revision!==meta.revision)throw Error('Cloud data changed. Load the latest cloud data before restoring a file.');
      const result=await request('PUT',{revision:latest.revision,backup});
      remote={revision:result.revision,backup};
      editedThisSession=false;
      await replaceLocalWithCloud(remote,{...meta,lastSavedAt:new Date().toISOString()});
    }catch(error){
      paused=true;
      status.textContent=syncErrorMessage(error);
      throw error;
    }finally{
      busy=false;
      updateBadge();
    }
  };
  Storage.prototype.setItem=function(key,value){
    const tracked=shouldTrackWrite(this,key)&&String(value)!==this.getItem(key);
    if(tracked)requireCurrentCloud();
    originalSet.call(this,key,value);
    if(tracked&&guardWrites){editedThisSession=true;schedule();}
  };
  Storage.prototype.removeItem=function(key){
    const tracked=shouldTrackWrite(this,key)&&this.getItem(key)!==null;
    if(tracked)requireCurrentCloud();
    originalRemove.call(this,key);
    if(tracked&&guardWrites){editedThisSession=true;schedule();}
  };
  get('connectCloudSync').addEventListener('click',()=>{token=get('cloudSyncKey').value.trim()||token;rememberConnection();get('cloudSyncKey').value='';paused=false;connect();});
  get('disconnectCloudSync').addEventListener('click',()=>{connected=false;paused=true;reconnectOnReturn=false;token='';sessionStorage.removeItem(tokenKey);localStorage.removeItem(rememberedTokenKey);get('rememberCloudSync').checked=false;clearTimeout(timer);timer=null;get('cloudSyncChoices').hidden=true;status.textContent='Cloud disconnected. Local data is unchanged.';});
  get('saveCloudSync').addEventListener('click',()=>{clearTimeout(timer);timer=null;if(paused||!connected){status.textContent='Connect cloud before saving.';return;}save();});
  get('loadCloudSync').addEventListener('click',async()=>{
    if(busy){status.textContent='Cloud sync is busy. Wait for it to finish, then tap Load latest cloud data again.';return;}
    clearTimeout(timer);timer=null;connected=false;paused=true;reconnectOnReturn=false;busy=true;diffPanel.hidden=true;get('loadCloudSync').disabled=true;
    try{
      if(location.origin!=='https://iamjericho.github.io')throw Error('Open your production GitHub Pages site to load cloud data.');
      token=get('cloudSyncKey').value.trim()||token;if(token.length<32)throw Error('Enter your sync access key, then tap Load latest cloud data. You do not need to connect first.');
      await prepareSyncStorage({allowMissingState:true});rememberConnection();get('cloudSyncKey').value='';status.textContent='Loading latest cloud data. This device will not upload any data…';
      remote=await request();if(!remote.backup)throw Error('No cloud backup exists yet. Save the accurate phone data to cloud first. This device has not been changed.');
      window.validateBlacksmithBackup(remote.backup);await applyCloud();
    }catch(error){reconnectOnReturn=false;status.textContent=syncErrorMessage(error)+' Automatic uploading is paused.';}finally{busy=false;get('loadCloudSync').disabled=false;updateBadge();}
  });
  get('uploadCloudSync').addEventListener('click',async()=>{if(busy)return;busy=true;try{const latest=await request();if(latest.backup||latest.revision!==remote.revision){remote=latest;offer();return;}const local=snapshot();const result=await request('PUT',{revision:remote.revision,backup:local});remote={revision:result.revision,backup:local};meta={revision:result.revision,base:canonical(local.data),lastSavedAt:new Date().toISOString()};await remember();connected=true;paused=false;cloudCurrent=true;get('cloudSyncChoices').hidden=true;status.textContent='Private cloud initialized. Automatic saving is enabled.';}catch(error){reconnectOnReturn=false;status.textContent=syncErrorMessage(error);}finally{busy=false;updateBadge();}});
  function resumeCloudCheck(){
    if(!document.hidden&&navigator.onLine&&token&&(!paused||reconnectOnReturn)&&!busy)return connect();
  }
  document.addEventListener('visibilitychange',resumeCloudCheck);
  window.addEventListener('offline',()=>{
    cloudCurrent=false;
    clearTimeout(timer);timer=null;
    updateBadge();
  });
  window.addEventListener('online',()=>{
    if(token&&!document.hidden&&!busy)return connect();
  });
  window.addEventListener('beforeunload',event=>{if(editedThisSession&&meta.base&&!localMatchesBase()){event.preventDefault();event.returnValue='';}});
  window.addEventListener('storage',event=>{
    if(!keys.includes(event.key))return;
    cloudCurrent=false;
    if(!hasDrafts()){location.reload();return;}
    updateBadge();
  });
  setInterval(async()=>{
    if(busy||document.hidden||!navigator.onLine)return;
    if(reconnectOnReturn||(!cloudCurrent&&!paused)){await resumeCloudCheck();return;}
    if(!connected||paused)return;
    if(!localMatchesBase()){schedule();return;}
    busy=true;
    try{
      const latest=await request();
      if(latest.revision!==meta.revision){
        cloudCurrent=false;
        if(!await receiveLatest(latest,{preferCloud:!editedThisSession})){
          if(await mergeCourierUpdates(latest))cloudCurrent=true;
          else{remote=latest;offer();}
        }
      }
    }catch(error){paused=true;cloudCurrent=false;status.textContent=syncErrorMessage(error);}
    finally{busy=false;updateBadge();}
  },30000);
  document.addEventListener('focusout',()=>setTimeout(()=>{
    if(!cloudCurrent&&!hasDrafts())resumeCloudCheck();
  },0));
  get('cloudSyncKey').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();get('connectCloudSync').click();}});
  window.blacksmithCourierImageRequest=async function(path,payload){
    if(payload)requireCurrentCloud();
    if(location.origin!=='https://iamjericho.github.io'||token.length<32)throw Error('Connect cloud on the production site before uploading or opening images.');
    if(!/^\/attachments(?:\/[a-f0-9-]+\.(?:png|jpg|webp))?$/.test(path))throw Error('Invalid image request.');
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
    try{const response=await fetch(endpoint+'/app'+path,{method:payload?'POST':'GET',signal:controller.signal,cache:'no-store',headers:{Authorization:'Bearer '+(window.BAuth.state?.token||''),'X-Device':window.BAuth.device,...(payload?{'Content-Type':'application/json'}:{})},...(payload?{body:JSON.stringify(payload)}:{})});if(!response.ok){const error=await response.json().catch(()=>({}));throw Error(error.error||'Image request failed.');}return await (payload?response.json():response.blob());}catch(error){if(error.name==='AbortError')throw Error('Image request timed out. Try again.');throw error;}finally{clearTimeout(timeout);}
  };
  window.blacksmithOwnerAccessRequest=async function(payload){if(payload)requireCurrentCloud();if(!token||!connected||paused)throw Error('Connect your owner cloud key before managing internal access.');const response=await fetch(endpoint+'/app/access',{method:payload?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+(window.BAuth.state?.token||''),'X-Device':window.BAuth.device,...(payload?{'Content-Type':'application/json'}:{})},...(payload?{body:JSON.stringify(payload)}:{})});const data=await response.json();if(!response.ok)throw Error((data.error||'Access request failed.').replace(/\bstaff\b/gi,'internal'));return data;};
  // Sign-in and remembered-session controls live on the login/Profile pages.
  for(const id of ['cloudSyncKey','rememberCloudSync','connectCloudSync','disconnectCloudSync']){const node=get(id);if(node){if(node.labels)for(const label of node.labels)label.hidden=true;node.hidden=true;}}
  box.querySelector('h3').textContent='Cloud saving';box.querySelector('p.note').textContent='Operational changes save automatically while you are signed in.';
  const controls=document.createElement('div');controls.className='actions account-controls';const logout=document.createElement('button');logout.type='button';logout.className='btn btn-secondary';logout.textContent='Sign out';logout.onclick=()=>window.BAuth.logout();controls.append(logout);const headerTools=document.createElement('div');headerTools.className='account-header-tools';headerTools.append(badge,controls);document.querySelector('.masthead').append(headerTools);const style=document.createElement('style');style.textContent='.cloud-recovery summary{cursor:pointer;min-height:44px;align-content:center}.cloud-recovery .btn{max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:left}.account-header-tools{grid-column:2;grid-row:1;justify-self:end;display:grid;justify-items:end;gap:8px;max-width:230px;margin-top:20px}.account-controls{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}.account-header-tools .cloud-state-badge{max-width:170px}@media(max-width:600px){.account-header-tools{margin-top:0;max-width:150px}}';document.head.append(style);
  window.BAuth.ready.then(async()=>{await pageReady;guardWrites=true;try{await prepareSyncStorage();}catch(error){paused=true;connected=false;status.textContent=syncErrorMessage(error)+' Automatic uploading is paused.';updateBadge();document.documentElement.classList.remove('auth-locked');return;}try{startupData=canonical(snapshot().data);}catch(_){}token=window.BAuth.state.token;if(window.blacksmithStaffMode){box.hidden=false;box.querySelector('h3').textContent='Cloud recovery';box.querySelector('p.note').textContent='Changes sync automatically. If this device needs attention, load the latest cloud copy. A verified recovery copy is kept in this browser and a backup download is started first.';get('saveCloudSync').hidden=true;get('uploadCloudSync').hidden=true;document.title='Internal page · Blacksmith';}await connect();document.documentElement.classList.remove('auth-locked');}).catch(()=>{});
  badge.addEventListener('click',event=>{if(!window.blacksmithStaffMode)return;event.preventDefault();window.blacksmithNavigateTab?.('data-storage');get('loadCloudSync').focus({preventScroll:true});});
  updateBadge();
})();
