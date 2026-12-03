// DPC shop: products, the photographed-tee renderer, and the bag (saved in this browser).
// Names, prices, colours and descriptions are placeholders until the real Drop 01 line-up is confirmed.
const PRODUCTS = [
  { id: 'league-hoodie', name: 'The League Hoodie', price: 2000, tag: 'Season One',
    desc: 'A cream half-zip with Delhi Padel League in script across the chest, the crest on the left, and the full India Gate crest printed big across the back. Made for Season One, worn long after it.',
    colours: [['Cream', '#f1ece0']],
    images: [['hoodie-worn-2.jpg', 'The League Hoodie being worn at the league'], ['hoodie-front.jpg', 'The League Hoodie on a hanger by the court'], ['hoodie-script.jpg', 'Delhi Padel League script on the chest'], ['hoodie-back.mp4', 'Video: the back print on the court fence', 'hoodie-back-poster.jpg'], ['hoodie-back.jpg', 'The back print: Delhi Padel League crest, 2026'], ['hoodie-crest.jpg', 'The crest on the left chest']] },
];
const FREEBIE = 'DPL Towel';
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
// Stock per size. Keep in step with STOCK in supabase/functions/shop-create-order.
const STOCK = { XS: 0, S: 12, M: 16, L: 20, XL: 0, XXL: 1 };
const SHIPPING = { courier: 0, freeOver: 0 };
// Payment happens on this Razorpay Payment Page after the details are saved to Supabase.
const PAY_LINK = 'https://rzp.io/rzp/bDoKifH';
// One Razorpay link per order total (fill these in as the links arrive). A total with no link uses PAY_LINK.
const PAY_LINKS = {
  2000: 'https://rzp.io/rzp/bDoKifH',
  4000: 'https://rzp.io/rzp/qbe2iNn9',
  6000: 'https://rzp.io/rzp/xB5d3By',
  8000: 'https://rzp.io/rzp/dyb7JTIH',
  10000: 'https://rzp.io/rzp/1FmVe76w',
};
const payLinkFor = total => PAY_LINKS[total] || PAY_LINK;
const MAX_PER_ORDER = 5;   // hoodies per order (the links stop at ₹10,000)
const rupees = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lum = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
const product = id => PRODUCTS.find(p => p.id === id);

// Product photo for bag, saved and checkout thumbnails.
function thumb(p) { return `<img src="img/${p.images[0][0]}" alt="" loading="lazy">`; }
// ---- bag ----
const Bag = {
  key: 'dpcShopBag',
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
  save(items) { try { localStorage.setItem(this.key, JSON.stringify(items)); } catch (e) {} renderBagCount(); },
  add(id, colour, size) {
    const items = this.load(), hit = items.find(x => x.id === id && x.colour === colour && x.size === size);
    if (items.reduce((a, x) => a + x.qty, 0) >= MAX_PER_ORDER) { this.limitHit = true; return; }
    this.limitHit = false;
    if (hit) hit.qty = Math.min(hit.qty + 1, STOCK[size] ?? 10); else items.push({ id, colour, size, qty: 1 });
    this.save(items);
  },
  setQty(i, qty) { const items = this.load(); const others = items.reduce((a, x, k) => a + (k === i ? 0 : x.qty), 0); this.limitHit = qty > items[i].qty && others + qty > MAX_PER_ORDER; if (qty < 1) items.splice(i, 1); else items[i].qty = Math.min(qty, STOCK[items[i].size] ?? 10, MAX_PER_ORDER - others); this.save(items); },
  clear() { this.save([]); },
  lines() { return this.load().map(x => { const p = product(x.id); return p && { ...x, p, hex: (p.colours.find(c => c[0] === x.colour) || p.colours[0])[1], total: p.price * x.qty }; }).filter(Boolean); },
  subtotal() { return this.lines().reduce((a, l) => a + l.total, 0); },
  count() { return this.load().reduce((a, x) => a + x.qty, 0); },
};
function renderBagCount() { const el = document.getElementById('bagCount'); if (el) el.textContent = Bag.count() || ''; }

// ---- bag drawer ----
let drawerMode = 'bag';
function openDrawer(mode = 'bag') {
  drawerMode = mode;
  let d = document.getElementById('drawer');
  if (!d) {
    d = document.createElement('div');
    d.id = 'drawer';
    d.innerHTML = `<div class="scrim" data-close></div><aside class="panel" role="dialog" aria-modal="true" aria-labelledby="dTitle">
      <div class="dhead"><h2 id="dTitle" class="serif"></h2><button class="icon" data-close aria-label="Close">✕</button></div>
      <div class="dbody" id="dBody"></div><div class="dfoot" id="dFoot"></div></aside>`;
    document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  }
  renderDrawer();
  requestAnimationFrame(() => d.classList.add('on'));
  document.body.style.overflow = 'hidden';
  d.querySelector('.dhead .icon').focus({ preventScroll: true });
}
function closeDrawer() { const d = document.getElementById('drawer'); if (d) d.classList.remove('on'); document.body.style.overflow = ''; }
function renderDrawer() {
  document.getElementById('dTitle').textContent = drawerMode === 'saved' ? 'Saved' : 'Your bag';
  if (drawerMode === 'saved') return renderSaved();
  const lines = Bag.lines(), body = document.getElementById('dBody'), foot = document.getElementById('dFoot');
  if (!lines.length) { body.innerHTML = '<div class="empty"><p class="serif">Your bag is empty.</p><p>Pick a tee and a size to get started.</p></div>'; foot.innerHTML = '<button class="btn-dark" data-close>Keep shopping</button>'; return; }
  body.innerHTML = lines.map((l, i) => `<div class="line">
    <div class="thumb">${thumb(l.p)}</div>
    <div class="lmeta"><p class="lname">${esc(l.p.name)}</p><p class="lsub">${esc(l.colour)} · ${esc(l.size)}</p>
      <div class="qty" role="group" aria-label="Quantity for ${esc(l.p.name)}"><button data-q="${i}" data-d="-1" aria-label="One less">−</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="One more">+</button></div></div>
    <div class="lprice">${rupees(l.total)}<button class="rm" data-rm="${i}">Remove</button></div></div>`).join('');
  const free = lines.reduce((a, l) => a + l.qty, 0);
  body.innerHTML += `<div class="line free"><div class="thumb gift" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8 4a2 2 0 0 0 0 4h4zm0 0s1.5-4 4-4a2 2 0 0 1 0 4h-4z"/></svg></div><div class="lmeta"><p class="lname">${FREEBIE}</p><p class="lsub">Free with every hoodie · Qty ${free}</p></div><div class="lprice">Free</div></div>`;
  const sub = Bag.subtotal();
  foot.innerHTML = `${Bag.limitHit ? `<p class="fine-note" style="color:#b8423a;margin-bottom:8px">Up to ${MAX_PER_ORDER} hoodies per order.</p>` : ''}<div class="sumrow"><span>Subtotal</span><b>${rupees(sub)}</b></div>
    <p class="fine-note">Prices include GST. Free pickup at DPC games, free delivery: same day in Delhi, 5 business days across India.</p>
    <a class="btn-dark" href="checkout.html">Checkout</a><button class="btn-light" data-close>Keep shopping</button>`;
  body.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const items = Bag.load(), i = +b.dataset.q; Bag.setQty(i, items[i].qty + +b.dataset.d); renderDrawer(); });
  body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { Bag.setQty(+b.dataset.rm, 0); renderDrawer(); });
}
// ---- saved (wishlist) ----
const Saved = {
  key: 'dpcShopSaved',
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
  has(id) { return this.load().includes(id); },
  toggle(id) { const l = this.load(), i = l.indexOf(id); i < 0 ? l.unshift(id) : l.splice(i, 1); try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) {} renderSavedCount(); document.dispatchEvent(new Event('saved-change')); return i < 0; },
};
function renderSavedCount() { const el = document.getElementById('savedCount'); if (el) el.textContent = Saved.load().length || ''; }
function renderSaved() {
  const body = document.getElementById('dBody'), foot = document.getElementById('dFoot');
  const items = Saved.load().map(product).filter(Boolean);
  if (!items.length) { body.innerHTML = '<div class="empty"><p class="serif">Nothing saved yet.</p><p>Tap the heart on any piece to keep it here.</p></div>'; foot.innerHTML = '<button class="btn-dark" data-close>Keep shopping</button>'; return; }
  body.innerHTML = items.map(p => `<div class="line">
    <a class="thumb" href="./#${p.id}" data-go>${thumb(p)}</a>
    <div class="lmeta"><a class="lname" href="./#${p.id}" data-go>${esc(p.name)}</a><p class="lsub">${p.colours.map(c => c[0]).join(' · ')}</p>
      <a class="btn-mini" href="./#${p.id}" data-go>Choose size</a></div>
    <div class="lprice">${rupees(p.price)}<button class="rm" data-unsave="${p.id}">Remove</button></div></div>`).join('');
  foot.innerHTML = `<p class="fine-note">${items.length} saved piece${items.length > 1 ? 's' : ''}. Saved on this device.</p><button class="btn-dark" data-close>Keep shopping</button>`;
  body.querySelectorAll('[data-unsave]').forEach(b => b.onclick = () => { Saved.toggle(b.dataset.unsave); renderSaved(); });
  body.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', closeDrawer));
}
document.addEventListener('DOMContentLoaded', () => { renderBagCount(); renderSavedCount(); });
