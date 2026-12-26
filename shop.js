// The preview is strictly an inquiry list. Only provider-issued variants can reach checkout.
(() => {
  'use strict';
  const shop = document.querySelector('#shop');
  if (!shop) return;
  const find = selector => shop.querySelector(selector);
  const api = window.KoolShop;
  const grid = find('#shop-grid'), tools = find('#shop-filter'), lines = find('#bag-lines');
  const submit = find('.bag-submit'), feedback = find('#shop-feedback'), intro = find('#shop-intro');
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const sizes = ['S','M','L','XL','2XL','3XL'];
  const previews = [
    [8, 'Blackout Trucker', 'Black rope & mesh'],
    [13, '1990 Washed Hoodie', 'Vintage charcoal'],
    [23, 'City Lights Tee', 'Minneapolis in purple'],
    [3, 'The Iconic Socks', '“Pull my man’s sock up!”'],
    [12, 'Blackout Hoodie', 'Black on black'],
    [9, '1990 Trucker', 'Ivory & black'],
    [7, 'Red Label Beanie', 'Black rib knit'],
    [21, 'Minneapolis Tee', 'Washed black & cream'],
    [16, 'Blackout Beanie', 'Tonal script'],
    [0, 'Signature Trucker', 'Black & cream'],
    [14, 'Pass the Mic Hoodie', 'Black & bronze'],
    [20, 'Blackout Tee', 'Tonal script'],
    [18, 'Varsity Beanie', 'Burgundy & cream'],
    [10, 'Red Label Trucker', 'Gold rope & mesh'],
    [1, 'Signature Hoodie', 'Black & cream'],
    [17, 'Fisherman Beanie', 'Natural & red'],
    [22, 'Pass the Mic Tee', 'Black & gold'],
    [15, 'Varsity Zip Hoodie', 'Washed burgundy'],
    [11, 'Varsity Trucker', 'Burgundy corduroy'],
    [19, 'North Star Beanie', 'Striped pom knit']
  ].map(([key, name, note]) => {
    const choices = /Hoodie|Tee/.test(name) ? sizes : /Socks/.test(name) ? ['S','M','L','XL'] : ['One size'];
    return { name, note, image: 'assets/img/stagewear-' + key + '.webp',
      variants: choices.map(s => ({id: 'sample-' + key + '-' + s, name: s, available: true})) };
  });
  const category = name => /beanie|knit hat/i.test(name) ? 'Beanies' : /hat|cap|trucker/i.test(name) ? 'Hats'
    : /hood|sweatshirt/i.test(name) ? 'Hoodies' : /tee|shirt/i.test(name) ? 'Tees' : /sock/i.test(name) ? 'Socks' : 'More';
  const el = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  function photo(p) {
    const img = el('img');
    img.width = img.height = 627;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = p.image || 'assets/img/wordmark-640.webp';
    img.alt = '';
    return img;
  }
  let live = false, busy = false, storage, catalog, filter = 'All', previousRequest = '';
  const variants = new Map(), bag = new Map();
  const items = () => Array.from(bag, ([id, quantity]) => ({ id, quantity }));
  function button(label, cls, fn) {
    const b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function change(id, delta) {
    if (busy) return;
    const next = Math.max(0, Math.min(99, (bag.get(id) || 0) + delta));
    if (next) bag.set(id, next); else bag.delete(id);
    try { localStorage.setItem(storage, JSON.stringify(items())); } catch {}
    paintBag();
  }
  function paintBag() {
    let qty = 0, cents = 0;
    lines.replaceChildren();
    feedback.textContent = '';
    for (const [id, count] of bag) {
      const {p,v} = variants.get(id);
      qty += count;
      const row = el('li'), title = el('div','line-title',p.name);
      const price = Math.round((v.amount || 0) * 100) * count;
      cents += price;
      title.append(el('small','',v.name + (live ? ' · ' + money.format(price / 100) : '')));
      const group = el('div','line-qty');
      const modify = (label, step, action) => {
        const btn = button(label,'', () => {
          const index = [...lines.children].indexOf(row);
          change(id,step);
          const same = [...lines.children].find(r => r.dataset.variant === id);
          const focus = same?.querySelectorAll('button')[step === 1 ? 1 : 0];
          (focus && !focus.disabled ? focus : lines.children[Math.min(index,bag.size-1)]?.querySelector('button') || find('#shop-bag')).focus({preventScroll:true});
        });
        btn.setAttribute('aria-label', action + ' ' + p.name + ' ' + v.name);
        btn.disabled = step === 1 && count >= 99;
        return btn;
      };
      row.dataset.variant = id;
      group.append(modify('−',-1,'Decrease'),el('span','',count),modify('+',1,'Increase'));
      row.append(photo(p),title,group,modify('Remove',-count,'Remove'));
      lines.append(row);
    }
    find('#shop-count').textContent = 'Bag (' + qty + ')';
    find('.bag-empty').hidden = !!qty;
    find('.bag-foot').hidden = !qty;
    find('#bag-info').textContent = live ? 'Subtotal ' + money.format(cents / 100) + ' · Shipping and taxes at checkout'
      : 'Preview only. Ask the band about prices and sizes. No payment is taken.';
    submit.textContent = live ? 'Secure checkout ↗' : 'Ask about availability ↗';
    window.ScrollTrigger?.refresh();
  }
  submit.addEventListener('click', async () => {
    if (!bag.size || busy) return;
    if (!live) {
      const message = document.querySelector('#c-msg');
      const request = 'Hi Kool Skool, when will these pieces be available and how much will they cost?\n\n' +
        items().map(({id,quantity}) => {
          const {p,v} = variants.get(id);
          return quantity + ' × ' + p.name + ' (' + v.name + ')';
        }).join('\n');
      if (message) {
        const draft = message.value.replace(previousRequest, '').trim();
        message.value = [draft,request].filter(Boolean).join('\n\n');
        previousRequest = request;
      }
      // The existing contact handler opens the band's email form on this click.
      return;
    }
    busy = true;
    submit.disabled = true;
    submit.textContent = 'Checking availability…';
    shop.setAttribute('aria-busy','true');
    try { location.assign(await api.checkout(items())); }
    catch (e) { feedback.textContent = /quantity|available|bag/.test(e.message) ? e.message : 'Couldn’t open checkout. Your bag is saved. Try again.'; }
    finally {
      busy = false;
      shop.removeAttribute('aria-busy');
      submit.disabled = false;
      submit.textContent = 'Secure checkout ↗';
    }
  });
  function show(expanded = false) {
    const list = catalog.filter(p => filter === 'All' || p.family === filter);
    const shown = expanded ? list : list.slice(0,8);
    grid.replaceChildren();
    for (const p of shown) {
      const tile = el('li','shop-tile');
      const image = el('div','tile-photo');
      image.append(photo(p));
      const detail = el('p','tile-note',p.note || (/sock/i.test(p.name) ? '“Pull my man’s sock up!”' : ''));
      const controls = el('div','shop-actions');
      const choices = p.variants.filter(v => v.available);
      const select = el('select');
      select.setAttribute('aria-label','Choose an option for ' + p.name);
      if (choices.length > 1) {
        const prompt = new Option(live ? 'Select' : 'Size','',true,true);
        prompt.disabled = true;
        select.add(prompt);
      }
      for (const v of choices) select.add(new Option(v.name,v.id));
      const update = () => {
        const v = variants.get(select.value)?.v;
        if (live && choices.length) {
          const low = Math.min(...choices.map(c => c.amount));
          const varied = choices.some(c => c.amount !== low);
          detail.textContent = (v || !varied ? '' : 'From ') + money.format(v?.amount ?? low) +
            (/sock/i.test(p.name) ? ' · “Pull my man’s sock up!”' : '');
        }
        clearTimeout(add.timer);
        add.textContent = choices.length ? 'Add to bag' : 'Sold out';
        select.removeAttribute('aria-invalid');
      };
      const add = button('Add to bag','shop-add', () => {
        if (busy) return;
        if (!select.value) {
          select.setAttribute('aria-invalid','true');
          select.focus();
          add.textContent = live ? 'Select option' : 'Pick a size';
          return;
        }
        const id = select.value;
        change(id,1);
        const n = bag.get(id);
        add.textContent = n + ' in bag ✓';
        find('#shop-announce').textContent = p.name + ', ' + variants.get(id).v.name + ', ' + n + ' in bag.';
        clearTimeout(add.timer);
        add.timer = setTimeout(() => { add.textContent = 'Add to bag'; }, 1400);
      });
      update();
      select.addEventListener('change',update);
      add.setAttribute('aria-label','Add ' + p.name + ' to bag');
      if (!choices.length) { add.textContent = 'Sold out'; add.disabled = true; }
      if (choices.length > 1) controls.append(select);
      controls.append(add);
      tile.append(image,el('h3','',p.name),detail,controls);
      grid.append(tile);
    }
    const more = find('.shop-more');
    more.hidden = shown.length >= list.length;
    more.textContent = 'Show ' + (list.length - shown.length) + ' more ↓';
    if (expanded && grid.children[8]) {
      grid.children[8].tabIndex = -1;
      grid.children[8].focus({preventScroll:true});
    }
    window.ScrollTrigger?.refresh();
  }
  async function init() {
    if (api?.enabled) {
      intro.textContent = 'Loading the collection…';
      try {
        catalog = await api.products();
        live = !!catalog.length;
      } catch { live = false; }
      intro.textContent = live ? 'Choose your size and check out securely with Fourthwall.'
        : 'The store is temporarily unavailable. Browse the preview or ask the band about availability.';
    }
    if (!live) {
      catalog = previews;
      submit.dataset.contact = '';
      submit.dataset.topic = 'Merch';
    }
    storage = 'koolskool:bag:' + (live ? 'store' : 'preview-v1');
    for (const p of catalog) {
      p.family = category(p.name);
      for (const v of p.variants) if (v.available) variants.set(v.id,{p,v});
    }
    try {
      for (const item of JSON.parse(localStorage.getItem(storage) || '[]')) {
        if (variants.has(item.id) && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99)
          bag.set(item.id,item.quantity);
      }
    } catch {}
    const announce = el('span','sr-only');
    announce.id = 'shop-announce';
    announce.setAttribute('role','status');
    shop.append(announce);
    for (const name of ['All','Hats','Hoodies','Beanies','Tees','Socks','More']) {
      if (name !== 'All' && !catalog.some(p => p.family === name)) continue;
      const b = button(name,'', () => {
        filter = name;
        for (const tab of tools.children) tab.setAttribute('aria-pressed',tab === b);
        show();
      });
      b.setAttribute('aria-pressed',name === 'All');
      tools.append(b);
    }
    grid.after(button('','shop-more',() => show(true)));
    show();
    paintBag();
  }
  init();
})();
