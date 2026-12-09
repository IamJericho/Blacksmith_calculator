const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const context=(...files)=>{
 const window={},state=new Map(),localStorage={
  getItem:key=>state.get(key)??null,
  setItem:(key,value)=>state.set(key,value),
  removeItem:key=>state.delete(key)
 };
 for(const file of files)vm.runInNewContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),{
  window,localStorage,document:{getElementById:()=>null}
 });
 return {window,state,localStorage};
};
const ORDERS='blacksmith-ready-orders-v1',PREFS='blacksmith-internal-items-v1';
const fakeOrder={id:'sample-order',name:'Sample Customer',items:'2 Desmodus',historicalImport:true,importedOrderAt:'2026-10-01T00:15:00'};

test('backup validation accepts older name-only orders and rejects broken history records',()=>{
 const {window}=context('backup-validation.js');
 const make=data=>({format:'blacksmith-data',version:1,data});
 const valid=make({[ORDERS]:[fakeOrder],[PREFS]:{orderHistory:[]}});
 assert.equal(window.validateBlacksmithBackup(valid),valid);
 assert.throws(()=>window.validateBlacksmithBackup(make({[PREFS]:{orderHistory:[{...fakeOrder,items:null}]}})),/Order History entry 1 has an invalid item list/);
 assert.throws(()=>window.validateBlacksmithBackup(make({[ORDERS]:[{...fakeOrder,id:''}]})),/no internal order ID/);
});

test('archive failure leaves both active orders and history intact',()=>{
 const {window,state,localStorage}=context('order-operations.js');
 state.set(ORDERS,JSON.stringify([fakeOrder]));
 state.set(PREFS,JSON.stringify({orderHistory:[],other:true}));
 const write=localStorage.setItem;
 localStorage.setItem=(key,value)=>{
  if(key===PREFS)throw Error('storage full');
  write(key,value);
 };
 assert.throws(()=>window.blacksmithArchiveOrders([fakeOrder],[fakeOrder]),/storage full/);
 assert.deepEqual(JSON.parse(state.get(ORDERS)),[fakeOrder]);
 assert.deepEqual(JSON.parse(state.get(PREFS)),{orderHistory:[],other:true});
 localStorage.setItem=write;
 window.blacksmithArchiveOrders([fakeOrder],[fakeOrder]);
 assert.deepEqual(JSON.parse(state.get(ORDERS)),[]);
 assert.equal(JSON.parse(state.get(PREFS)).orderHistory[0].id,fakeOrder.id);
});

test('analytics read leaves storage intact and honors corrected dates',()=>{
 const {window,state}=context('material-analytics.js');
 window.blacksmithOrderMaterials=()=>({materials:{H:25},missing:[]});
 window.blacksmithAnalyticsItems=()=>({items:[{quantity:2}],missing:[]});
 const prefs=JSON.stringify({orderHistory:[fakeOrder],analyticsCraftingDates:{[fakeOrder.id]:'2026-09-30'}});
 state.set(PREFS,prefs);
 const {events,failures}=window.blacksmithAnalyticsUsage({includeItems:true});
 assert.equal(failures,0);
 assert.equal(events[0].date,'2026-09-30');
 assert.equal(events[0].count,2);
 assert.equal(state.get(PREFS),prefs);
 assert.equal(window.blacksmithUsageDate(fakeOrder.importedOrderAt),'2026-10-01');
 assert.equal(window.blacksmithUsageDate('2026-10-01T00:15:00Z'),'2026-09-30');
});

test('Tek and TC quotes use a shared numeric parser',()=>{
 const {window}=context('courier-financials.js');
 for(const payment of ['1,250 TC','1,250 Tek','1,250 Tek Ceilings'])assert.equal(window.blacksmithTekAmount(payment),1250);
 assert.equal(window.blacksmithTekAmount('12.5 TC'),12.5);
 assert.equal(window.blacksmithTekAmount('1,2 TC'),null);
 assert.equal(window.blacksmithTekAmount('25 Fiber'),null);
});
