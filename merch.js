(() => {
  'use strict';
  const designs = [
  {
    "id": 51,
    "name": "First Press Hoodie",
    "type": "Hoodies",
    "description": "A washed black pullover with the red and cream album artwork across the chest, just above the pouch pocket."
  },
  {
    "id": 65,
    "name": "Varsity 90 Tee",
    "type": "Tees",
    "description": "Washed black with the debut year in deep red and cream beneath an arched Kool Skool name.",
    "tile": 1
  },
  {
    "id": 60,
    "name": "Washed Script Hoodie",
    "type": "Hoodies",
    "description": "Tonal lettering across the chest of a washed charcoal pullover.",
    "tile": 0
  },
  {
    "id": 64,
    "name": "KS Collar Tee",
    "type": "Tees",
    "description": "A small cream KS over the heart with matching piping at the collar.",
    "tile": 0
  },
  {
    "id": 61,
    "name": "Club Zip Hoodie",
    "type": "Hoodies",
    "description": "Black zip front, a cream varsity monogram and a single stripe at each cuff.",
    "tile": 1
  },
  {
    "id": 66,
    "name": "Red Label Pocket Tee",
    "type": "Tees",
    "description": "A small red Kool Skool label on the chest pocket of a washed black tee.",
    "tile": 2
  },
  {
    "id": 62,
    "name": "Letterman Hooded Jacket",
    "type": "Hoodies",
    "description": "A black snap front with contrasting sleeves, a maroon KS patch and double stripes at the hem.",
    "tile": 2
  },
  {
    "id": 67,
    "name": "After Dark Tee",
    "type": "Tees",
    "description": "Tonal Kool Skool script across the front of a black drop-shoulder tee.",
    "tile": 3
  },
  {
    "id": 63,
    "name": "Studio Half Zip",
    "type": "Hoodies",
    "description": "Washed charcoal with a brass ring pull and a small script patch over the heart.",
    "tile": 3
  },
  {
    "id": 0,
    "name": "Signature Trucker",
    "type": "Hats",
    "description": "Cream Kool Skool script above a curved black brim with a breathable mesh back."
  },
  {
    "id": 44,
    "name": "Backstage Pick Hoodie",
    "type": "Hoodies",
    "description": "A small black and gold guitar pick over the heart on a black pullover.",
    "fourthwallId": "b40b76d5-dd03-4a92-b5fe-21e295ef6099"
  },
  {
    "id": 15,
    "name": "Maroon Varsity Zip Hoodie",
    "type": "Hoodies",
    "description": "Burgundy fleece, a full zip and cream varsity initials on the chest."
  },
  {
    "id": 3,
    "name": "The Iconic Socks",
    "type": "Socks",
    "description": "“Pull my man’s sock up!” Black crew socks with stacked cream lettering."
  },
  {
    "id": 18,
    "name": "Varsity Beanie",
    "type": "Beanies",
    "description": "Cream varsity initials on a deep burgundy ribbed cuff."
  },
  {
    "id": 1,
    "name": "Signature Hoodie",
    "type": "Hoodies",
    "description": "The original Kool Skool script in cream across the chest of a black heavyweight pullover.",
    "fourthwallId": "179768ba-438b-454b-af60-2c25fc7c31d0"
  },
  {
    "id": 9,
    "name": "1990 Trucker",
    "type": "Hats",
    "description": "Black script and a flash of red on a white front panel."
  },
  {
    "id": 37,
    "name": "Redline Tee",
    "type": "Tees",
    "description": "Cream album lettering and a red shadow on a heavyweight black tee."
  },
  {
    "id": 16,
    "name": "Blackout Beanie",
    "type": "Beanies",
    "description": "A black ribbed cuff with a tonal Kool Skool signature."
  },
  {
    "id": 40,
    "name": "Boombox Tee",
    "type": "Tees",
    "description": "A chrome boombox on a washed black heavyweight tee."
  },
  {
    "id": 35,
    "name": "Redline Hoodie",
    "type": "Hoodies",
    "description": "Red and cream lettering from the album on a black pullover."
  },
  {
    "id": 10,
    "name": "Red Label Trucker",
    "type": "Hats",
    "description": "A red and gold badge on an all-black trucker."
  },
  {
    "id": 32,
    "name": "Black Varsity Zip Hoodie",
    "type": "Hoodies",
    "description": "A black full-zip with a varsity KS on the chest."
  },
  {
    "id": 42,
    "name": "Drumline Tee",
    "type": "Tees",
    "description": "A snare drum and crossed sticks on black cotton."
  },
  {
    "id": 7,
    "name": "Red Label Beanie",
    "type": "Beanies",
    "description": "Black ribbed knit with a bold red mark on the cuff."
  },
  {
    "id": 8,
    "name": "Blackout Trucker",
    "type": "Hats",
    "description": "Tonal black script on a black mesh trucker."
  },
  {
    "id": 30,
    "name": "Minneapolis Fitted Cap",
    "type": "Hats",
    "description": "Minneapolis lettering on a fitted six-panel cap."
  },
  {
    "id": 29,
    "name": "Twin Star Trucker",
    "type": "Hats",
    "description": "A pair of stars flanking an oval badge on a mesh trucker."
  },
  {
    "id": 19,
    "name": "North Star Beanie",
    "type": "Beanies",
    "description": "A black pom beanie with gold detailing and the North Star."
  },
  {
    "id": 36,
    "name": "Home Plate Jersey",
    "type": "Tees",
    "description": "A black button-front baseball jersey with contrast piping and Kool Skool script."
  },
  {
    "id": 24,
    "name": "Silver Rope Trucker",
    "type": "Hats",
    "description": "Cream lettering, a red underline and a silver cord across the brim."
  }
];
  const dialog = document.getElementById('merch-dialog');
  if (!dialog || !designs.length) return;
  const api = window.KSCheckout;
  const batch = 8;
  const key = 'koolskool:merch-bag:v1';
  const dollars = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
  const money = amount => dollars.format(amount);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const byId = id => designs.find(p => p.id === Number(id));
  const find = s => dialog.querySelector(s);
  const categories = ['All', ...['Hoodies','Tees','Hats','Beanies','Socks'].filter(t => designs.some(p => p.type === t))];
  const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const bagIcon = icon('M5 8h14l1.5 13h-17L5 8Zm3 2V6a4 4 0 0 1 8 0v4');
  const back = icon('m14 5-7 7 7 7');
  let look = null, entering = false;
  let live = new Map(), options = new Map(), bag = new Map();
  let page = 'grid', group = 'All', shown = batch, item, choice, gridY = 0;
  let state = 'initial', error = '', warning = '', busy = false, attempt = 0, flight;
  const total = () => [...bag.values()].reduce((n,q) => n+q,0);
  const available = p => live.get(p.id)?.variants.filter(v => v.available) || [];
  const art = (p,v) => esc(v?.image || live.get(p.id)?.image || 'assets/img/stagewear-'+(p.tile==null?p.id:p.type.toLowerCase())+'.webp');
  const artClass = p => p.tile==null || live.has(p.id) ? '' : 'ks-cut ks-cut-'+p.tile;
  const focus = el => el?.focus({preventScroll:true});
  const max = v => Math.min(99, v.limit ?? 99);
  function persist() {
    try { localStorage.setItem(key, JSON.stringify([...bag])); } catch {}
  }

  dialog.innerHTML = `
    <div class="ks-top">
      <h2 id="ks-shop-title"><img alt="Kool Skool" src="assets/img/wordmark-320.webp" width="320" height="117"><em>Merch.</em></h2>
      <button type="button" class="ks-bag" data-bag>${bagIcon}<span>Bag</span><b>0</b></button>
      <button type="button" aria-label="Close shop" class="ks-x" data-dismiss>${icon('M5 5l14 14M19 5 5 19')}</button>
    </div>
    <div class="ks-content"></div>
    <div class="sr-only" role="status" aria-live="polite"></div>`;
  const pane = find('.ks-content'), bagButton = find('[data-bag]');
  const say = message => { find('[role="status"]').textContent = message; };
  function refreshBag() {
    const n = total();
    bagButton.querySelector('b').textContent = n;
    bagButton.setAttribute('aria-label','Shopping bag, '+n+(n===1?' item':' items'));
    bagButton.hidden = page === 'bag' || (!n && ![...options.values()].some(x => x.v.available));
  }
  function priceText(p, selected) {
    const prices = available(p).map(v => v.price);
    if (selected) return money(selected.price);
    if (prices.length) return (new Set(prices).size>1?'From ':'') + money(Math.min(...prices));
    if (live.has(p.id)) return 'Sold out';
    return state === 'loading' ? 'Checking availability…' : state === 'error' ? 'Preview' : 'Coming soon';
  }
  function retry() {
    return state === 'error' ? '<div class="ks-notice" role="status">Live availability is temporarily unavailable. <button data-retry>Try again</button></div>' : '';
  }

  function grid() {
    const rows = look ? look.pieces : designs.filter(p => group === 'All' || p.type === group)
      .sort((a,b) => Number(!!available(b).length) - Number(!!available(a).length));
    const count = rows.length, extra = Math.min(batch, count - shown);
    if (look) {
      pane.innerHTML = `
        <div class="ks-scene">
          <img class="ks-still" src="${esc(look.photo)}" alt="${esc(look.description)}">
          <div class="ks-pieces">
            <div class="ks-set-title">
              <h3 tabindex="-1">${esc(look.title)}</h3>
              <span>Look ${esc(look.number)}</span>
            </div>
            ${retry()}
            <ul class="ks-grid ks-set" aria-label="Pieces in this look">
              ${rows.map(p=>`
                <li><button class="ks-tile" data-detail="${p.id}">
                  <span class="ks-img ${artClass(p)}"><img src="${art(p)}" alt=""></span>
                  <span class="ks-name">${esc(p.name)}</span>
                  <span class="ks-price${available(p).length?' ks-live':''}">${priceText(p)}</span>
                  ${icon('m9 5 7 7-7 7')}
                </button></li>`).join('')}
            </ul>
            <button class="ks-main" data-catalog>Shop all ${designs.length} designs ${icon('M3 12h18m-7-7 7 7-7 7')}</button>
          </div>
        </div>`;
      return;
    }
    pane.innerHTML = `
      <div class="ks-filter" role="group" aria-label="Filter merchandise">
        ${categories.map(type => `<button data-type="${type}" aria-pressed="${group===type}">${type}</button>`).join('')}
        <span>${count} ${count===1?'design':'designs'}</span>
      </div>
      ${retry()}
      <ul class="ks-grid" aria-label="Merchandise">
        ${rows.slice(0,shown).map(p => `
          <li><button class="ks-tile" data-detail="${p.id}">
            <span class="ks-img ${artClass(p)}"><img loading="lazy" decoding="async" src="${art(p)}" alt=""></span>
            <span class="ks-name">${esc(p.name)}</span>
            <span class="ks-price${available(p).length?' ks-live':''}">${priceText(p)}</span>
          </button></li>`).join('')}
      </ul>
      <div class="ks-end">${extra>0?`<button class="ks-main" data-more>Show ${extra} more</button>`:''}
        <span>${Math.min(shown,count)} of ${count}</span>
      </div>`;
  }
  function detail() {
    const p = item, choices = live.get(p.id)?.variants || [], buy = available(p);
    if (!buy.some(v => v.id === choice)) choice = buy.length===1 ? buy[0].id : null;
    const v = buy.find(x => x.id === choice);
    const canAdd = v && (bag.get(v.id)||0) < max(v);
    pane.innerHTML = `
      <button data-all class="ks-back">${back} ${look ? esc(look.title) : 'All merch'}</button>
      <div class="ks-detail">
        <div class="ks-hero ${artClass(p)}"><img src="${art(p,v)}" alt="${esc(p.name)}"></div>
        <div class="ks-copy">
          <p class="ks-type">${esc(p.type)}</p>
          <h3 tabindex="-1">${esc(p.name)}</h3>
          <p class="ks-price">${priceText(p,v)}</p>
          ${p.description ? `<p class="ks-note">${esc(p.description)}</p>` : ''}
          ${retry()}
          ${buy.length ? `
          <div class="ks-sizes" role="group" aria-label="Choose an option">
            ${choices.map(x=>`<button data-variant="${esc(x.id)}" aria-pressed="${x===v}" ${x.available?'':'disabled'}>${esc(x.label)}</button>`).join('')}
          </div>
          <button data-add class="ks-main" ${canAdd?'':'disabled'}>${!v?'Select an option':canAdd?'Add to bag':'Maximum in bag'}</button>` :
            '<button class="ks-main" data-catalog>Shop all '+designs.length+' designs</button>'}
        </div>
      </div>`;
  }
  function showBag() {
    let cents = 0;
    const lines = [...bag].map(([id,q]) => {
      const {p,v} = options.get(id), amount = Math.round(v.price*100)*q;
      cents += amount;
      return `<li class="ks-line">
        <img alt="" src="${art(p,v)}">
        <div><strong>${esc(p.name)}</strong><span>${esc(v.label)}</span>
          <div class="ks-qty">
            <button data-minus="${id}" aria-label="Decrease ${esc(p.name)} quantity" ${q<=1?'disabled':''}>−</button>
            <b>${q}</b>
            <button data-plus="${id}" aria-label="Increase ${esc(p.name)} quantity" ${q>=max(v)?'disabled':''}>+</button>
            <button data-remove="${id}" aria-label="Remove ${esc(p.name)}">Remove</button>
          </div>
        </div>
        <strong>${money(amount/100)}</strong>
      </li>`;
    }).join('');
    pane.innerHTML = `
      <button data-all class="ks-back">${back} Continue shopping</button>
      <div class="ks-cart">
        <h3 tabindex="-1">Your bag</h3>
        ${warning?`<p class="ks-notice">${esc(warning)}</p>`:''}
        ${lines ? `
        <ul>${lines}</ul>
        <p class="ks-sum"><span>Subtotal</span><b>${money(cents/100)}</b></p>
        <p class="ks-note">Final price, shipping and taxes shown at checkout</p>
        <button data-checkout class="ks-main">${icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3')} Secure checkout</button>
        <p class="ks-small">Checkout by Fourthwall</p>` : '<p class="ks-note">Your bag is empty.</p>'}
        <p class="ks-alert" role="alert">${esc(error)}</p>
      </div>`;
  }
  function render() {
    refreshBag();
    if (page === 'detail') detail();
    else if (page === 'bag') showBag();
    else grid();
  }
  function go(where) {
    if (page === 'grid') gridY = dialog.scrollTop;
    page=where; error='';
    render();
    dialog.scrollTop = where === 'grid' ? gridY : 0;
    if (where !== 'grid') focus(find('h3'));
    else {
      const tile = item && find('[data-detail="'+item.id+'"]');
      focus(tile || find('.ks-set-title h3') || find('[data-type][aria-pressed="true"]'));
      if (tile) tile.scrollIntoView({block:'nearest'});
    }
  }
  function load() {
    if (flight) return;
    state = 'loading';
    flight = (async () => {
      let saved;
      try {
        live = await api.load(designs);
        state = 'ready';
      } catch {
        state = 'error';
        return;
      }
      options = new Map();
      for (const p of designs) for (const v of available(p)) options.set(v.id,{p,v});
      try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
      bag = new Map();
      warning = '';
      if (Array.isArray(saved)) for (const line of saved) {
        if (!Array.isArray(line)) continue;
        const [id,q] = line, v = options.get(id)?.v;
        if (!v || !Number.isSafeInteger(q) || q<1 || q>max(v)) warning='Some items or quantities were unavailable and were removed.';
        if (v && Number.isSafeInteger(q) && q>0) bag.set(id, Math.min(q,max(v)));
      }
    })().finally(() => {
      flight=null;
      if (!dialog.open) return;
      const active = document.activeElement;
      const restore = ['detail','type','all','more'].find(k=>active?.dataset?.[k] !== undefined);
      const oldY = dialog.scrollTop;
      render();
      dialog.scrollTop=oldY;
      if (restore) focus(find('[data-'+restore+'="'+active.dataset[restore]+'"]'));
      else if (pane.contains(document.activeElement) === false && active?.tagName === 'H3') focus(find('h3'));
      say(state === 'error' ? 'Unable to check availability.' : 'Collection updated.');
    });
  }
  async function checkout() {
    if (busy || !bag.size) return;
    busy = true;
    const job = ++attempt;
    const submit = find('[data-checkout]');
    submit.disabled=true;
    submit.textContent='Opening checkout…';
    find('.ks-alert').textContent='';
    try {
      const rows = Array.from(bag, ([id,quantity]) => ({id,quantity,price:options.get(id).v.price}));
      const url = await api.url(rows);
      if (dialog.open && attempt===job) location.assign(url);
    } catch (e) {
      if (attempt===job) {
        find('.ks-alert').textContent=e.message || 'Couldn’t open checkout. Please try again.';
        submit.disabled=false;
        submit.textContent='Secure checkout';
        focus(submit);
      }
    } finally {
      if (attempt===job) busy=false;
    }
  }
  function open(trigger, direct) {
    if (dialog.open) return;
    const selected=trigger?.dataset.lookIds;
    const scene=selected && trigger.querySelector('.look-shift img');
    look = scene ? {
      pieces:selected.split(',').map(byId).filter(Boolean),
      title:trigger.dataset.lookTitle, number:trigger.dataset.lookNumber,
      photo:scene.getAttribute('src'), description:scene.alt
    } : null;
    item=look ? null : direct;
    page=item?'detail':'grid';
    group='All'; shown=batch; gridY=0; choice=null; error='';
    if (state!=='ready') load();
    render();
    if (window.KSMerchOpen) window.KSMerchOpen(trigger);
    else dialog.showModal();
    dialog.scrollTop=0;
    focus(item || look ? find('h3') : find('[data-type="All"]'));
  }
  function close() {
    if (window.KSMerchClose) window.KSMerchClose();
    else dialog.close();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('close',()=>{
    busy=false; attempt++;
    dialog.classList.remove('ks-encore');
    document.querySelector('.ks-ticket')?.classList.remove('ks-torn');
    if (location.hash==='#shop') history.replaceState(history.state,'','#stagewear');
  });
  dialog.addEventListener('click',e=>{
    const target = e.target.closest('button');
    if (!target || target.disabled) return;
    const d=target.dataset;
    if ('dismiss' in d) return close();
    if (busy) return;
    if ('retry' in d) { load(); render(); focus(find('h3') || find('[data-type="All"]')); }
    else if ('catalog' in d) {
      look=null; group='All'; shown=batch; item=null; gridY=0;
      page='grid'; render(); dialog.scrollTop=0;
      focus(find('[data-type="All"]'));
    } else if ('all' in d) go('grid');
    else if ('bag' in d) go('bag');
    else if ('type' in d) {
      group=d.type; shown=batch; gridY=0; item=null;
      render(); dialog.scrollTop=0;
      focus(find('[data-type][aria-pressed="true"]'));
      say(find('.ks-filter span').textContent+' in '+group);
    } else if ('more' in d) {
      const first = shown;
      shown+=batch;
      grid();
      const added=dialog.querySelectorAll('[data-detail]')[first];
      focus(added);
      added?.scrollIntoView({block:'start'});
      say(find('.ks-end span').textContent+' displayed');
    } else if ('detail' in d) {
      item=byId(d.detail); choice=null; go('detail');
    } else if ('variant' in d) {
      choice=d.variant;
      detail(); focus(find('[data-variant][aria-pressed="true"]'));
      say(find('.ks-price').textContent);
    } else if ('add' in d) {
      const v=options.get(choice)?.v;
      if (!v || (bag.get(choice)||0)>=max(v)) return;
      bag.set(choice,(bag.get(choice)||0)+1);
      persist(); go('bag'); say(item.name+' added to your bag.');
    } else if ('plus' in d || 'minus' in d || 'remove' in d) {
      const id=d.plus||d.minus||d.remove, v=options.get(id)?.v;
      const q='remove' in d?0:bag.get(id)+('plus' in d?1:-1);
      if (!v || q>max(v)) return;
      if (q>0) bag.set(id,q); else bag.delete(id);
      persist(); error=''; render();
      const sel='[data-'+('plus' in d?'plus':'minus')+'="'+id+'"]:not(:disabled)';
      focus(find(sel) || find('[data-remove="'+id+'"]') || find('[data-all]'));
      say('Bag updated. '+total()+' items.');
    } else if ('checkout' in d) checkout();
  });
  const triggers='[data-merch-open],[data-merch-id]';
  document.querySelectorAll(triggers).forEach(el=>el.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click',e=>{
    const trigger=e.target.closest(triggers);
    if (!trigger || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (dialog.open || entering) return;
    if (trigger.matches('.ks-ticket') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      entering = true;
      trigger.classList.add('ks-torn');
      window.setTimeout(() => {
        entering = false;
        if (document.querySelector('dialog[open]')) { trigger.classList.remove('ks-torn'); return; }
        dialog.classList.add('ks-encore');
        open(trigger);
        window.setTimeout(()=>dialog.classList.remove('ks-encore'),900);
      },245);
      return;
    }
    open(trigger,trigger.hasAttribute('data-merch-id') ? byId(trigger.dataset.merchId) : null);
  });
  const deepLink=()=>{if (location.hash==='#shop') open(document.querySelector('[data-merch-open]'));};
  window.addEventListener('hashchange',deepLink);
  deepLink();
})();
