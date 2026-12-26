/* Prices and sale permissions are checked again on the server. The local snapshot
   keeps the catalog and saved bag usable offline, but can never enable payment. */
(() => {
  'use strict';
  const endpoint = 'https://rwqhoytrcguehzykgivy.supabase.co/functions/v1/kool-skool-checkout';
  const publicKey = 'sb_publishable_HMGv_4YOxNzOZ91iZBnszA_w604Qwsz';
  const unavailable = 'We couldn’t verify your bag. Try again in a moment.';
  const getJSON = async body => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(),body?.action==='session'?15500:5800);
    try {
      const res = await fetch(endpoint, {
        method:body?'POST':'GET', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
        signal:controller.signal, cache:'no-store', headers:{apikey:publicKey,...(body?{'Content-Type':'application/json'}:{})},
        body:body?JSON.stringify(body):undefined
      });
      if (!res.ok) throw Error(unavailable);
      return await res.json();
    } finally { clearTimeout(timer); }
  };

  function catalog(designs,server) {
    const items=new Map(), seen=new Set();
    for (const d of designs) {
      const source=server ? server.designs.find(p=>p.id===d.id) : d;
      if(!source || !source.variants?.length)throw Error(unavailable);
      const variants=source.variants.map(v=>{
        if (!/^[a-z0-9-]{1,65}$/.test(v.id) || seen.has(v.id) || typeof v.label!=='string' ||
            typeof v.price!=='number' || !(v.price>0 && v.price<10000))throw Error(unavailable);
        seen.add(v.id);
        return {id:v.id,label:v.label,price:v.price,available:true,limit:99,ready:!!server && v.ready===true};
      });
      items.set(d.id,{id:d.id, variants});
    }
    return items;
  }
  function snapshot(designs) { return catalog(designs); }
  async function load(designs) {
    const data=await getJSON();
    if(data?.currency!=='USD')throw Error(unavailable);
    return catalog(designs,data);
  }
  async function review(items) {
    const data=await getJSON({action:'review',items});
    if (data.currency!=='USD' || data.lines?.length!==items.length ||
        !data.lines.every((line,i)=>line.id===items[i].id && line.unit===Math.round(items[i].price*100) &&
          line.quantity===items[i].quantity) ||
        data.cents!==items.reduce((sum,line)=>sum+Math.round(line.price*100)*line.quantity,0))throw Error(unavailable);
    return data;
  }

  let script;
  function stripeJS() {
    if (!script) script=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='https://js.stripe.com/endive/stripe.js';
      s.async=true;
      s.onload=()=>resolve(window.Stripe);
      s.onerror=()=>{s.remove();script=null;reject(Error(unavailable));};
      document.head.append(s);
    });
    return script;
  }
  async function mount(items,requestId,onComplete) {
    const [Stripe,s]=await Promise.all([stripeJS(),getJSON({action:'session',items,requestId})]);
    if (!s.publishableKey?.startsWith('pk_live_') || !s.clientSecret || !s.sessionId?.startsWith('cs_live_')) throw Error(unavailable);
    return Stripe(s.publishableKey).createEmbeddedCheckoutPage({
      fetchClientSecret:async()=>s.clientSecret,
      onComplete:async()=>{
        let paid=false;
        try { paid=(await getJSON({action:'status',sessionId:s.sessionId})).paid===true; } catch {}
        onComplete(paid);
      }
    });
  }
  window.KSCheckout=Object.freeze({snapshot,load,review,mount});
})();
