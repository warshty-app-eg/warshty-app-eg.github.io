// sales.js - sales list, new sale, sale receipt
(function () {
  const { esc, rpc, token, money, dateAr, dateTimeAr, mutate, state } = window.W;
  const isEn = () => { try { return localStorage.getItem('warshty_lang') === 'en'; } catch (_) { return false; } };
  const T = (ar, en) => (isEn() ? en : ar);
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const monthStart = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-01'; };
  const METHODS = { cash: ['كاش', 'Cash'], transfer: ['تحويل', 'Transfer'], wallet: ['محفظة', 'Wallet'] };

  // ---------- list ----------
  async function renderSales(el) {
    let from = monthStart(), to = today(), q = '';
    el.innerHTML = `<div class="toolbar">
        <a class="btn" href="#/app/sales/new">＋ ${T('بيع جديد', 'New sale')}</a>
        <input class="grow" id="sSearch" placeholder="${T('بحث بالعميل أو رقم الفاتورة', 'Search customer or invoice no.')}">
      </div>
      <div class="toolbar" style="gap:.5rem">
        <input type="date" id="sFrom" value="${from}" dir="ltr" style="max-width:150px">
        <span style="color:var(--muted)">→</span>
        <input type="date" id="sTo" value="${to}" dir="ltr" style="max-width:150px">
      </div>
      <div id="sStats"></div>
      <div class="card" id="sList"><div class="empty">${T('جاري التحميل...', 'Loading...')}</div></div>`;
    const reload = () => load(el, from, to, q);
    el.querySelector('#sFrom').onchange = e => { from = e.target.value || from; reload(); };
    el.querySelector('#sTo').onchange = e => { to = e.target.value || to; reload(); };
    let deb;
    el.querySelector('#sSearch').oninput = e => {
      clearTimeout(deb); deb = setTimeout(() => { q = e.target.value.trim(); reload(); }, 350);
    };
    load(el, from, to, q);
  }

  async function load(el, from, to, q) {
    const box = el.querySelector('#sList'), stats = el.querySelector('#sStats');
    if (!box) return;
    let d;
    try {
      d = await rpc('w_list_sales', { p_token: token(), p_from: from, p_to: to, p_q: q || null, p_limit: 100 });
    } catch (e) {
      box.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; return;
    }
    if (d.enabled === false) {
      stats.innerHTML = '';
      box.innerHTML = `<div class="empty"><div class="ic">🛒</div>${T('وحدة المبيعات مش مفعّلة في حساب المحل. كلّم الدعم لتفعيلها.', 'The sales module is not enabled for this shop. Contact support to turn it on.')}</div>`;
      return;
    }
    const profit = Number(d.sum_total || 0) - Number(d.sum_cost || 0);
    stats.innerHTML = `<div class="stat-grid">
      <div class="stat"><div class="n">${d.count}</div><div class="l">${T('عدد الفواتير', 'Invoices')}</div></div>
      <div class="stat"><div class="n">${money(d.sum_total)}</div><div class="l">${T('إجمالي المبيعات', 'Total sales')}</div></div>
      <div class="stat"><div class="n">${money(profit)}</div><div class="l">${T('ربح المبيعات', 'Sales profit')}</div></div>
    </div>`;
    if (!d.rows || !d.rows.length) {
      box.innerHTML = `<div class="empty"><div class="ic">🧾</div>${T('مفيش فواتير في الفترة دي.', 'No sales in this period.')}</div>`;
      return;
    }
    box.innerHTML = `<div class="tcards">${d.rows.map(s => `
      <a class="tcard" href="#/app/sales/${s.id}">
        <div class="tc-top">
          <span class="tc-no">#${s.sale_no}</span>
          <b>${money(s.total)}</b>
        </div>
        <div class="tc-name">${esc(s.customer_name || T('عميل نقدي', 'Walk-in'))}</div>
        <div class="tc-dev">${s.items_count} ${T('صنف', 'item(s)')} · ${T(METHODS[s.method]?.[0] || 'كاش', METHODS[s.method]?.[1] || 'Cash')}</div>
        <div class="tc-foot"><span>${dateAr(s.created_at)}</span><span>${esc(s.member_name || '')}</span></div>
      </a>`).join('')}</div>`;
  }

  // ---------- new sale ----------
  async function renderNew(el) {
    let parts = [];
    try { parts = await rpc('w_sell_items', { p_token: token(), p_search: null }); } catch (_) { parts = []; }
    const items = [];
    el.innerHTML = `
      <div class="card" style="max-width:640px">
        <h2 style="font-size:1.05rem;margin-bottom:.8rem">${T('بيع جديد', 'New sale')}</h2>
        <div class="field"><label>${T('اسم العميل', 'Customer name')}</label><input id="nName" placeholder="${T('اختياري', 'Optional')}"></div>
        <div class="field"><label>${T('التليفون', 'Phone')}</label><input id="nPhone" dir="ltr" inputmode="tel" placeholder="${T('اختياري', 'Optional')}"></div>
        <div class="field">
          <label>${T('الأصناف', 'Items')}</label>
          <div style="display:flex;gap:.4rem;flex-wrap:wrap">
            <input id="nItem" class="grow" placeholder="${T('اسم الصنف', 'Item name')}" list="nPartsList" style="min-width:150px">
            <datalist id="nPartsList">${parts.map(p => `<option value="${esc(p.name)}" data-id="${p.id}" data-price="${p.price}"></option>`).join('')}</datalist>
            <input id="nQty" type="number" min="1" step="1" value="1" dir="ltr" style="max-width:70px">
            <input id="nPrice" type="number" min="0" step="0.5" dir="ltr" placeholder="${T('السعر', 'Price')}" style="max-width:100px">
            <button class="btn small" id="nAdd" type="button">＋</button>
          </div>
          <div class="hint" style="color:var(--muted);font-size:.8rem;margin-top:.35rem">${T('لو اخترت صنف من المخزون هيتخصم من الكمية تلقائي.', 'Picking a stock item deducts it from inventory.')}</div>
        </div>
        <div id="nItems"></div>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.8rem">
          <div class="field" style="flex:1;min-width:120px;margin-bottom:0"><label>${T('خصم', 'Discount')}</label><input id="nDisc" type="number" min="0" step="0.5" value="0" dir="ltr"></div>
          <div class="field" style="flex:1;min-width:120px;margin-bottom:0"><label>${T('طريقة الدفع', 'Payment')}</label>
            <select id="nMethod">
              <option value="cash">${T('كاش', 'Cash')}</option>
              <option value="transfer">${T('تحويل', 'Transfer')}</option>
              <option value="wallet">${T('محفظة', 'Wallet')}</option>
            </select></div>
        </div>
        <div class="field" style="margin-top:.8rem"><label>${T('ملاحظة', 'Note')}</label><input id="nNote" placeholder="${T('اختياري', 'Optional')}"></div>
        <div id="nMsg"></div>
        <div style="display:flex;gap:.6rem;align-items:center;justify-content:space-between;margin-top:1rem;flex-wrap:wrap">
          <div style="font-weight:900;font-size:1.1rem">${T('الإجمالي', 'Total')}: <span id="nTotal">0</span></div>
          <div style="display:flex;gap:.5rem">
            <a class="btn ghost" href="#/app/sales">${T('إلغاء', 'Cancel')}</a>
            <button class="btn" id="nSave" type="button">${T('حفظ الفاتورة', 'Save sale')}</button>
          </div>
        </div>
      </div>`;

    const itemsBox = el.querySelector('#nItems');
    const disc = el.querySelector('#nDisc');
    function paint() {
      const sub = items.reduce((a, x) => a + x.qty * x.price, 0);
      const total = Math.max(sub - Number(disc.value || 0), 0);
      el.querySelector('#nTotal').textContent = money(total);
      itemsBox.innerHTML = items.length ? `<div class="table-wrap"><table class="tbl">
        <tr><th>${T('الصنف', 'Item')}</th><th>${T('كمية', 'Qty')}</th><th>${T('سعر', 'Price')}</th><th>${T('إجمالي', 'Total')}</th><th></th></tr>
        ${items.map((x, i) => `<tr><td>${esc(x.name)}${x.part_id ? ' <span class="badge">📦</span>' : ''}</td>
          <td>${x.qty}</td><td>${money(x.price)}</td><td><b>${money(x.qty * x.price)}</b></td>
          <td><button class="btn small ghost" data-rm="${i}" type="button">✕</button></td></tr>`).join('')}
      </table></div>` : `<div class="hint" style="color:var(--muted);font-size:.85rem">${T('لسه مفيش أصناف.', 'No items yet.')}</div>`;
      itemsBox.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { items.splice(Number(b.dataset.rm), 1); paint(); });
    }
    el.querySelector('#nAdd').onclick = () => {
      const nameEl = el.querySelector('#nItem'), qty = Number(el.querySelector('#nQty').value || 1);
      const name = nameEl.value.trim();
      if (!name) { nameEl.focus(); return; }
      const opt = Array.from(el.querySelectorAll('#nPartsList option')).find(o => o.value === name);
      const price = Number(el.querySelector('#nPrice').value || (opt ? opt.dataset.price : 0));
      items.push({ name: name, qty: qty > 0 ? qty : 1, price: price, part_id: opt ? opt.dataset.id : null });
      nameEl.value = ''; el.querySelector('#nQty').value = 1; el.querySelector('#nPrice').value = '';
      paint(); nameEl.focus();
    };
    disc.oninput = paint;
    paint();

    el.querySelector('#nSave').onclick = async () => {
      const btn = el.querySelector('#nSave'), msg = el.querySelector('#nMsg');
      if (!items.length) { msg.innerHTML = `<div class="msg err">${T('ضيف صنف واحد على الأقل.', 'Add at least one item.')}</div>`; return; }
      btn.disabled = true; btn.textContent = T('جاري الحفظ...', 'Saving...');
      try {
        const r = await mutate('create_sale', {
          p_token: token(),
          p_items: items.map(x => ({ name: x.name, qty: x.qty, price: x.price, part_id: x.part_id || null })),
          p_discount: Number(disc.value || 0),
          p_method: el.querySelector('#nMethod').value,
          p_customer_name: el.querySelector('#nName').value.trim(),
          p_customer_phone: el.querySelector('#nPhone').value.trim(),
          p_note: el.querySelector('#nNote').value.trim()
        });
        if (r && r.queued) {
          msg.innerHTML = `<div class="msg ok">${T('النت واقف، الفاتورة اتحفظت على الجهاز وهتترفع لوحدها أول ما النت يرجع.', 'Offline: the sale is saved on this device and will sync when the connection returns.')}</div>
            <div style="margin-top:.6rem"><a class="btn ghost" href="#/app/sales">${T('رجوع للمبيعات', 'Back to sales')}</a></div>`;
          return;
        }
        location.hash = '#/app/sales/' + r.id;
      } catch (e) {
        msg.innerHTML = `<div class="msg err">${esc(e.message)}</div>`;
      } finally {
        btn.disabled = false; btn.textContent = T('حفظ الفاتورة', 'Save sale');
      }
    };
  }

  // ---------- receipt ----------
  async function renderReceipt(el, id) {
    el.innerHTML = `<div class="empty">${T('جاري التحميل...', 'Loading...')}</div>`;
    let d;
    try { d = await rpc('w_get_sale', { p_token: token(), p_id: id }); }
    catch (e) { el.innerHTML = `<div class="card"><div class="msg err">${esc(e.message)}</div></div>`; return; }
    const s = d.sale, sh = d.shop || {};
    const rows = (d.items || []).map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td><b>${money(i.total)}</b></td></tr>`).join('');
    el.innerHTML = `
      <div class="toolbar">
        <a class="btn ghost" href="#/app/sales">‹ ${T('رجوع', 'Back')}</a>
        <button class="btn" id="rPrint" type="button">🖨 ${T('طباعة', 'Print')}</button>
      </div>
      <div class="card sale-receipt" style="max-width:560px" id="saleSheet">
        <div style="text-align:center;margin-bottom:.8rem">
          <div style="font-weight:900;font-size:1.15rem">${esc(sh.name || '')}</div>
          ${sh.phone ? `<div dir="ltr" style="color:var(--muted);font-size:.85rem">${esc(sh.phone)}</div>` : ''}
          ${sh.address ? `<div style="color:var(--muted);font-size:.85rem">${esc(sh.address)}</div>` : ''}
        </div>
        <div style="display:flex;justify-content:space-between;font-size:.9rem;border-top:1px dashed var(--line);padding-top:.6rem">
          <span>${T('فاتورة', 'Invoice')} <b>#${s.sale_no}</b></span>
          <span>${dateTimeAr(s.created_at)}</span>
        </div>
        <div style="font-size:.9rem;margin:.4rem 0 .6rem">
          <div>${T('العميل', 'Customer')}: <b>${esc(s.customer_name || T('نقدي', 'Walk-in'))}</b></div>
          ${s.customer_phone ? `<div dir="ltr">${esc(s.customer_phone)}</div>` : ''}
          <div>${T('الموظف', 'Staff')}: ${esc(s.member_name || '')}</div>
        </div>
        <div class="table-wrap"><table class="tbl">
          <tr><th>${T('الصنف', 'Item')}</th><th>${T('كمية', 'Qty')}</th><th>${T('سعر', 'Price')}</th><th>${T('إجمالي', 'Total')}</th></tr>
          ${rows}
        </table></div>
        <div style="margin-top:.7rem;font-size:.92rem">
          <div style="display:flex;justify-content:space-between"><span>${T('المجموع', 'Subtotal')}</span><span>${money(s.subtotal)}</span></div>
          ${Number(s.discount) ? `<div style="display:flex;justify-content:space-between;color:var(--red)"><span>${T('خصم', 'Discount')}</span><span>-${money(s.discount)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;font-weight:900;font-size:1.1rem;border-top:1px solid var(--line);margin-top:.4rem;padding-top:.4rem"><span>${T('الإجمالي', 'Total')}</span><span>${money(s.total)}</span></div>
          <div style="display:flex;justify-content:space-between;color:var(--muted);font-size:.85rem;margin-top:.3rem"><span>${T('طريقة الدفع', 'Payment')}</span><span>${T(METHODS[s.method]?.[0] || 'كاش', METHODS[s.method]?.[1] || 'Cash')}</span></div>
        </div>
        ${s.note ? `<div class="hint" style="margin-top:.6rem;font-size:.85rem;color:var(--muted)">${esc(s.note)}</div>` : ''}
        ${sh.receipt_terms ? `<div style="margin-top:.8rem;border-top:1px dashed var(--line);padding-top:.5rem;font-size:.8rem;color:var(--muted);white-space:pre-wrap">${esc(sh.receipt_terms)}</div>` : ''}
        <div style="text-align:center;margin-top:.9rem;font-size:.85rem;color:var(--muted)">${T('شكرًا لتعاملكم معنا', 'Thank you')}</div>
      </div>`;
    el.querySelector('#rPrint').onclick = () => {
      const old = document.getElementById('printRoot');
      if (old) old.remove();
      const wrap = document.createElement('div');
      wrap.id = 'printRoot';
      wrap.innerHTML = `<div class="rsheet sale-receipt">${el.querySelector('#saleSheet').innerHTML}</div>`;
      document.body.appendChild(wrap);
      window.print();
      setTimeout(() => wrap.remove(), 500);
    };
  }

  window.W.views4 = { renderSales: renderSales, renderNew: renderNew, renderReceipt: renderReceipt };
})();
