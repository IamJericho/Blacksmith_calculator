(()=>{
  const ordersKey='blacksmith-ready-orders-v1',settingsKey='blacksmith-internal-items-v1';
  const occupiedKey='blacksmith-occupied-pickup-locations-v1';
  const sections=new Set([ordersKey,settingsKey,occupiedKey,'blacksmith-material-inventory-v1','blacksmith-restock-total-minimums-v2']);
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

  function validateOrders(orders,label){
    if(!Array.isArray(orders))throw Error(label+' must be an order list.');
    for(const [index,order] of orders.entries()){
      const prefix=label+' entry '+(index+1);
      if(!record(order))throw Error(prefix+' is not an order record.');
      if(typeof order.id!=='string'||!order.id.trim())throw Error(prefix+' has no internal order ID.');
      if(typeof order.name!=='string')throw Error(prefix+' has an invalid customer field.');
      if(typeof order.items!=='string')throw Error(prefix+' has an invalid item list.');
    }
  }

  window.validateBlacksmithBackup=function(backup){
    if(!record(backup)||backup.format!=='blacksmith-data'||backup.version!==1||!record(backup.data)){
      throw Error('This is not a supported Blacksmith backup.');
    }
    for(const [key,value] of Object.entries(backup.data)){
      if(!sections.has(key))throw Error('Backup contains an unknown data section.');
      if(key===ordersKey)validateOrders(value,'Orders');
      else if(key===occupiedKey){
        if(!Array.isArray(value)||value.some(location=>typeof location!=='string'))throw Error('Outside-room occupancy must be a list of locations.');
      }else if(!record(value))throw Error('Invalid data in '+key+'.');
    }
    const settings=backup.data[settingsKey];
    if(settings&&Object.hasOwn(settings,'orderHistory'))validateOrders(settings.orderHistory,'Order History');
    return backup;
  };
})();
