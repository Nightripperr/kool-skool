// Public item photos, prices and variant IDs verified at publication.
// Fourthwall confirms current stock and prices on its hosted checkout page.
(() => {
  'use strict';
  const verified = [
  {
    "id": 44,
    "fourthwallId": "b40b76d5-dd03-4a92-b5fe-21e295ef6099",
    "name": "Backstage Pick Hoodie",
    "image": "https://imgproxy.fourthwall.dev/sjjDjgSe4YNRpGT4M1gJ41PvVT-FWU-518Aij5xSU1o/w:1920/sm:1/enc/7i0P5f9yDMGD0F7s/WXI7jFjkmmcdPdLm/oPqJ6rnjpl6m-wu7/Bx7l_czxEAbuBs6_/LO7uRAztvYTgue97/AhFa2lRPtVgXGaoc/7V4Etvcnwr6C9SEC/swrbdVZOs_jMHDfR/oq4pVgEka8YQ5AXu/yjLjYJIoEwX3d0IL/VHkWaAT2P5LEmqke/VDxCzLPaiQzwkIkY/5UtPv0ZHO-qYL0kh/ina12DGrGAjItzSQ/HUNyhfoHOQE.webp",
    "variants": [
      {
        "id": "35ace9a4-4f1a-4be4-8c0b-0928019b81c5",
        "label": "Black, S",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "ef951b6a-0ca7-4caa-83c3-c1742ec96aec",
        "label": "Black, M",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "9b026c04-abcb-40f9-944f-a3c38d471350",
        "label": "Black, L",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "174e6825-46ce-4f95-b695-f11eea3fd13c",
        "label": "Black, XL",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "7d68cc94-28a1-47f7-a6a5-403fb5233b8c",
        "label": "Black, 2XL",
        "price": 64,
        "available": true,
        "limit": 99
      },
      {
        "id": "e2767639-fb67-4ba2-802f-98228c529ee9",
        "label": "Black, 3XL",
        "price": 66,
        "available": true,
        "limit": 99
      }
    ]
  },
  {
    "id": 1,
    "fourthwallId": "179768ba-438b-454b-af60-2c25fc7c31d0",
    "name": "Signature Hoodie",
    "image": "https://imgproxy.fourthwall.dev/bs_nzRTDBFjLqVwiEvA0m8Ql6GWIWkRusRSdZPmdIO4/w:1920/sm:1/enc/EIOJBLednc9Svfne/VfDMuY24Z7xujB1K/Ukw6WetAM0Rz3XGZ/TPwXq3rN9bS1W_qD/pWldxt2eNdIEzdbm/OzbbSTZU-VOGeweb/sxtAtNoppofcYQ7L/8zPe8a8guCENMmWN/FepAyb6L6irZrbhm/p2jSyHtuVJx4juxO/8ullbDtsMhziYGIq/4C24LrDiT9SvBTdL/DRELPllKPDqmj-Zc/S6uNB12TrjYZYM9V/zFoOLQtZmE4.webp",
    "variants": [
      {
        "id": "ad4b1823-bbe9-40c2-9a65-c22ead686e5c",
        "label": "Black, S",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "ff46ba43-ba24-460e-894d-5b36c13ce59b",
        "label": "Black, M",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "20f4a419-a942-4b39-8647-6b29ae930ae4",
        "label": "Black, L",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "32bdefe1-7778-46ea-a190-2866ae71477a",
        "label": "Black, XL",
        "price": 62,
        "available": true,
        "limit": 99
      },
      {
        "id": "983369c0-cce3-4fac-a285-1464d82b6d3c",
        "label": "Black, 2XL",
        "price": 64,
        "available": true,
        "limit": 99
      },
      {
        "id": "001df00e-620b-4b21-8f30-c19db21126db",
        "label": "Black, 3XL",
        "price": 66,
        "available": true,
        "limit": 99
      }
    ]
  }
];
  const variants = new Map();
  async function load(list) {
    const items = new Map();
    variants.clear();
    for (const p of verified) {
      if (!list.some(d => d.id === p.id && d.fourthwallId === p.fourthwallId && d.name === p.name)) continue;
      for (const v of p.variants) {
        if (variants.has(v.id) || !/^[a-f0-9-]{36}$/i.test(v.id)) throw new Error('Check product options.');
        variants.set(v.id,v);
      }
      items.set(p.id,p);
    }
    return items;
  }
  async function url(cart) {
    if (!Array.isArray(cart) || !cart.length) throw new Error('Your bag is empty.');
    const lines = new Map();
    for (const entry of cart) {
      const {id, quantity, price} = entry || {};
      const v = variants.get(id);
      if (!v?.available || !Number.isSafeInteger(quantity) || quantity <= 0 ||
          (price !== undefined && price !== v.price)) throw new Error('Please review the items in your bag.');
      const total = (lines.get(id) || 0) + quantity;
      if (total > v.limit) throw new Error('Please check your quantities.');
      lines.set(id, total);
    }
    const products = Array.from(lines, ([id, n]) => id + ':' + n).join(',');
    return 'https://kool-skool-shop.fourthwall.com/cart/checkout?products=' + products + '&currency=USD';
  }
  window.KSCheckout = Object.freeze({load, url});
})();
