const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const KEY='blacksmith-ready-orders-v1',META='blacksmith-cloud-sync-meta-v1';
const backup=data=>({format:'blacksmith-data',version:1,savedAt:'2026-12-01',data:{[KEY]:data}});
async function fixture({fail=false,afterAdd,automatic=false,startupDefaults=false,persistedEdits=false,editDuringFetch=false,staff=false,wrongAccount=false,lateStartup=false,rejectLargeMeta=false,legacySnapshot=false,stateWriteFails=false,storedState=false,corruptRecoveryRead=false,missingState=false,fetchCloud,beforeStateWrite,validateBackup,readOnlyPreview=false,localSettings,startingData,baselineData,startOffline=false}={}){
 let enforceQuota=false;const records=new Map(),states=new Map();
 class Storage{constructor(){this.values=new Map()}getItem(k){return this.values.get(k)??null}setItem(k,v){if(enforceQuota&&rejectLargeMeta&&k===META&&JSON.parse(v).base){const error=Error('The quota has been exceeded.');error.name='QuotaExceededError';throw error;}this.values.set(k,String(v))}removeItem(k){this.values.delete(k)}}
 const externalWrite=Storage.prototype.setItem;
 const localStorage=new Storage(),sessionStorage=new Storage();localStorage.setItem(KEY,JSON.stringify([{id:'local-only'}]));
 if(startingData)for(const [key,value] of Object.entries(startingData))localStorage.setItem(key,JSON.stringify(value));
 if(localSettings)localStorage.setItem('blacksmith-internal-items-v1',JSON.stringify(localSettings));
 if(automatic)localStorage.setItem(META,JSON.stringify({revision:'old',base:JSON.stringify({[KEY]:[{id:'local-only'}]})}));
 if(startupDefaults)localStorage.setItem('blacksmith-occupied-pickup-locations-v1',JSON.stringify(['C|11']));
 if(persistedEdits)localStorage.setItem(KEY,JSON.stringify([{id:'unsynced-before-boot'}]));
 const nodes=new Map();class Element{constructor(){this.events={};this.children=[];this.dataset={};this.textContent='';this.value='';this.checked=false;this.hidden=false;this.style={}}set innerHTML(v){for(const match of v.matchAll(/id="([^"]+)"/g))nodes.set(match[1],new Element())}append(...v){this.children.push(...v)}prepend(...v){this.children.unshift(...v)}after(...nodes){this.siblings=[...(this.siblings||[]),...nodes];}replaceWith(){}replaceChildren(){this.children=[]}setAttribute(k,v){this[k]=v}querySelector(){return new Element()}addEventListener(k,f){this.events[k]=f}matches(){return false}click(){return this.events.click?.({})}focus(){}}
 nodes.set('dataStoragePanel',new Element());const masthead=new Element();let reloads=0,puts=0,poll;
 if(missingState)localStorage.setItem(META,JSON.stringify({revision:'old',storage:'indexeddb-v1'}));
 if(storedState){states.set('fake-owner',{account:'fake-owner',revision:'old',base:JSON.stringify(baselineData||{[KEY]:[{id:'local-only'}]})});localStorage.setItem(META,JSON.stringify({revision:'old',storage:'indexeddb-v1'}));}
 if(legacySnapshot)localStorage.setItem('blacksmith-before-auto-sync-v1',JSON.stringify(backup([{id:'legacy-safety'}])));enforceQuota=true;
 const indexedDB={open(){const req={};setImmediate(()=>{if(fail){req.onerror?.();return}req.result={close(){},transaction(name){const target=name==='sync-state'?states:records;const tx={objectStore(){return {add(record){target.set(record.id,structuredClone(record));afterAdd?.({setItem:(key,value)=>externalWrite.call(localStorage,key,value)});setImmediate(()=>tx.oncomplete?.())},put(record){setImmediate(()=>{beforeStateWrite?.({setItem:(key,value)=>externalWrite.call(localStorage,key,value)});if(stateWriteFails){tx.onerror?.();return;}target.set(record.account,structuredClone(record));tx.oncomplete?.()})},get(id){const r={};setImmediate(()=>{r.result=target.get(id);if(corruptRecoveryRead&&name==='copies'&&r.result)r.result={...r.result,json:'corrupted'};r.onsuccess?.()});return r},getAll(){const r={};setImmediate(()=>{r.result=[...target.values()];r.onsuccess?.()});return r}}}};return tx}};req.onsuccess?.()});return req}};
 const pageEvents={};const document={readyState:lateStartup?'loading':'complete',getElementById:id=>nodes.get(id),createElement:()=>new Element(),querySelector:()=>masthead,querySelectorAll:selector=>readOnlyPreview&&selector==='textarea'?[{value:'Sample pickup instructions',defaultValue:'',readOnly:true,matches:()=>false}]:[],head:new Element(),documentElement:{classList:{remove(){}}},addEventListener(name,fn){pageEvents[name]=fn},activeElement:null};
 const location={origin:'https://iamjericho.github.io',href:'https://iamjericho.github.io/Blacksmith_calculator/index.html',reload(){reloads++}};
 const events={},navigator={onLine:!startOffline};
 const window={blacksmithStaffMode:staff,BAuth:{initialStorage:startupDefaults?{accountId:wrongAccount?'other-account':'fake-owner',data:{[KEY]:persistedEdits?[{id:'unsynced-before-boot'}]:[{id:'local-only'}]}}:null,state:{token:'x'.repeat(40),account:{id:'fake-owner'}},hadLocalData:true,ready:Promise.resolve(),device:'fake'},indexedDB,addEventListener(name,fn){events[name]=fn}};
 window.validateBlacksmithBackup=validateBackup||((value)=>value);
 const context={window,document,location,localStorage,sessionStorage,Storage,indexedDB,crypto:require('node:crypto').webcrypto,navigator,MutationObserver:class{observe(){}},setInterval(fn){poll=fn;},setTimeout,clearTimeout,AbortController,Blob,URL,Event,console,fetch:async(_,options)=>{if(options.method==='PUT')puts++;if(fetchCloud)return fetchCloud(options);if(editDuringFetch)localStorage.setItem(KEY,JSON.stringify([{id:'edited-during-fetch'}]));return {ok:true,status:200,json:async()=>({revision:'new',backup:backup([{id:'cloud-only'}])})}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../app-sync.js','utf8'),context);if(lateStartup){localStorage.setItem('blacksmith-internal-items-v1',JSON.stringify({craftingOrdersProjectionVersion:1,items:{}}));pageEvents.DOMContentLoaded();}for(let i=0;i<12;i++)await new Promise(setImmediate);
 return {nodes,records,states,localStorage,poll,async setOnline(value){navigator.onLine=value;await events[value?'online':'offline']?.();},foreground:pageEvents.visibilitychange,get reloads(){return reloads},get puts(){return puts},async load(){await nodes.get('loadCloudSync').click();for(let i=0;i<8;i++)await new Promise(setImmediate)}};
}
test('failed durable backup blocks replacement and upload',async()=>{const f=await fixture({fail:true});await f.load();assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.match(f.nodes.get('cloudSyncStatus').textContent,/recovery storage/i)});
test('opening with a different cloud copy retains the exact local data before replacing it',async()=>{const f=await fixture();assert.equal(f.reloads,1);assert.equal(f.puts,0);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);const records=[...f.records.values()];assert.equal(records.length,1);assert.deepEqual(JSON.parse(records[0].json).data[KEY],[{id:'local-only'}]);assert.equal(records[0].account,'fake-owner')});
test('edits made during recovery storage are retained and stop replacement',async()=>{let orders=[{id:'local-only'}];const f=await fixture({fetchCloud:async()=>({ok:true,status:200,json:async()=>({revision:'new',backup:backup(orders)})}),afterAdd:storage=>storage.setItem(KEY,JSON.stringify([{id:'new-edit'}]))});orders=[{id:'cloud-only'}];await f.load();assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'new-edit'}]);assert.match(f.nodes.get('cloudSyncStatus').textContent,/Local data changed/)});
test('automatic cloud updates also retain a recovery copy',async()=>{const f=await fixture({automatic:true});assert.equal(f.reloads,1);assert.equal(f.records.size,1);assert.deepEqual(JSON.parse([...f.records.values()][0].json).data[KEY],[{id:'local-only'}]);assert.equal(f.puts,0)});

test('startup-only changes after a restore do not create a staff conflict when cloud advances',async()=>{const f=await fixture({automatic:true,startupDefaults:true,staff:true});assert.equal(f.reloads,1);assert.equal(f.puts,0);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);assert.equal(f.records.size,1);assert.deepEqual(JSON.parse([...f.records.values()][0].json).data['blacksmith-occupied-pickup-locations-v1'],['C|11']);});
test('existing local differences are retained in recovery and the cloud wins on open',async()=>{
 const f=await fixture({automatic:true,startupDefaults:true,persistedEdits:true,staff:true});
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);
 assert.deepEqual(JSON.parse([...f.records.values()][0].json).data[KEY],[{id:'unsynced-before-boot'}]);
});

test('edits during a cloud check are blocked',async()=>{
 const f=await fixture({automatic:true,editDuringFetch:true});
 assert.equal(f.reloads,0);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);
});



test('startup recovery also fails closed if the recovery write fails',async()=>{const f=await fixture({automatic:true,startupDefaults:true,staff:true,fail:true});assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);assert.match(f.nodes.get('cloudSyncStatus').textContent,/recovery storage/i);});

test('early baseline is captured inside the signed-in account storage namespace',()=>{
 let enforceQuota=false;const records=new Map(),states=new Map();
 class Storage{constructor(){this.values=new Map()}getItem(k){return this.values.get(k)??null}setItem(k,v){this.values.set(k,String(v))}removeItem(k){this.values.delete(k)}}
 const localStorage=new Storage();localStorage.setItem(KEY,JSON.stringify([{id:'fake-owner-data'}]));localStorage.setItem('account:fake-member:'+KEY,JSON.stringify([{id:'fake-member-data'}]));
 const auth={state:{account:{id:'fake-member',role:'member'}},request:()=>new Promise(()=>{})};
 const window={BAuth:auth,addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../auth-gate.js','utf8'),{Storage,localStorage,window,document:{documentElement:{classList:{add(){}}}}});
 assert.equal(auth.initialStorage.accountId,'fake-member');assert.equal(auth.initialStorage.data[KEY][0].id,'fake-member-data');
});

test('sync waits for remaining startup scripts before capturing derived state',async()=>{const f=await fixture({automatic:true,startupDefaults:true,staff:true,lateStartup:true});assert.equal(f.reloads,1);assert.equal(f.puts,0);assert.equal(f.records.size,1);assert.equal(JSON.parse([...f.records.values()][0].json).data['blacksmith-internal-items-v1'].craftingOrdersProjectionVersion,1);});

test('full comparison metadata is stored outside localStorage under quota pressure',async()=>{const f=await fixture({automatic:true,rejectLargeMeta:true});assert.equal(f.reloads,1);assert.equal(f.puts,0);const hint=JSON.parse(f.localStorage.getItem(META));assert.equal(Object.hasOwn(hint,'base'),false);assert.equal(hint.storage,'indexeddb-v1');assert.ok(f.states.get('fake-owner').base.includes('cloud-only'));});
test('legacy automatic backup is preserved in recovery storage before removal',async()=>{const f=await fixture({legacySnapshot:true});assert.equal(f.localStorage.getItem('blacksmith-before-auto-sync-v1'),null);const migrated=[...f.records.values()].find(r=>r.label==='Migrated automatic recovery copy');assert.deepEqual(JSON.parse(migrated.json).data[KEY],[{id:'legacy-safety'}]);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);assert.equal(f.puts,0);});
test('failed comparison migration preserves the original metadata and legacy backup',async()=>{const f=await fixture({automatic:true,legacySnapshot:true,stateWriteFails:true});assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.equal(JSON.parse(f.localStorage.getItem(META)).revision,'old');assert.ok(f.localStorage.getItem('blacksmith-before-auto-sync-v1'));assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);assert.match(f.nodes.get('cloudSyncStatus').textContent,/comparison state could not be saved/);});

test('a new page hydrates its full comparison baseline from IndexedDB',async()=>{const f=await fixture({storedState:true,rejectLargeMeta:true});assert.equal(f.reloads,1);assert.equal(f.puts,0);assert.equal(Object.hasOwn(JSON.parse(f.localStorage.getItem(META)),'base'),false);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);});
test('legacy recovery copy is not removed if the migrated copy fails verification',async()=>{const f=await fixture({legacySnapshot:true,corruptRecoveryRead:true});assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.ok(f.localStorage.getItem('blacksmith-before-auto-sync-v1'));assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);assert.match(f.nodes.get('cloudSyncStatus').textContent,/verification failed/);});

test('missing comparison state pauses startup but explicit cloud recovery remains available',async()=>{const f=await fixture({missingState:true,staff:true});assert.equal(f.reloads,0);assert.equal(f.puts,0);assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);assert.match(f.nodes.get('cloudSyncStatus').textContent,/comparison record is missing/);await f.load();assert.equal(f.reloads,1);assert.equal(f.puts,0);assert.deepEqual(JSON.parse([...f.records.values()][0].json).data[KEY],[{id:'local-only'}]);});

test('network and upstream load failures are distinguishable and preserve local data',async()=>{
 for(const [fetchCloud,message] of [
  [async()=>{throw new TypeError('Load failed');},/browser could not reach the cloud sync service/],
  [async()=>({ok:false,status:502,json:async()=>({error:'Load failed'})}),/Cloud load failed \(HTTP 502\). Load failed/]
 ]){
  const f=await fixture({fetchCloud});
  await f.load();
  assert.match(f.nodes.get('cloudSyncStatus').textContent,message);
  assert.match(f.nodes.get('cloudSyncStatus').textContent,/Automatic uploading is paused/);
  assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);
  assert.equal(f.reloads,0);
  assert.equal(f.puts,0);
 }
});

test('automatic sync rechecks a transient service failure and resumes when copies agree',async()=>{
 let calls=0;
 const f=await fixture({fetchCloud:async()=>{
  if(++calls===1)return {ok:false,status:503,json:async()=>({error:'Unavailable'})};
  return {ok:true,status:200,json:async()=>({revision:'same',backup:backup([{id:'local-only'}])})};
 }});
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/HTTP 503/);
 await f.poll();
 assert.equal(calls,2);
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/Cloud connected/);
 assert.equal(f.puts,0);
 assert.equal(f.reloads,0);
});

test('a browser that reports online still blocks edits during an upstream outage',async()=>{
 let calls=0;
 const f=await fixture({storedState:true,fetchCloud:async()=>{
  if(++calls===1)return {ok:false,status:503,json:async()=>({error:'Unavailable'})};
  return {ok:true,status:200,json:async()=>({revision:'old',backup:backup([{id:'cloud-only'}])})};
 }});
 assert.throws(()=>f.localStorage.setItem(KEY,'[]'),/Changes are blocked/);
 assert.throws(()=>f.localStorage.removeItem(KEY),/Changes are blocked/);
 await f.poll();
 assert.equal(f.puts,0);
 assert.equal(f.reloads,1);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);
});

test('going offline prevents writes and reconnect loads a newer copy without uploading',async()=>{
 let cloud={revision:'old',backup:backup([{id:'local-only'}])};
 const f=await fixture({storedState:true,fetchCloud:async()=>({ok:true,status:200,json:async()=>cloud})});
 await f.setOnline(false);
 assert.throws(()=>f.localStorage.setItem(KEY,'[]'),/Changes are blocked/);
 assert.equal(JSON.parse(f.localStorage.getItem(KEY))[0].id,'local-only');
 cloud={revision:'new',backup:backup([{id:'cloud-only'}])};
 await f.setOnline(true);
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.equal(JSON.parse(f.localStorage.getItem(KEY))[0].id,'cloud-only');
});

test('failed restore metadata write keeps a newer local edit and pauses future startup',async()=>{
 const f=await fixture({stateWriteFails:true,beforeStateWrite(storage){
  storage.setItem(KEY,JSON.stringify([{id:'newer-edit'}]));
 }});
 await f.load();
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'newer-edit'}]);
 assert.equal(JSON.parse(f.localStorage.getItem(META)).storage,'restore-in-progress');
 assert.equal(f.reloads,0);
 assert.equal(f.puts,0);
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/comparison state could not be saved/);
});

test('malformed cloud orders are rejected before replacing device data',async()=>{
 const window={};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../backup-validation.js','utf8'),{window});
 const f=await fixture({validateBackup:window.validateBlacksmithBackup,fetchCloud:async()=>({
  ok:true,status:200,json:async()=>({revision:'bad',backup:backup([null])})
 })});
 await f.load();
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/Orders entry 1 is not an order record/);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'local-only'}]);
 assert.equal(f.records.size,0);
 assert.equal(f.reloads,0);
});

test('read-only pickup previews do not block an automatic cloud update',async()=>{
 const f=await fixture({automatic:true,readOnlyPreview:true});
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);
});

test('a crafting projection persisted on an untouched phone does not block a newer cloud revision',async()=>{
 const f=await fixture({storedState:true,localSettings:{craftingOrdersProjectionVersion:1,items:{},previousCraftingItems:{}}});
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),[{id:'cloud-only'}]);
});

test('a newer backup already containing this device’s order, settings, and occupancy edits can load',async()=>{
 const settings='blacksmith-internal-items-v1',rooms='blacksmith-occupied-pickup-locations-v1';
 const baseline={[KEY]:[{id:'existing'}],[settings]:{orderHistory:[]},[rooms]:[]};
 const local={[KEY]:[{id:'existing'},{id:'added'}],[settings]:{orderHistory:[],outsidePickupPins:{'C|11':'1000'}},[rooms]:['C|11']};
 const cloud={[KEY]:[...local[KEY],{id:'cloud-only'}],[settings]:{...local[settings],offlinePickupLocations:['A|11']},[rooms]:['C|11','C|12']};
 const f=await fixture({storedState:true,startingData:local,baselineData:baseline,fetchCloud:async()=>({
  ok:true,status:200,json:async()=>({revision:'new',backup:{...backup([]),data:cloud}})
 })});
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),cloud[KEY]);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(rooms)),cloud[rooms]);
 assert.deepEqual(JSON.parse([...f.records.values()][0].json).data,local);
});


test('conflict details identify order fields and rooms without printing private values',async()=>{
 const settings='blacksmith-internal-items-v1',rooms='blacksmith-occupied-pickup-locations-v1';
 const order={id:'sample-order',orderName:'Sample customer',privateNotes:'original'};
 const baseline={[KEY]:[order],[settings]:{outsidePickupPins:{'C|11':'1000'}},[rooms]:[]};
 const local={[KEY]:[{...order,privateNotes:'private local text'}],[settings]:{outsidePickupPins:{'C|11':'1111'}},[rooms]:[]};
 const cloud={[KEY]:[order],[settings]:{outsidePickupPins:{'C|11':'2222'}},[rooms]:['C|12']};
 let latest={revision:'old',backup:{...backup([]),data:baseline}};
 const f=await fixture({storedState:true,startingData:baseline,baselineData:baseline,fetchCloud:async()=>({
  ok:true,status:200,json:async()=>latest
 })});
 for(const [key,value] of Object.entries(local))f.localStorage.setItem(key,JSON.stringify(value));
 latest={revision:'new',backup:{...backup([]),data:cloud}};
 await f.foreground();
 const panel=f.nodes.get('cloudSyncStatus').siblings.find(node=>node.id==='cloudSyncDifferences');
 assert.equal(panel.hidden,false);
 const text=node=>[node.textContent,...node.children.map(text)].join(' ');
 const report=text(panel);
 assert.match(report,/Sample customer.*This device changed.*Private notes/);
 assert.match(report,/Outside-room PIN · C11 · Both changed/);
 assert.match(report,/Vault C12 · Cloud changed · Occupied in cloud/);
 assert.doesNotMatch(report,/1111|2222|private local text/);
 assert.equal(f.puts,0);
 assert.equal(f.reloads,0);
});

test('zero versus omitted packed quantities do not block cloud catch-up',async()=>{
 const baseline={[KEY]:[{id:'existing'}]};
 const local={[KEY]:[{id:'existing',packedItems:{'tier1|Gas Mask':0}}]};
 const cloud={[KEY]:[{id:'existing',paid:true}]};
 const f=await fixture({storedState:true,startingData:local,baselineData:baseline,fetchCloud:async()=>({
  ok:true,status:200,json:async()=>({revision:'new',backup:{...backup([]),data:cloud}})
 })});
 assert.equal(f.reloads,1);
 assert.equal(f.puts,0);
 assert.deepEqual(JSON.parse(f.localStorage.getItem(KEY)),cloud[KEY]);
});

test('different packed quantities remain protected and are shown item by item',async()=>{
 const order=qty=>({id:'sample',packedItems:{'tier1|Gas Mask':qty}});
 let latest={revision:'old',backup:backup([order(1)])};
 const f=await fixture({storedState:true,startingData:{[KEY]:[order(1)]},fetchCloud:async()=>({
  ok:true,status:200,json:async()=>latest
 })});
 f.localStorage.setItem(KEY,JSON.stringify([order(2)]));
 latest={revision:'new',backup:backup([order(3)])};
 await f.foreground();
 assert.equal(f.reloads,0);
 assert.equal(f.puts,0);
 const panel=f.nodes.get('cloudSyncStatus').siblings.find(node=>node.id==='cloudSyncDifferences');
 const text=node=>[node.textContent,...node.children.map(text)].join(' ');
 assert.match(text(panel),/Packed Gas Mask · Both changed · This device: 2 · Cloud: 3 · Last sync: 1/);
});

test('an eligible active-order edit sends only changed records without a pre-save download',async()=>{
 const one={id:'one',paid:false},two={id:'two',paid:false};
 const calls=[];
 const f=await fixture({
  startingData:{[KEY]:[one,two]},
  fetchCloud:async options=>{
   calls.push(options.method);
   if(options.method==='POST'){
    assert.deepEqual(JSON.parse(options.body),{
     revision:'cloud-1',changes:[{path:[KEY],record:'one',before:[one],after:[{...one,paid:true}]}]
    });
    return {ok:true,status:200,json:async()=>({revision:'cloud-2',rebased:false})};
   }
   return {ok:true,status:200,json:async()=>({revision:'cloud-1',backup:backup([one,two]),dataPatch:true})};
  }
 });
 f.localStorage.setItem(KEY,JSON.stringify([{...one,paid:true},two]));
 await f.nodes.get('saveCloudSync').click();
 for(let i=0;i<8;i++)await new Promise(setImmediate);
 assert.deepEqual(calls,['GET','POST']);
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/Cloud saved at/);
 assert.equal(f.reloads,0);
});

test('one save sends individual inventory, history and blueprint changes together',async()=>{
 const preferences='blacksmith-internal-items-v1',inventory='blacksmith-material-inventory-v1';
 const old={id:'old'},entry={id:'new'},data={[KEY]:[],[preferences]:{orderHistory:[old],blueprintEdits:{sample:{displayName:'Old'}}},[inventory]:{F:{dedis:1}}};
 const calls=[];
 const f=await fixture({startingData:data,fetchCloud:async options=>{
  calls.push(options.method);
  if(options.method==='POST'){
   assert.deepEqual(JSON.parse(options.body).changes,[
    {path:[inventory,'F'],before:[{dedis:1}],after:[{dedis:2}]},
    {path:[preferences,'blueprintEdits','sample'],before:[{displayName:'Old'}],after:[{displayName:'New'}]},
    {path:[preferences,'orderHistory'],record:'new',before:[],after:[entry],prepend:true}
   ]);
   return {ok:true,status:200,json:async()=>({revision:'cloud-2',rebased:false})};
  }
  return {ok:true,status:200,json:async()=>({revision:'cloud-1',dataPatch:true,backup:{...backup([]),data}})};
 }});
 f.localStorage.setItem(inventory,JSON.stringify({F:{dedis:2}}));
 f.localStorage.setItem(preferences,JSON.stringify({orderHistory:[entry,old],blueprintEdits:{sample:{displayName:'New'}}}));
 await f.nodes.get('saveCloudSync').click();
 for(let i=0;i<8;i++)await new Promise(setImmediate);
 assert.deepEqual(calls,['GET','POST']);
 assert.match(f.nodes.get('cloudSyncStatus').textContent,/Cloud saved at/);
});
