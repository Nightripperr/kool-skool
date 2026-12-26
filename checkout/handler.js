// The shop is public. No service role, order database or client-supplied price is used.
import { designs } from './catalog.js';
const origins = new Set(['https://koolskoolmusic.com','https://www.koolskoolmusic.com']);
const variants = new Map(designs.flatMap(d => d.variants.map(v=>[v.id,{...v, name:d.name, design:d.id}])));
const stripeApi = 'https://api.stripe.com/v1/checkout/sessions';
const apiVersion = '2026-12-16.endive';
const invalid = 'Please review your bag and try again.';
const unavailable = 'Payments are not open yet. Your bag is saved on this device.';

function settings(env) {
  const key = env('KS_STRIPE_SECRET_KEY') || '';
  const publishable = env('KS_STRIPE_PUBLISHABLE_KEY') || '';
  const rate = env('KS_STRIPE_SHIPPING_RATE') || '';
  const countries = (env('KS_SHIP_TO') || '').split(',').map(x=>x.trim()).filter(Boolean);
  const released = new Set((env('KS_RELEASED_SKUS') || '').split(',').map(x=>x.trim()));
  // Never expose a test form on the public store. A supplier must be approved per SKU.
  const enabled = /^([rs]k)_live_[A-Za-z0-9]+$/.test(key) && /^pk_live_[A-Za-z0-9]+$/.test(publishable)
    && /^shr_[A-Za-z0-9]+$/.test(rate) && countries.length>0 && countries.every(x=>/^[A-Z]{2}$/.test(x));
  const ready = v => enabled && released.has(v.id) && v.label !== 'Size pending';
  return {key, publishable, rate, countries, ready};
}
function quote(items,settings) {
  if (!Array.isArray(items) || !items.length || items.length>100) return null;
  const used = new Set(), lines=[];
  let cents=0;
  for (const item of items) {
    const v=variants.get(item?.id);
    if (!v || used.has(v.id) || !Number.isSafeInteger(item.quantity) || item.quantity<1 || item.quantity>99) return null;
    used.add(v.id);
    const unit=Math.round(v.price*100);
    // Clients may include their displayed price for stale-price detection only.
    if (item.price !== v.price) return null;
    cents+=unit*item.quantity;
    lines.push({id:v.id,name:v.name,label:v.label,unit,quantity:item.quantity,ready:settings.ready(v)});
  }
  return {lines,cents,currency:'USD',payable:lines.every(x=>x.ready)};
}
async function stripe(url, key, request, body) {
  const headers={'Authorization':'Bearer '+key,'Stripe-Version':apiVersion};
  if(body) {
    headers['Content-Type']='application/x-www-form-urlencoded';
    headers['Idempotency-Key']='kool-skool-'+request;
  }
  const res=await fetch(url,{method:body?'POST':'GET',headers,body,redirect:'error',signal:AbortSignal.timeout(11500)});
  if(!res.ok) throw new Error('Service unavailable');
  return res.json();
}
function sessionFields(order,cfg) {
  const form=new URLSearchParams({
    mode:'payment',ui_mode:'embedded_page',redirect_on_completion:'never',
    'payment_method_types[0]':'card','metadata[shop]':'kool-skool',
    'shipping_options[0][shipping_rate]':cfg.rate,'automatic_tax[enabled]':'true'
  });
  cfg.countries.forEach((country,i)=>form.set('shipping_address_collection[allowed_countries]['+i+']',country));
  order.lines.forEach((line,i)=>{
    const field='line_items['+i+']', price=field+'[price_data]';
    form.set(field+'[quantity]', String(line.quantity));
    form.set(price+'[currency]', 'usd');
    form.set(price+'[unit_amount]', String(line.unit));
    form.set(price+'[product_data][name]', line.name+' — '+line.label);
    form.set(price+'[product_data][metadata][sku]',line.id);
  });
  return form;
}
export async function handle(req,env,validKey) {
  const origin=req.headers.get('origin');
  if (!origins.has(origin)) return new Response(null,{status:403});
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey,content-type',
    'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store','Vary':'Origin'};
  const reply=(data,status=200)=>Response.json(data,{headers,status});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(!validKey || req.headers.get('apikey')!==validKey)return reply({error:'Access denied'},401);
  const cfg=settings(env);
  if(req.method==='GET'){
    return reply({currency:'USD',designs:designs.map(p=>({id:p.id,variants:p.variants.map(v=>({...v,ready:cfg.ready(v)}))}))});
  }
  if(req.method!=='POST')return reply({error:invalid},405);
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>24576)return reply({error:invalid},400);
  let body;
  try {const raw=await req.text(); if(raw.length>24576)throw Error();body=JSON.parse(raw);}
  catch {return reply({error:invalid},400)}
  try {
    if(body?.action==='status' && cfg.key && /^cs_live_[a-zA-Z0-9]{12,200}$/.test(body.sessionId)) {
      const result=await stripe(stripeApi+'/'+body.sessionId,cfg.key);
      if(result.metadata?.shop!=='kool-skool'||result.id!==body.sessionId)return reply({error:invalid},404);
      return reply({paid:result.status==='complete' && result.payment_status==='paid'});
    }
    const order=quote(body?.items,cfg);
    if (!order)return reply({error:invalid},400);
    if (body.action==='review')return reply(order);
    if(body.action!=='session'||!/^[a-f0-9-]{36}$/i.test(body.requestId))return reply({error:invalid},400);
    if(!order.payable)return reply({error:unavailable},409);
    const session=await stripe(stripeApi,cfg.key,body.requestId,sessionFields(order,cfg));
    if(!session.client_secret||!session.livemode||session.amount_subtotal!==order.cents||session.currency!=='usd')throw Error();
    return reply({publishableKey:cfg.publishable,clientSecret:session.client_secret,sessionId:session.id});
  }catch{return reply({error:'Payment service unavailable. Please try again.'},502)}
}
