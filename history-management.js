(()=>{
 const PREF='blacksmith-internal-items-v1',ACTIVE='blacksmith-ready-orders-v1',read=key=>JSON.parse(localStorage.getItem(key)|| (key===ACTIVE?'[]':'{}'));
 const panel=document.getElementById('orderHistoryPanel');if(!panel)return;
 const create=(tag,text,parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(parent)parent.append(e);return e;};
 function dialog(title,trigger){const d=create('dialog');d.className='order-management-dialog';const form=create('form',null,d);const h=create('h2',title,form);h.id='past-order-'+crypto.randomUUID();d.setAttribute('aria-labelledby',h.id);const error=create('p',null,form);error.setAttribute('role','alert');error.id=h.id+'-error';error.className='payment-error';document.body.append(d);const close=()=>{d.close();d.remove();(trigger?.isConnected?trigger:document.getElementById('addPastOrder'))?.focus({preventScroll:true});};d.addEventListener('cancel',e=>{e.preventDefault();close();});return {d,form,error,close};}
 function field(parent,label,type='text'){const wrapper=create('label',null,parent);create('span',label,wrapper);const input=create(type==='textarea'?'textarea':'input',null,wrapper);if(type!=='textarea')input.type=type;else input.rows=5;input.className='form-control';return input;}
 function actions(form,close,label){const row=create('div',null,form);row.className='order-edit-actions';const cancel=create('button','Cancel',row);cancel.type='button';cancel.addEventListener('click',close);const save=create('button',label,row);save.type='submit';save.className='btn btn-primary';}
 const key=name=>{const value=String(name||'').trim(),id=value.match(/<@!?(\d+)>/);return id?'discord:'+id[1]:value.toLowerCase().replace(/^@/,'');};
 function remembered(name){const target=key(name);if(!target||['unassigned order','your name'].includes(target))return '';return [...(read(PREF).orderHistory||[]),...read(ACTIVE)].filter(o=>key(o.name)===target&&o.orderName?.trim()).sort((a,b)=>(Date.parse(b.editedAt||b.createdAt||b.completedAt)||0)-(Date.parse(a.editedAt||a.createdAt||a.completedAt)||0))[0]?.orderName||'';}
 function updated(message){window.dispatchEvent(new Event('blacksmith-order-management-updated'));window.blacksmithNotify(message);}
 const discordIdFromName=name=>String(name||'').match(/<@!?(\d+)>/)?.[1];
 function normalizeHistoryName(value){
  const name=String(value||'').normalize('NFKC').trim().replace(/^#{1,6}\s+/,'').replace(/^@/,'').replace(/\s+/g,' ').toLowerCase();
  return ['unassigned order','your name'].includes(name)?'':name;
 }
 function historyCustomerNames(order){
  const values=discordIdFromName(order.name)?[order.orderName]:[order.name,order.orderName];
  return new Set(values.map(normalizeHistoryName).filter(Boolean));
 }
 function sharesCustomerName(order,names){
  return [...historyCustomerNames(order)].some(name=>names.has(name));
 }
 function matchingUnlinkedOrders(order,history){
  const names=historyCustomerNames(order);
  return history.filter(candidate=>candidate.id!==order.id
   &&!discordIdFromName(candidate.name)&&sharesCustomerName(candidate,names));
 }
 function saveName(order,trigger){
  const {d,form,error,close}=dialog('Edit customer',trigger);
  create('p',order.name,form);
  const discord=field(form,'Discord user ID or mention (optional)');
  const existingId=discordIdFromName(order.name);
  const historyAtOpen=read(PREF).orderHistory||[];
  const knownOrders=[...historyAtOpen,...read(ACTIVE)];
  const namesAtOpen=historyCustomerNames(order);
  const knownIds=new Set(knownOrders
   .filter(candidate=>sharesCustomerName(candidate,namesAtOpen))
   .map(candidate=>discordIdFromName(candidate.name))
   .filter(id=>id&&/^\d{17,20}$/.test(id)));
  const suggestedId=knownIds.size===1?[...knownIds][0]:'';
  discord.value=existingId||suggestedId;
  if(!existingId){
   const hint=knownIds.size>1?'Multiple Discord IDs use this name in Orders or History. Paste the correct ID or mention.'
    :suggestedId?'This ID was found on another order with the same name. Verify it before saving.'
    :'No Discord ID was found for this name. Paste the numeric user ID or a Discord mention to link orders.';
   create('p',hint,form).className='note';
  }
  discord.maxLength=25;
  discord.setAttribute('aria-describedby',error.id);
  const name=field(form,'Saved name (optional)');
  name.maxLength=120;
  const knownNames=new Map();
  if(existingId&&!order.orderName?.trim()){
   for(const candidate of knownOrders){
    if(discordIdFromName(candidate.name)!==existingId)continue;
    const normalized=normalizeHistoryName(candidate.orderName);
    if(normalized&&!knownNames.has(normalized))knownNames.set(normalized,candidate.orderName.trim());
   }
  }
  const suggestedName=knownNames.size===1?[...knownNames.values()][0]:'';
  name.value=order.orderName||suggestedName;
  if(suggestedName)create('p','This saved name was found on another order with the same Discord ID. Verify it before saving.',form).className='note';
  const matchSource={...order,orderName:order.orderName||suggestedName};
  const matches=matchingUnlinkedOrders(matchSource,historyAtOpen);
  const applyToMatches=field(form,'Also link '+matches.length+' other '+(matches.length===1?'order':'orders')+' with this customer name','checkbox');
  applyToMatches.parentElement.hidden=!matches.length;
  applyToMatches.className='';
  if(matches.length)create('p','Select this only if those orders belong to the same Discord user.',form).className='note';
  actions(form,close,'Save customer');
  discord.addEventListener('input',()=>{discord.removeAttribute('aria-invalid');error.textContent='';});
  form.addEventListener('submit',e=>{
   e.preventDefault();
   const value=discord.value.trim();
   const id=value.match(/^(\d{17,20})$/)?.[1]||value.match(/^<@!?(\d{17,20})>$/)?.[1];
   if(!id&&(applyToMatches.checked||value&&value!==existingId)){
    error.textContent='Enter a Discord user ID or a mention, such as <@123456789012345678>.';
    discord.setAttribute('aria-invalid','true');
    discord.focus();
    return;
   }
   try{
    const prefs=read(PREF),current=(prefs.orderHistory||[]).find(o=>o.id===order.id);
    if(!current)throw Error('This order is no longer in history. Refresh and try again.');
    if(current.name!==order.name||(current.orderName||'')!==(order.orderName||''))throw Error('The customer changed on another screen. Close and reopen this window.');
    const customerKey=key(current.name);
    const history=prefs.orderHistory||[];
    const copies=id&&customerKey&&!['unassigned order','your name'].includes(customerKey)&&!/<@!?\d+>/.test(current.name)
     ?history.filter(candidate=>candidate.id!==current.id&&!/<@!?\d+>/.test(candidate.name)&&window.blacksmithHistoryDuplicates.exact(current,candidate))
     :[];
    const matchingIds=new Set(matches.map(candidate=>candidate.id));
    const sameName=id&&applyToMatches.checked
     ?matchingUnlinkedOrders({...current,orderName:current.orderName||suggestedName},history).filter(candidate=>matchingIds.has(candidate.id))
     :[];
    const linked=new Set([...copies,...sameName]);
    const previousName=current.name;
    current.orderName=name.value.trim();
    if(id){
     if(!current.orderName&&!/<@!?\d+>/.test(previousName)&&!['unassigned order','your name'].includes(key(previousName)))current.orderName=previousName.trim();
     current.name='<@'+id+'>';
    }
    current.editedAt=new Date().toISOString();
    for(const copy of linked){
     if(!copy.orderName&&!['unassigned order','your name'].includes(key(copy.name)))copy.orderName=copy.name.trim();
     copy.name=current.name;
     copy.editedAt=current.editedAt;
    }
    localStorage.setItem(PREF,JSON.stringify(prefs));
    close();
    updated(linked.size?'Discord ID also added to '+linked.size+' other '+(linked.size===1?'order.':'orders.'):'Customer updated in Order History.');
   }catch(ex){error.textContent=ex.message;}
  });
  d.showModal();
  (existingId?name:discord).focus();
 }
 window.setupBlacksmithHistoryActions=(card,order)=>{
  const button=create('button','Edit customer',card);
  button.type='button';
  button.className='btn btn-secondary';
  button.setAttribute('aria-label','Edit customer for '+(order.orderName||order.name));
  button.addEventListener('click',()=>saveName(order,button));
 };
 const button=create('button','Add past order');button.id='addPastOrder';button.type='button';button.className='btn btn-primary';panel.querySelector('p').after(button);
 button.addEventListener('click',()=>{
  const {d,form,error,close}=dialog('Add past order',button);
  const paste=field(form,'Paste past orders','textarea');paste.required=true;paste.rows=10;paste.setAttribute('aria-describedby',error.id);
  const name=field(form,'Saved name (optional)');name.maxLength=120;let manualName=false;
  name.addEventListener('input',()=>{manualName=!!name.value.trim();});
  const preview=create('p','Paste one or more orders. Valid orders are saved; entries needing review stay here.',form);preview.setAttribute('role','status');
  paste.addEventListener('input',()=>{paste.removeAttribute('aria-invalid');error.textContent='';try{const result=window.parseBlacksmithPastOrders(paste.value,{partial:true}),blocks=result.orders;preview.textContent=(result.errors.length?result.errors.length+' entries need review. ':'')+blocks.length+' order'+(blocks.length===1?'':'s')+' found. '+(blocks.length>1?'Saved name applies only to a single order; remembered names are used for batches.':'Ready to save to completed History.');name.disabled=blocks.length!==1;if(!manualName)name.value=blocks.length===1?remembered(blocks[0].name):'';}catch(ex){preview.textContent=paste.value.trim()?ex.message:'Paste one or more orders, each starting with Name:.';}});
  actions(form,close,'Save to history');form.addEventListener('submit',e=>{e.preventDefault();try{
   const result=window.parseBlacksmithPastOrders(paste.value,{partial:true}),blocks=result.orders,prefs=read(PREF),history=prefs.orderHistory||[];
   const orders=blocks.map(source=>({id:crypto.randomUUID(),name:source.name,orderName:(blocks.length===1?name.value.trim():'')||remembered(source.name),body:source.body,items:source.items,count:source.count,quantityUnconfirmed:source.quantityUnconfirmed===true,payment:source.payment,starfallDiscount:source.starfallDiscount,delivery:source.delivery,faceToFace:!source.delivery&&source.faceToFace,reinforced:source.reinforced,paid:true,fulfilled:true,workStatus:'complete',priceLocked:true,room:'',vault:'',pin:'',pendingRoom:false,completedAt:null,createdAt:null,importedOrderAt:source.importedOrderAt||null,importedAt:new Date().toISOString(),historicalImport:true}));
   const {kept,skipped}=window.blacksmithHistoryDuplicates.filterIncoming(orders,history);
   if(kept.length){prefs.orderHistory=[...kept,...history];localStorage.setItem(PREF,JSON.stringify(prefs));}const message=kept.length+' order'+(kept.length===1?'':'s')+' saved to History. '+skipped.length+' exact duplicate'+(skipped.length===1?'':'s')+' skipped.';if(result.errors.length){paste.value=result.errors.map(entry=>entry.text.trim()).join('\n\n');name.value='';manualName=false;name.disabled=true;preview.textContent=message+' '+result.errors.length+' entries remain for review.';error.textContent=result.errors.map((entry,index)=>'Remaining entry '+(index+1)+': '+entry.message.replace(/^Order \d+: /,'')).join('\n');paste.setAttribute('aria-invalid','true');paste.focus();updated(message+' Entries needing review remain in the window.');return;}close();updated(kept.length+' order'+(kept.length===1?'':'s')+' saved to History. '+skipped.length+' exact duplicate'+(skipped.length===1?'':'s')+' skipped.');

  }catch(ex){error.textContent=ex.message;}});d.showModal();paste.focus();
 });
 const duplicateButton=create('button','Review duplicate orders');duplicateButton.type='button';duplicateButton.className='btn btn-secondary';button.after(duplicateButton);
 duplicateButton.addEventListener('click',()=>{
  const {d,form,error,close}=dialog('Review duplicate orders',duplicateButton);create('p','Duplicates match the customer, items, date and time. Orders at different times are legitimate repeats and are not listed. Orders without a recorded date are not treated as duplicates. Deleted copies can be restored here.',form);
  const list=create('div',null,form),status=create('p',null,form);status.setAttribute('role','status');
  const render=()=>{list.replaceChildren();const prefs=read(PREF),groups=window.blacksmithHistoryDuplicates.groups(prefs.orderHistory||[]);if(!groups.length)create('p','No matching duplicates found.',list);
   for(const group of groups){const section=create('section',null,list);create('h3',(group[0].orderName?group[0].orderName+' · ':'')+group[0].name,section);
    for(const [copyIndex,order] of group.entries()){const row=create('div',null,section);create('p','Copy '+(copyIndex+1)+' · '+(order.importedOrderAt?'Order date: ':order.completedAt?'Completed: ':'Date: ')+(order.importedOrderAt||order.completedAt?new Date(order.importedOrderAt||order.completedAt).toLocaleString():'Not recorded')+' · Payment: '+(order.payment||'Not recorded'),row);create('pre',order.items,row);const remove=create('button','Delete copy '+(copyIndex+1),row);remove.type='button';remove.className='btn btn-secondary';remove.setAttribute('aria-label','Delete copy '+(copyIndex+1)+' for '+(order.orderName||order.name)+' dated '+(order.importedOrderAt||order.completedAt||'not recorded'));remove.addEventListener('click',()=>{if(!window.confirm('Delete this copy from Order History? You can restore it in this review window.'))return;try{const data=read(PREF),found=(data.orderHistory||[]).find(o=>o.id===order.id);if(!found)throw Error('This copy is no longer in History.');data.deletedHistoryDuplicates=[...(data.deletedHistoryDuplicates||[]),found];data.orderHistory=data.orderHistory.filter(o=>o.id!==found.id);localStorage.setItem(PREF,JSON.stringify(data));updated('Duplicate copy removed from History.');render();status.textContent='Copy removed. Restore deleted copies is available below.';restore.focus();}catch(ex){error.textContent=ex.message;}});}}
  };
  const controls=create('div',null,form);controls.className='order-edit-actions';const restore=create('button','Restore deleted copies',controls);restore.type='button';restore.className='btn btn-secondary';restore.addEventListener('click',()=>{try{const prefs=read(PREF),deleted=prefs.deletedHistoryDuplicates||[],ids=new Set((prefs.orderHistory||[]).map(o=>o.id));prefs.orderHistory=[...(prefs.orderHistory||[]),...deleted.filter(o=>!ids.has(o.id))];prefs.deletedHistoryDuplicates=[];localStorage.setItem(PREF,JSON.stringify(prefs));updated('Deleted duplicate copies restored.');render();status.textContent=deleted.length+' copies restored.';}catch(ex){error.textContent=ex.message;}});const done=create('button','Close',controls);done.type='button';done.className='btn btn-secondary';done.addEventListener('click',close);render();d.showModal();done.focus();
 });
 window.dispatchEvent(new Event('blacksmith-order-management-updated'));
})();
