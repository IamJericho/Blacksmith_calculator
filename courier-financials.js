(function(){
  window.blacksmithTekAmount=function(payment){
    const match=String(payment||'').trim().match(/^((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(?:Tek(?:\s+Ceilings?)?|TC)$/i);
    const amount=match?Number(match[1].replaceAll(',','')):NaN;
    return Number.isFinite(amount)?amount:null;
  };
  window.blacksmithCourierAmounts=function(order){
    const quote=typeof order.payment==='string'?order.payment.trim():'';
    const total=window.blacksmithTekAmount(quote);
    let fee=null,source='missing';
    if(Number.isSafeInteger(order.courierPayout)&&order.courierPayout>=0){fee=order.courierPayout;source='recorded';}
    else if(order.delivery&&Number.isSafeInteger(total)&&total>=100){
      // Recover the standard included fee from the locked total, never current catalog prices.
      const candidate=total<=500?total-100:Math.floor(total/1.25);
      for(let base=Math.max(0,candidate-2);base<=candidate+2;base++){const delivery=Math.max(100,Math.ceil(base*.25));if(base+delivery===total){fee=delivery;source='quote-estimate';break;}}
    }
    return {fee,source,quoteText:quote||'Not recorded — confirm with the owner',collectText:order.paid?'0 — payment already received':quote||'Not recorded — confirm with the owner'};
  };
})();
