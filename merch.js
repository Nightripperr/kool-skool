(() => {
  'use strict';
  const designs = [
  {
    "id": 44,
    "name": "Backstage Pick Hoodie",
    "type": "Hoodies",
    "description": "A small black and gold guitar pick over the heart on a black pullover.",
    "fourthwallId": "b40b76d5-dd03-4a92-b5fe-21e295ef6099",
    "price": 62,
    "variants": [
      {
        "id": "35ace9a4-4f1a-4be4-8c0b-0928019b81c5",
        "label": "Black, S",
        "price": 62
      },
      {
        "id": "ef951b6a-0ca7-4caa-83c3-c1742ec96aec",
        "label": "Black, M",
        "price": 62
      },
      {
        "id": "9b026c04-abcb-40f9-944f-a3c38d471350",
        "label": "Black, L",
        "price": 62
      },
      {
        "id": "174e6825-46ce-4f95-b695-f11eea3fd13c",
        "label": "Black, XL",
        "price": 62
      },
      {
        "id": "7d68cc94-28a1-47f7-a6a5-403fb5233b8c",
        "label": "Black, 2XL",
        "price": 64
      },
      {
        "id": "e2767639-fb67-4ba2-802f-98228c529ee9",
        "label": "Black, 3XL",
        "price": 66
      }
    ]
  },
  {
    "id": 1,
    "name": "Signature Hoodie",
    "type": "Hoodies",
    "description": "The original Kool Skool script in cream across the chest of a black heavyweight pullover.",
    "fourthwallId": "179768ba-438b-454b-af60-2c25fc7c31d0",
    "price": 62,
    "variants": [
      {
        "id": "ad4b1823-bbe9-40c2-9a65-c22ead686e5c",
        "label": "Black, S",
        "price": 62
      },
      {
        "id": "ff46ba43-ba24-460e-894d-5b36c13ce59b",
        "label": "Black, M",
        "price": 62
      },
      {
        "id": "20f4a419-a942-4b39-8647-6b29ae930ae4",
        "label": "Black, L",
        "price": 62
      },
      {
        "id": "32bdefe1-7778-46ea-a190-2866ae71477a",
        "label": "Black, XL",
        "price": 62
      },
      {
        "id": "983369c0-cce3-4fac-a285-1464d82b6d3c",
        "label": "Black, 2XL",
        "price": 64
      },
      {
        "id": "001df00e-620b-4b21-8f30-c19db21126db",
        "label": "Black, 3XL",
        "price": 66
      }
    ]
  },
  {
    "id": 51,
    "name": "First Press Hoodie",
    "type": "Hoodies",
    "description": "A washed black pullover with the red and cream album artwork across the chest, just above the pouch pocket.",
    "price": 68,
    "variants": [
      {
        "label": "S",
        "price": 68,
        "id": "ks-51-s"
      },
      {
        "label": "M",
        "price": 68,
        "id": "ks-51-m"
      },
      {
        "label": "L",
        "price": 68,
        "id": "ks-51-l"
      },
      {
        "label": "XL",
        "price": 68,
        "id": "ks-51-xl"
      },
      {
        "label": "2XL",
        "price": 68,
        "id": "ks-51-2xl"
      }
    ]
  },
  {
    "id": 65,
    "name": "Varsity 90 Tee",
    "type": "Tees",
    "description": "Washed black with the debut year in deep red and cream beneath an arched Kool Skool name.",
    "tile": 1,
    "price": 38,
    "variants": [
      {
        "label": "S",
        "price": 38,
        "id": "ks-65-s"
      },
      {
        "label": "M",
        "price": 38,
        "id": "ks-65-m"
      },
      {
        "label": "L",
        "price": 38,
        "id": "ks-65-l"
      },
      {
        "label": "XL",
        "price": 38,
        "id": "ks-65-xl"
      },
      {
        "label": "2XL",
        "price": 38,
        "id": "ks-65-2xl"
      }
    ]
  },
  {
    "id": 60,
    "name": "Washed Script Hoodie",
    "type": "Hoodies",
    "description": "Tonal lettering across the chest of a washed charcoal pullover.",
    "tile": 0,
    "price": 68,
    "variants": [
      {
        "label": "S",
        "price": 68,
        "id": "ks-60-s"
      },
      {
        "label": "M",
        "price": 68,
        "id": "ks-60-m"
      },
      {
        "label": "L",
        "price": 68,
        "id": "ks-60-l"
      },
      {
        "label": "XL",
        "price": 68,
        "id": "ks-60-xl"
      },
      {
        "label": "2XL",
        "price": 68,
        "id": "ks-60-2xl"
      }
    ]
  },
  {
    "id": 64,
    "name": "KS Collar Tee",
    "type": "Tees",
    "description": "A small cream KS over the heart with matching piping at the collar.",
    "tile": 0,
    "price": 34,
    "variants": [
      {
        "label": "S",
        "price": 34,
        "id": "ks-64-s"
      },
      {
        "label": "M",
        "price": 34,
        "id": "ks-64-m"
      },
      {
        "label": "L",
        "price": 34,
        "id": "ks-64-l"
      },
      {
        "label": "XL",
        "price": 34,
        "id": "ks-64-xl"
      },
      {
        "label": "2XL",
        "price": 34,
        "id": "ks-64-2xl"
      }
    ]
  },
  {
    "id": 61,
    "name": "Club Zip Hoodie",
    "type": "Hoodies",
    "description": "Black zip front, a cream varsity monogram and a single stripe at each cuff.",
    "tile": 1,
    "price": 74,
    "variants": [
      {
        "label": "S",
        "price": 74,
        "id": "ks-61-s"
      },
      {
        "label": "M",
        "price": 74,
        "id": "ks-61-m"
      },
      {
        "label": "L",
        "price": 74,
        "id": "ks-61-l"
      },
      {
        "label": "XL",
        "price": 74,
        "id": "ks-61-xl"
      },
      {
        "label": "2XL",
        "price": 74,
        "id": "ks-61-2xl"
      }
    ]
  },
  {
    "id": 66,
    "name": "Red Label Pocket Tee",
    "type": "Tees",
    "description": "A small red Kool Skool label on the chest pocket of a washed black tee.",
    "tile": 2,
    "price": 36,
    "variants": [
      {
        "label": "S",
        "price": 36,
        "id": "ks-66-s"
      },
      {
        "label": "M",
        "price": 36,
        "id": "ks-66-m"
      },
      {
        "label": "L",
        "price": 36,
        "id": "ks-66-l"
      },
      {
        "label": "XL",
        "price": 36,
        "id": "ks-66-xl"
      },
      {
        "label": "2XL",
        "price": 36,
        "id": "ks-66-2xl"
      }
    ]
  },
  {
    "id": 62,
    "name": "Letterman Hooded Jacket",
    "type": "Jackets",
    "description": "A black snap front with contrasting sleeves, a maroon KS patch and double stripes at the hem.",
    "tile": 2,
    "price": 78,
    "variants": [
      {
        "label": "S",
        "price": 78,
        "id": "ks-62-s"
      },
      {
        "label": "M",
        "price": 78,
        "id": "ks-62-m"
      },
      {
        "label": "L",
        "price": 78,
        "id": "ks-62-l"
      },
      {
        "label": "XL",
        "price": 78,
        "id": "ks-62-xl"
      },
      {
        "label": "2XL",
        "price": 78,
        "id": "ks-62-2xl"
      }
    ]
  },
  {
    "id": 67,
    "name": "After Dark Tee",
    "type": "Tees",
    "description": "Tonal Kool Skool script across the front of a black drop-shoulder tee.",
    "tile": 3,
    "price": 36,
    "variants": [
      {
        "label": "S",
        "price": 36,
        "id": "ks-67-s"
      },
      {
        "label": "M",
        "price": 36,
        "id": "ks-67-m"
      },
      {
        "label": "L",
        "price": 36,
        "id": "ks-67-l"
      },
      {
        "label": "XL",
        "price": 36,
        "id": "ks-67-xl"
      },
      {
        "label": "2XL",
        "price": 36,
        "id": "ks-67-2xl"
      }
    ]
  },
  {
    "id": 63,
    "name": "Studio Half Zip",
    "type": "Hoodies",
    "description": "Washed charcoal with a brass ring pull and a small script patch over the heart.",
    "tile": 3,
    "price": 74,
    "variants": [
      {
        "label": "S",
        "price": 74,
        "id": "ks-63-s"
      },
      {
        "label": "M",
        "price": 74,
        "id": "ks-63-m"
      },
      {
        "label": "L",
        "price": 74,
        "id": "ks-63-l"
      },
      {
        "label": "XL",
        "price": 74,
        "id": "ks-63-xl"
      },
      {
        "label": "2XL",
        "price": 74,
        "id": "ks-63-2xl"
      }
    ]
  },
  {
    "id": 0,
    "name": "Signature Trucker",
    "type": "Hats",
    "description": "Cream Kool Skool script above a curved black brim with a breathable mesh back.",
    "price": 34,
    "variants": [
      {
        "label": "One size",
        "price": 34,
        "id": "ks-00-one-size"
      }
    ]
  },
  {
    "id": 15,
    "name": "Maroon Varsity Zip Hoodie",
    "type": "Hoodies",
    "description": "Burgundy fleece, a full zip and cream varsity initials on the chest.",
    "price": 78,
    "variants": [
      {
        "label": "S",
        "price": 78,
        "id": "ks-15-s"
      },
      {
        "label": "M",
        "price": 78,
        "id": "ks-15-m"
      },
      {
        "label": "L",
        "price": 78,
        "id": "ks-15-l"
      },
      {
        "label": "XL",
        "price": 78,
        "id": "ks-15-xl"
      },
      {
        "label": "2XL",
        "price": 78,
        "id": "ks-15-2xl"
      }
    ]
  },
  {
    "id": 3,
    "name": "The Iconic Socks",
    "type": "Socks",
    "description": "“Pull my man’s sock up!” Black crew socks with stacked cream lettering.",
    "price": 20,
    "variants": [
      {
        "label": "Size pending",
        "price": 20,
        "id": "ks-03-size-pending"
      }
    ]
  },
  {
    "id": 18,
    "name": "Varsity Beanie",
    "type": "Beanies",
    "description": "Cream varsity initials on a deep burgundy ribbed cuff.",
    "price": 32,
    "variants": [
      {
        "label": "One size",
        "price": 32,
        "id": "ks-18-one-size"
      }
    ]
  },
  {
    "id": 9,
    "name": "1990 Trucker",
    "type": "Hats",
    "description": "Black script and a flash of red on a white front panel.",
    "price": 34,
    "variants": [
      {
        "label": "One size",
        "price": 34,
        "id": "ks-09-one-size"
      }
    ]
  },
  {
    "id": 37,
    "name": "Redline Tee",
    "type": "Tees",
    "description": "Cream album lettering and a red shadow on a heavyweight black tee.",
    "price": 34,
    "variants": [
      {
        "label": "S",
        "price": 34,
        "id": "ks-37-s"
      },
      {
        "label": "M",
        "price": 34,
        "id": "ks-37-m"
      },
      {
        "label": "L",
        "price": 34,
        "id": "ks-37-l"
      },
      {
        "label": "XL",
        "price": 34,
        "id": "ks-37-xl"
      },
      {
        "label": "2XL",
        "price": 34,
        "id": "ks-37-2xl"
      }
    ]
  },
  {
    "id": 16,
    "name": "Blackout Beanie",
    "type": "Beanies",
    "description": "A black ribbed cuff with a tonal Kool Skool signature.",
    "price": 32,
    "variants": [
      {
        "label": "One size",
        "price": 32,
        "id": "ks-16-one-size"
      }
    ]
  },
  {
    "id": 40,
    "name": "Boombox Tee",
    "type": "Tees",
    "description": "A chrome boombox on a washed black heavyweight tee.",
    "price": 36,
    "variants": [
      {
        "label": "S",
        "price": 36,
        "id": "ks-40-s"
      },
      {
        "label": "M",
        "price": 36,
        "id": "ks-40-m"
      },
      {
        "label": "L",
        "price": 36,
        "id": "ks-40-l"
      },
      {
        "label": "XL",
        "price": 36,
        "id": "ks-40-xl"
      },
      {
        "label": "2XL",
        "price": 36,
        "id": "ks-40-2xl"
      }
    ]
  },
  {
    "id": 35,
    "name": "Redline Hoodie",
    "type": "Hoodies",
    "description": "Red and cream lettering from the album on a black pullover.",
    "price": 64,
    "variants": [
      {
        "label": "S",
        "price": 64,
        "id": "ks-35-s"
      },
      {
        "label": "M",
        "price": 64,
        "id": "ks-35-m"
      },
      {
        "label": "L",
        "price": 64,
        "id": "ks-35-l"
      },
      {
        "label": "XL",
        "price": 64,
        "id": "ks-35-xl"
      },
      {
        "label": "2XL",
        "price": 64,
        "id": "ks-35-2xl"
      }
    ]
  },
  {
    "id": 10,
    "name": "Red Label Trucker",
    "type": "Hats",
    "description": "A red and gold badge on an all-black trucker.",
    "price": 34,
    "variants": [
      {
        "label": "One size",
        "price": 34,
        "id": "ks-10-one-size"
      }
    ]
  },
  {
    "id": 32,
    "name": "Black Varsity Zip Hoodie",
    "type": "Hoodies",
    "description": "A black full-zip with a varsity KS on the chest.",
    "price": 78,
    "variants": [
      {
        "label": "S",
        "price": 78,
        "id": "ks-32-s"
      },
      {
        "label": "M",
        "price": 78,
        "id": "ks-32-m"
      },
      {
        "label": "L",
        "price": 78,
        "id": "ks-32-l"
      },
      {
        "label": "XL",
        "price": 78,
        "id": "ks-32-xl"
      },
      {
        "label": "2XL",
        "price": 78,
        "id": "ks-32-2xl"
      }
    ]
  },
  {
    "id": 42,
    "name": "Drumline Tee",
    "type": "Tees",
    "description": "A snare drum and crossed sticks on black cotton.",
    "price": 36,
    "variants": [
      {
        "label": "S",
        "price": 36,
        "id": "ks-42-s"
      },
      {
        "label": "M",
        "price": 36,
        "id": "ks-42-m"
      },
      {
        "label": "L",
        "price": 36,
        "id": "ks-42-l"
      },
      {
        "label": "XL",
        "price": 36,
        "id": "ks-42-xl"
      },
      {
        "label": "2XL",
        "price": 36,
        "id": "ks-42-2xl"
      }
    ]
  },
  {
    "id": 7,
    "name": "Red Label Beanie",
    "type": "Beanies",
    "description": "Black ribbed knit with a bold red mark on the cuff.",
    "price": 32,
    "variants": [
      {
        "label": "One size",
        "price": 32,
        "id": "ks-07-one-size"
      }
    ]
  },
  {
    "id": 8,
    "name": "Blackout Trucker",
    "type": "Hats",
    "description": "Tonal black script on a black mesh trucker.",
    "price": 34,
    "variants": [
      {
        "label": "One size",
        "price": 34,
        "id": "ks-08-one-size"
      }
    ]
  },
  {
    "id": 30,
    "name": "Minneapolis Fitted Cap",
    "type": "Hats",
    "description": "Minneapolis lettering on a fitted six-panel cap.",
    "price": 38,
    "variants": [
      {
        "label": "Size pending",
        "price": 38,
        "id": "ks-30-size-pending"
      }
    ]
  },
  {
    "id": 29,
    "name": "Twin Star Trucker",
    "type": "Hats",
    "description": "A pair of stars flanking an oval badge on a mesh trucker.",
    "price": 36,
    "variants": [
      {
        "label": "One size",
        "price": 36,
        "id": "ks-29-one-size"
      }
    ]
  },
  {
    "id": 19,
    "name": "North Star Beanie",
    "type": "Beanies",
    "description": "Red and cream stripes, knit Kool Skool lettering and a two-tone pom on a black beanie.",
    "price": 32,
    "variants": [
      {
        "label": "One size",
        "price": 32,
        "id": "ks-19-one-size"
      }
    ]
  },
  {
    "id": 36,
    "name": "Home Plate Jersey",
    "type": "Tees",
    "description": "A black button-front baseball jersey with contrast piping and Kool Skool script.",
    "price": 58,
    "variants": [
      {
        "label": "S",
        "price": 58,
        "id": "ks-36-s"
      },
      {
        "label": "M",
        "price": 58,
        "id": "ks-36-m"
      },
      {
        "label": "L",
        "price": 58,
        "id": "ks-36-l"
      },
      {
        "label": "XL",
        "price": 58,
        "id": "ks-36-xl"
      },
      {
        "label": "2XL",
        "price": 58,
        "id": "ks-36-2xl"
      }
    ]
  },
  {
    "id": 24,
    "name": "Silver Rope Trucker",
    "type": "Hats",
    "description": "Cream lettering, a red underline and a silver cord across the brim.",
    "price": 34,
    "variants": [
      {
        "label": "One size",
        "price": 34,
        "id": "ks-24-one-size"
      }
    ]
  }
];
  const dialog = document.getElementById('merch-dialog');
  if (!dialog || !designs.length) return;
  const api = window.KSCheckout;
  const key = 'koolskool:merch-bag:v1';
  const dollars = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
  const money = amount => dollars.format(amount);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const byId = id => designs.find(p => p.id === Number(id));
  const find = s => dialog.querySelector(s);
  const categories = ['All', ...['Hoodies','Tees','Jackets','Hats','Beanies','Socks'].filter(t => designs.some(p => p.type === t))];
  const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const bagIcon = icon('M5 8h14l1.5 13h-17L5 8Zm3 2V6a4 4 0 0 1 8 0v4');
  const back = icon('m14 5-7 7 7 7');
  let entering = false;
  let review=null, payment=null, requestId=null;
  const anyReady=()=>[...options.values()].some(o=>o.v.ready);
  function previewMessage(){
    if(state==='error')return 'Offline preview. Reconnect to check availability.';
    return anyReady()?'Preview items can be saved for later.':'Orders aren’t open yet. Save your picks in your bag on this device.';
  }
  let live = new Map(), options = new Map(), bag = new Map();
  let page = 'grid', group = 'All', item, choice, gridY = 0;
  let state = 'initial', error = '', warning = '', busy = false, attempt = 0, flight;
  const total = () => [...bag.values()].reduce((n,q) => n+q,0);
  const available = p => live.get(p.id)?.variants.filter(v => v.available) || [];
  // Keep the charcoal studio lighting consistent through order review.
  const preview = p => 'assets/img/stagewear-'+(p.tile==null?p.id:(p.id<64?'hoodies':'tees'))+'.webp';
  // The backdrop is a single neutral photograph. Each silhouette exposes that
  // backdrop, with a smaller mask for the inks, patch or dyed yarn to keep.
  // Coordinates are normalized to a 314-square product crop.
  const pullover = 'M94 60 L107 19 Q112 6 157 6 Q203 6 207 17 L221 61 Q248 68 267 110 Q304 178 302 231 Q296 274 278 280 L269 297 L239 289 L74 291 L44 297 L38 278 Q20 275 13 231 Q10 180 50 110 Q68 69 94 60Z';
  const jersey = 'M127 13 Q157 20 187 12 L228 29 Q244 32 264 61 L306 114 L259 154 L258 150 L262 299 H50 L53 150 L50 154 L6 115 L62 46 Q73 32 90 28Z';
  const knit = 'M42 166 Q53 32 156 27 Q263 32 273 166 Q288 168 289 183 L292 248 Q292 262 279 263 H33 Q21 261 22 249 L25 181 Q26 169 42 166Z';
  const panel = 'M12 254 L57 205 Q55 200 61 197 L70 127 C77 80 110 62 177 56 Q186 42 203 56 C297 67 304 123 304 213 L262 218 C225 305 176 262 91 252 Q45 244 12 254Z';
  const patch=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`;
  const largeScript=patch(85,66,146,112);
  const varsity=patch(170,78,61,70)+patch(45,245,222,36);
  const cloth={
    44:[pullover,patch(183,89,37,36)],
    1:['M100 54 L116 15 Q157 -4 200 15 L216 53 Q252 62 267 103 C326 202 302 257 265 275 L250 299 L220 290 L95 290 L59 298 L45 275 Q-10 229 30 138 Q62 62 100 54Z',patch(90,85,141,64)],
    51:['M98 53 L113 15 Q116 5 156 5 Q194 5 200 13 L216 53 Q245 61 262 108 Q303 220 264 281 L254 305 L225 297 L86 297 L58 305 L49 282 Q12 222 47 113 Q69 57 98 53Z',patch(92,69,132,123)],
    60:['M103 51 L116 18 Q130 5 183 11 Q195 12 199 20 L211 51 Q241 66 261 129 Q293 224 248 264 L238 285 L214 272 H100 L74 285 L62 266 Q17 227 54 122 Q68 70 103 51Z',''],
    61:['M105 49 L115 19 Q119 5 156 7 Q198 6 202 21 L215 50 Q247 63 266 123 Q299 219 254 264 L248 283 L222 274 H101 L72 282 L65 262 Q22 219 55 130 Q73 63 105 49Z',varsity+patch(154,59,14,213)],
    62:['M100 49 L115 14 Q125 1 184 6 Q199 7 201 14 L216 50 Q252 64 268 150 Q292 228 250 270 L248 288 L219 281 H97 L63 290 L54 267 Q17 221 44 144 Q65 62 100 49Z',varsity],
    63:['M104 50 L114 21 Q119 7 154 6 Q201 6 205 24 L218 51 Q255 67 274 159 Q289 228 256 269 L244 289 L218 278 H104 L74 289 L62 269 Q26 213 52 137 Q69 63 104 50Z',patch(151,55,18,65)+patch(184,86,37,25)+patch(192,257,27,19)],
    15:['M100 50 Q105 32 113 15 C119 5 192 4 199 14 L213 47 L212 50 Q238 59 253 88 Q278 138 289 176 C298 203 291 250 268 273 L256 301 L225 290 L89 291 L60 300 L47 275 C32 264 15 219 25 182 Q39 133 61 89 Q72 61 100 50Z',true],
    32:['M99 59 L112 22 Q120 5 157 6 Q197 6 205 19 L219 58 Q255 69 276 120 Q320 230 280 269 L274 293 L236 286 H78 L45 293 L38 274 Q-5 224 30 142 Q58 67 99 59Z',patch(166,88,73,65)+patch(39,112,32,33)+patch(44,249,232,33)+patch(151,71,15,217)],
    35:[pullover,patch(79,86,156,109)],
    36:['M130 15 Q157 24 186 15 L241 46 Q260 56 304 135 L254 170 L247 167 L258 296 H55 L68 165 L60 170 L10 134 Q53 57 78 46Z', 'M20 120 L69 150 L64 165 L11 133Z M244 151 L295 119 L302 134 L252 164Z M113 26 L126 23 Q158 96 186 19 L204 24 L170 68 L171 289 H145 V68Z '+patch(172,74,61,65)+patch(207,251,40,25)],
    37:['M130 14 Q157 25 186 14 L232 37 Q253 46 304 135 L253 174 L245 169 L257 296 H56 L65 168 L59 173 L9 135 Q62 41 84 38Z',largeScript+patch(78,122,145,72)],
    40:[jersey,patch(66,57,184,199)],
    42:[jersey,patch(67,56,179,212)],
    64:['M131 19 Q158 27 181 19 L229 40 Q249 47 286 138 L232 170 L226 165 L236 293 H73 L83 165 L79 170 L26 139 Q65 48 91 39Z',patch(124,22,63,33)+patch(183,74,26,30)],
    65:['M132 17 Q158 25 183 17 L220 38 Q247 49 293 140 L240 174 L234 170 L242 291 H71 L77 169 L74 174 L21 140 Q72 44 95 38Z',patch(98,64,120,130)],
    66:['M132 21 Q158 27 182 21 L220 39 Q247 50 292 141 L238 174 L235 170 L241 296 H71 L78 170 L75 174 L19 142 Q64 52 91 39Z',patch(181,102,36,21)],
    67:['M133 20 Q157 26 182 20 L226 39 Q248 47 297 155 L244 191 L240 186 L247 299 H65 L71 186 L68 191 L16 155 Q64 49 93 38Z',patch(222,281,11,16),1.5],
    0:['M10 247 L64 193 L72 127 Q77 59 177 49 Q187 36 200 50 Q293 59 299 150 L301 210 L257 213 Q233 278 167 254 Q74 225 10 247Z',patch(77,103,157,74)],
    8:['M11 254 L61 201 L70 126 Q79 62 178 55 Q190 40 204 56 Q289 62 300 150 L303 218 L262 221 Q225 296 147 262 Q66 234 11 254Z',''],
    9:[panel,'M58 205 Q56 198 62 195 L70 125 Q74 59 180 56 C245 55 253 106 250 208 Q270 209 264 218 Q155 195 58 205Z',1.6],
    10:[panel,'M99 100 H238 L222 182 H71 Z M60 196 Q120 187 264 210 L262 218 Q129 199 59 205Z',2],
    24:[panel,'M131 90 L222 76 L245 169 L80 185 L96 122Z'],
    29:['M9 260 Q13 250 49 208 Q45 198 54 196 L60 139 Q63 108 77 90 Q107 55 179 53 C181 44 201 44 204 55 C268 69 296 103 299 159 L302 214 Q290 220 264 217 Q238 264 214 269 Q196 277 146 264 Q59 243 10 261Z',true],
    30:['M10 251 L56 208 L59 138 Q63 61 170 51 Q181 35 195 52 Q295 61 302 149 L303 215 L279 217 Q260 270 205 259 Q79 234 10 251Z','M69 137 Q143 36 245 124 L250 187 H69 Z'+patch(277,164,22,37),2.5],
    7:[knit,patch(111,175,94,70)],
    16:[knit,''],
    18:['M40 172 C47 85 91 33 157 33 C226 33 267 97 271 172 Q282 172 283 183 L289 252 Q289 271 278 272 L33 272 Q22 270 23 254 L28 183 Q28 172 40 172Z',true],
    19:['M109 68 C104 34 132 8 156 8 C190 8 209 43 204 69 L199 72 Q261 87 270 205 L279 211 L281 270 Q280 285 271 285 H46 Q32 285 32 273 L36 212 L44 204 Q51 89 116 72Z','M109 66 C104 34 132 8 156 8 C190 8 209 43 203 69 L187 76 Q236 91 255 122 Q266 149 269 201 L276 212 L280 260 H33 L38 210 L45 202 Q49 152 61 118 Q79 94 125 76Z',1.5],
    3:['M95 20 L160 17 V128 Q188 174 154 194 Q123 216 113 261 Q100 298 68 296 Q29 286 38 249 Q43 227 81 182 Q98 151 98 129Z M190 24 L255 22 L258 137 Q279 177 256 195 Q222 219 206 267 Q188 314 143 299 Q105 284 144 225 Q191 177 191 137Z',patch(103,38,53,60)+patch(198,44,55,58),2.6]
  };
  function mask(path,blur) {
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 314 314"><filter id="b" x="-75%" y="-75%" width="250%" height="250%"><feGaussianBlur stdDeviation="${blur}"/></filter><path fill="white" filter="url(#b)" d="${path}"/></svg>`;
    return 'url(&quot;data:image/svg+xml,'+encodeURIComponent(svg)+'&quot;)';
  }
  function photograph(p, real = false) {
    const alt = real ? esc(p.name) : '';
    // The studio light is neutral. Restrict original color to the garment's
    // artwork and dyed panels, keeping the lettering and knit details intact.
    const sheet = p.tile == null ? '' : 'ks-cut ks-cut-'+p.tile;
    const src = esc(preview(p));
    const [shape, color, blur=4] = cloth[p.id];
    const layer=(cls,path,radius,label)=>`<span class="ks-${cls}" style="--cutout:${mask(path,radius)}"><img decoding="async" src="${src}" alt="${label}"></span>`;
    return `<span class="ks-photo ks-preview ${sheet}" data-look="${p.id}" data-group="${p.type}">
      ${layer('light',shape,3,alt)}
      ${color ? layer('dye',color===true?shape:color,color===true?1.4:blur,'') : ''}
    </span>`;
  }
  const focus = el => el?.focus({preventScroll:true});
  const max = v => Math.min(99, v.limit ?? 99);
  function persist() {
    requestId = null;
    try { localStorage.setItem(key, JSON.stringify([...bag])); } catch {}
  }

  dialog.innerHTML = `
    <div class="ks-top">
      <h2 id="ks-shop-title"><img alt="Kool Skool" src="assets/img/wordmark-640.webp" width="640" height="234"><em>Merch.</em></h2>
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
    bagButton.hidden = ['bag','review','confirmation'].includes(page);
  }
  function priceText(p, selected) {
    const prices = available(p).map(v => v.price);
    if (selected) return money(selected.price);
    if (prices.length) return (new Set(prices).size>1?'From ':'') + money(Math.min(...prices));
    return money(p.price);
  }
  function retry() {
    return state === 'error' ? '<div class="ks-notice" role="status">Live availability is temporarily unavailable. <button data-retry>Try again</button></div>' : '';
  }

  function grid() {
    const rows = designs.filter(p => group === 'All' || p.type === group);
    const count = rows.length;
    pane.innerHTML = `
      <div class="ks-filter" role="group" aria-label="Filter merchandise">
        ${categories.map(type => `<button data-type="${type}" aria-pressed="${group===type}">${type}</button>`).join('')}
        <span>${count} ${count===1?'design':'designs'}</span>
      </div>
      ${retry()}
      ${!anyReady() && state!=='error' ? '<p class="ks-stock-note">'+previewMessage()+'</p>':''}
      <ul class="ks-grid" aria-label="Merchandise">
        ${rows.map(p => `
          <li><button class="ks-tile" data-detail="${p.id}">
            <span class="ks-img">${photograph(p)}</span>
            <span class="ks-name">${esc(p.name)}</span>
            <span class="ks-price${available(p).length?' ks-live':''}">${priceText(p)}${anyReady()&&!available(p).some(v=>v.ready)?' · Preview':''}</span>
            ${icon('m9 5 7 7-7 7')}
          </button></li>`).join('')}
      </ul>`;
  }
  function detail() {
    const p = item, choices = live.get(p.id)?.variants || [], buy = available(p);
    if (!buy.some(v => v.id === choice)) choice = buy.length===1 ? buy[0].id : null;
    const v = buy.find(x => x.id === choice);
    const canAdd = v && (bag.get(v.id)||0) < max(v);
    pane.innerHTML = `
      <button data-all class="ks-back">${back} ${group==='All'?'All merch':esc(group)}</button>
      <div class="ks-detail">
        <div class="ks-hero">${photograph(p,true,v)}</div>
        <div class="ks-copy">
          <p class="ks-type">${esc(p.type)}</p>
          <h3 tabindex="-1">${esc(p.name)}</h3>
          <p class="ks-price">${priceText(p,v)}</p>
          ${p.description ? `<p class="ks-note">${esc(p.description)}</p>` : ''}
          ${retry()}
          ${(v ? !v.ready : !buy.some(x=>x.ready)) ? '<p class="ks-preview-fit">Preview · '+(buy.length>1?'Sizes are provisional. ':'')+'Save your choice for later.</p>':''}
          ${buy.length ? `
          <div class="ks-sizes" role="group" aria-label="Choose an option">
            ${choices.map(x=>`<button data-variant="${esc(x.id)}" aria-pressed="${x===v}" ${x.available?'':'disabled'}>${esc(x.label)}</button>`).join('')}
          </div>
          <button data-add class="ks-main" ${canAdd?'':'disabled'}>${!v?'Select an option':canAdd?'Add to bag':'Maximum in bag'}</button>` :
            '<button class="ks-main" data-all>Continue browsing</button>'}
        </div>
      </div>`;
  }
  function orderRows() {
    return [...bag].map(([id,quantity])=>({id,quantity,price:options.get(id).v.price}));
  }
  function bagSummary() {
    let cents=0;
    const lines = [...bag].map(([id,q]) => {
      const {p,v} = options.get(id), amount = Math.round(v.price*100)*q;
      cents += amount;
      return `<li class="ks-line">
        ${photograph(p,true,v)}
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
    return {lines,cents};
  }
  function showBag() {
    const {lines,cents}=bagSummary();
    const ready=orderRows().every(row=>options.get(row.id).v.ready);
    pane.innerHTML = `
      <button data-all class="ks-back">${back} Continue shopping</button>
      <div class="ks-cart">
        <h3 tabindex="-1">Your bag</h3>
        ${warning?`<p class="ks-notice">${esc(warning)}</p>`:''}
        ${lines ? `
        <ul>${lines}</ul>
        <p class="ks-sum"><span>Subtotal</span><b>${money(cents/100)}</b></p>
        <p class="ks-note">${ready?'Shipping and taxes are calculated at payment.':previewMessage()}</p>
        <button data-checkout class="ks-main">Review order ${icon('M3 12h18m-7-7 7 7-7 7')}</button>` : '<p class="ks-note">Your bag is empty.</p>'}
        <p class="ks-alert" role="alert">${esc(error)}</p>
      </div>`;
  }
  function showReview() {
    const {lines,cents,payable}=review;
    const products=lines.map(({id,quantity,unit,ready})=>{
      const {p,v}=options.get(id);
      return `<li>${photograph(p,true,v)}
         <div><strong>${esc(p.name)}</strong><span>${esc(v.label)} · Qty ${quantity}${!ready&&anyReady()?' · Preview':''}</span></div>
         <b>${money(unit*quantity/100)}</b></li>`;
    }).join('');
    pane.innerHTML=`<div class="ks-review">
      <button data-edit-bag class="ks-back">${back} Edit bag</button>
      <h3 tabindex="-1">Review your order</h3>
      <div class="ks-order">
        <div class="ks-receipt">
          <div class="ks-receipt-label"><span>Kool Skool</span><span>${total()} ${total()===1?'piece':'pieces'}</span></div>
          <ul>${products}</ul>
          <p class="ks-sum"><span>Subtotal</span><b>${money(cents/100)}</b></p>
        </div>
        <section class="ks-payment" aria-label="Payment">
          <h4>${payable?'Payment':'Previews only'}</h4>
          <p class="ks-note">${payable?'Enter shipping and payment details here. You’ll see shipping and tax before you pay.':review.offline?'Online checkout is unavailable. Reconnect and review your bag again.':anyReady()?'Payment is unavailable for the preview items in this bag. Remove those items to buy the rest.':'Payments are not open yet. You can come back to this bag on this device. No order has been placed.'}</p>
          ${payable?`<button class="ks-main" data-pay>${icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3')} Secure payment</button>`:'<button class="ks-main" data-all>Continue shopping</button>'}
          <div class="ks-alert" role="alert"></div>
          <div id="ks-pay-frame"></div>
        </section>
      </div></div>`;
  }
  function releasePayment() {
    if (payment) { payment.destroy(); payment=null; }
  }
  async function pay() {
    if (!review?.payable || busy || payment || page!=='review')return;
    busy=true;
    const job=++attempt, btn=find('[data-pay]'), box=find('#ks-pay-frame');
    const current=()=>job===attempt && dialog.open && page==='review';
    btn.disabled=true;
    btn.textContent='Loading secure payment…';
    find('.ks-alert').textContent='';
    try {
      requestId ||= crypto.randomUUID();
      const session=await api.mount(orderRows(),requestId,paid=>{
        if(!current())return;
        releasePayment();
        if(paid) {
          bag.clear();persist();
          requestId=null;
        }
        page='confirmation';
        refreshBag();
        pane.innerHTML=`<div class="ks-cart ks-receipt">
          <h3 tabindex="-1">${paid?'Thank you.':'Confirming payment'}</h3>
          <p class="ks-note">${paid?'Your order is paid.':'We’re waiting for payment confirmation. Please check with the band before paying again.'}</p>
          <button class="ks-main" data-dismiss>Back to Kool Skool</button>
        </div>`;
        dialog.scrollTop=0;focus(find('h3'));
      });
      if(!current()){session.destroy();return;}
      payment=session;session.mount(box);btn.hidden=true;
      box.scrollIntoView({block:'start'});
    } catch {
      if(!current())return;
      releasePayment();
      find('.ks-alert').textContent='Secure payment couldn’t load. Please try again.';
      btn.disabled=false;btn.textContent='Retry payment';btn.hidden=false;
    } finally {if(attempt===job)busy=false;}
  }
  function render() {
    refreshBag();
    if (page==='detail') detail();
    else if (page==='bag') showBag();
    else if (page==='review') showReview();
    else grid();
  }
  function go(where) {
    if(page==='review')releasePayment();
    if (page === 'grid') gridY = dialog.scrollTop;
    page=where; error='';
    render();
    dialog.scrollTop = where === 'grid' ? gridY : 0;
    if (where !== 'grid') focus(find('h3'));
    else {
      const tile = item && find('[data-detail="'+item.id+'"]');
      focus(tile || find('[data-type][aria-pressed="true"]'));
      if (tile && !gridY) tile.scrollIntoView({block:'nearest'});
    }
  }
  function installCatalog(next) {
    live=next;
    options = new Map();
    for (const p of designs) for (const v of available(p)) options.set(v.id,{p,v});
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    bag = new Map();
    warning = '';
    if (Array.isArray(saved)) for (const line of saved) {
      if (!Array.isArray(line)) continue;
      const [id,q] = line, v = options.get(id)?.v;
      if (!v || !Number.isSafeInteger(q) || q<1 || q>max(v)) warning='Some items or quantities were unavailable and were removed.';
      if (v && Number.isSafeInteger(q) && q>0) bag.set(id, Math.min(q,max(v)));
    }
  }
  function load() {
    if (flight) return;
    state='loading';
    if(!live.size)installCatalog(api.snapshot(designs));
    flight=api.load(designs).then(next=>{
      state='ready';
      if(page!=='review' && page!=='confirmation' && !busy)installCatalog(next);
    }).catch(()=>{state='error'}).finally(()=>{
      flight=null;
      if(!dialog.open || busy || !['grid','detail','bag'].includes(page))return;
      const active=document.activeElement;
      const restore=['detail','type','all','variant','add','checkout','plus','minus','remove'].find(k=>active?.dataset?.[k]!==undefined);
      const oldY=dialog.scrollTop;
      render();dialog.scrollTop=oldY;
      if(restore)focus(find('[data-'+restore+'="'+active.dataset[restore]+'"]'));
      else if(!pane.contains(document.activeElement) && active?.tagName==='H3')focus(find('h3'));
    });
  }
  async function checkout() {
    if (busy || !bag.size) return;
    busy=true;
    const job=++attempt;
    const submit=find('[data-checkout]');
    submit.disabled=true;submit.textContent='Checking order…';
    const items=orderRows();
    let order;
    try {order=await api.review(items);}
    catch {
      // A local summary can be read without the network. It never accepts payment.
      order={payable:false,offline:true,lines:items.map(x=>({...x,ready:false,unit:Math.round(x.price*100)})),
        cents:items.reduce((sum,x)=>sum+Math.round(x.price*100)*x.quantity,0)};
    }
    if(!dialog.open || attempt!==job)return;
    busy=false;review=order;go('review');
  }
  function open(trigger, direct) {
    if (dialog.open) return;
    item=direct;
    page=item?'detail':'grid';
    group='All'; gridY=0; choice=null; error='';
    load();
    render();
    if (window.KSMerchOpen) window.KSMerchOpen(trigger);
    else dialog.showModal();
    dialog.scrollTop=0;
    focus(item ? find('h3') : find('[data-type="All"]'));
  }
  function close() {
    if (window.KSMerchClose) window.KSMerchClose();
    else dialog.close();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('close',()=>{
    busy=false; attempt++; releasePayment();
    document.querySelector('.ks-ticket')?.classList.remove('ks-torn');
    if (location.hash==='#shop') {
      history.replaceState(history.state,'','#stagewear');
      document.getElementById('stagewear')?.scrollIntoView({block:'start',behavior:'instant'});
    }
  });
  window.addEventListener('pageshow',e=>{
    if (!e.persisted || !dialog.open || page!=='bag') return;
    busy=false; attempt++; render();
    focus(find('[data-checkout]') || find('[data-all]'));
  });
  dialog.addEventListener('click',e=>{
    const target = e.target.closest('button');
    if (!target || target.disabled) return;
    const d=target.dataset;
    if ('dismiss' in d) return close();
    if (busy) return;
    if ('retry' in d) { load(); render(); focus(find('h3') || find('[data-type="All"]')); }
    else if ('all' in d) go('grid');
    else if ('bag' in d || 'editBag' in d) go('bag');
    else if ('pay' in d) pay();
    else if ('type' in d) {
      group=d.type; gridY=0; item=null;
      render(); dialog.scrollTop=0;
      focus(find('[data-type][aria-pressed="true"]'));
      say(find('.ks-filter span').textContent+' in '+group);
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
        open(trigger);
      },245);
      return;
    }
    open(trigger,trigger.hasAttribute('data-merch-id') ? byId(trigger.dataset.merchId) : null);
  });
  const deepLink=()=>{if (location.hash==='#shop') open(document.querySelector('[data-merch-open]'));};
  window.addEventListener('hashchange',deepLink);
  deepLink();
})();
