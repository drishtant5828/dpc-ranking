// DPC shop: products, the photographed-tee renderer, and the bag (saved in this browser).
// Names, prices, colours and descriptions are placeholders until the real Drop 01 line-up is confirmed.
const PRODUCTS = [
  { id: 'wordmark', name: 'Wordmark Tee', price: 1499, tag: 'New', desc: 'Heavyweight cotton with the Delhi//PadelCollective wordmark across the chest. Cut for the court, easy enough for after.', colours: [['Ivory', '#ffffff'], ['Black', '#1e1e1c'], ['Forest', '#2c4636']], print: { type: 'logo', y: 30, w: 34 } },
  { id: 'delhi-court', name: 'Delhi Court Tee', price: 1499, tag: 'Popular', desc: 'Stacked DELHI PADEL COLLECTIVE type on the chest. The one you will see on every court in the city.', colours: [['Black', '#1e1e1c'], ['Navy', '#34558f'], ['Ivory', '#ffffff']], print: { type: 'text', lines: ['DELHI', 'PADEL', 'COLLECTIVE'], size: 6.2, y: 30 } },
  { id: 'sunday-club', name: 'Sunday Club Tee', price: 1599, desc: 'For the 7 am regulars. Serif chest print on a soft, washed cotton.', colours: [['Forest', '#2c4636'], ['Sand', '#d9ccb2'], ['Ivory', '#ffffff']], print: { type: 'text', lines: ['Sunday', 'Club', '— 7 am —'], size: 7.4, y: 28, serif: true } },
  { id: 'league-crest', name: 'League Crest Tee', price: 1699, tag: 'DPL', desc: 'The Delhi Padel League crest on the chest. Made to mark Season One.', colours: [['White', '#ffffff'], ['Sand', '#d9ccb2']], print: { type: 'crest', y: 27, w: 26 } },
  { id: 'smash', name: 'Smash Tee', price: 1599, desc: 'SMASH CLUB in bold block letters. Loud on purpose.', colours: [['Clay', '#b8643c'], ['Black', '#1e1e1c'], ['Grey', '#9a9c9c']], print: { type: 'text', lines: ['SMASH', 'CLUB'], size: 7.4, y: 31 } },
  { id: 'double-slash', name: 'Double Slash Tee', price: 1499, desc: 'Just the // from the logo, big. The quietest way to say you play.', colours: [['Navy', '#34558f'], ['Ivory', '#ffffff'], ['Black', '#1e1e1c']], print: { type: 'text', lines: ['//'], size: 22, y: 26, serif: true } },
];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const SHIPPING = { courier: 99, freeOver: 2999 };
const rupees = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lum = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
const product = id => PRODUCTS.find(p => p.id === id);

// A real photographed tee, dyed with a colour layer, the print on the chest, then the photo's shading over it.
function tee(p, hex) {
  const dark = lum(hex) < .45, pr = p.print, ink = dark ? '#efe9dc' : '#1f2a44';
  let art = '';
  if (pr.type === 'text') art = `<div class="ptext${pr.serif ? ' serif' : ''}" style="color:${ink};font-size:${pr.size}cqw;top:${pr.y}%">${pr.lines.map(t => `<span>${t}</span>`).join('')}</div>`;
  if (pr.type === 'logo') art = `<img class="plogo" src="../dpc-logo.svg" alt="" style="width:${pr.w}%;top:${pr.y}%;${dark ? 'filter:invert(1) brightness(1.6)' : ''}">`;
  if (pr.type === 'crest') art = `<img class="pcrest" src="../img/crest.jpg" alt="" style="width:${pr.w}%;top:${pr.y}%">`;
  return `<div class="tee${dark ? ' dark' : ''}" style="--tint:${hex}"><img class="base" src="img/tee.png" alt=""><span class="tint"></span><div class="print">${art}</div><img class="shade" src="img/tee-body.png" alt=""></div>`;
}

// ---- bag ----
const Bag = {
  key: 'dpcShopBag',
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
  save(items) { try { localStorage.setItem(this.key, JSON.stringify(items)); } catch (e) {} renderBagCount(); },
  add(id, colour, size) {
    const items = this.load(), hit = items.find(x => x.id === id && x.colour === colour && x.size === size);
    hit ? hit.qty++ : items.push({ id, colour, size, qty: 1 });
    this.save(items);
  },
  setQty(i, qty) { const items = this.load(); if (qty < 1) items.splice(i, 1); else items[i].qty = Math.min(qty, 10); this.save(items); },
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
    <div class="thumb">${tee(l.p, l.hex)}</div>
    <div class="lmeta"><p class="lname">${esc(l.p.name)}</p><p class="lsub">${esc(l.colour)} · ${esc(l.size)}</p>
      <div class="qty" role="group" aria-label="Quantity for ${esc(l.p.name)}"><button data-q="${i}" data-d="-1" aria-label="One less">−</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="One more">+</button></div></div>
    <div class="lprice">${rupees(l.total)}<button class="rm" data-rm="${i}">Remove</button></div></div>`).join('');
  const sub = Bag.subtotal();
  foot.innerHTML = `<div class="sumrow"><span>Subtotal</span><b>${rupees(sub)}</b></div>
    <p class="fine-note">Prices include GST. Free pickup at DPC games; courier ₹${SHIPPING.courier}, free over ${rupees(SHIPPING.freeOver)}.</p>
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
    <a class="thumb" href="./#${p.id}" data-go>${tee(p, p.colours[0][1])}</a>
    <div class="lmeta"><a class="lname" href="./#${p.id}" data-go>${esc(p.name)}</a><p class="lsub">${p.colours.map(c => c[0]).join(' · ')}</p>
      <a class="btn-mini" href="./#${p.id}" data-go>Choose size</a></div>
    <div class="lprice">${rupees(p.price)}<button class="rm" data-unsave="${p.id}">Remove</button></div></div>`).join('');
  foot.innerHTML = `<p class="fine-note">${items.length} saved piece${items.length > 1 ? 's' : ''}. Saved on this device.</p><button class="btn-dark" data-close>Keep shopping</button>`;
  body.querySelectorAll('[data-unsave]').forEach(b => b.onclick = () => { Saved.toggle(b.dataset.unsave); renderSaved(); });
  body.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', closeDrawer));
}
document.addEventListener('DOMContentLoaded', () => { renderBagCount(); renderSavedCount(); });
