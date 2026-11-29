// views3.js - owner-only accounting screen
(function () {
  const { esc, rpc, token, money, mutate } = window.W;
  let ym = null;
  const pad = n => String(n).padStart(2, '0');
  function curYm() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function range(y) {
    const [Y, M] = y.split('-').map(Number);
    const last = new Date(Y, M, 0).getDate();
    return { from: Y + '-' + pad(M) + '-01', to: Y + '-' + pad(M) + '-' + pad(last) };
  }
  const CATS = { parts: 'قطع غيار', rent: 'إيجار', salaries: 'مرتبات', utilities: 'كهربا ومياه', marketing: 'تسويق', tools: 'عدد وأدوات', other: 'مصاريف متنوعة' };
  const isEn = () => { try { return localStorage.getItem('warshty_lang') === 'en'; } catch (_) { return false; } };
  const T = (ar, en) => (isEn() ? en : ar);

  async function render(el) {
    ym = ym || curYm();
    const r = range(ym);
    el.innerHTML = '<div class="empty">' + T('جاري التحميل...', 'Loading...') + '</div>';
    let acc = null, exps = [];
    try {
      acc = await rpc('w_accounting', { p_token: token(), p_from: r.from, p_to: r.to });
      exps = await rpc('w_list_expenses', { p_token: token(), p_from: r.from, p_to: r.to });
    } catch (e) {
      el.innerHTML = '<div class="card"><div class="msg err">' + esc(e.message) + '</div></div>';
      return;
    }
    const nf = v => money(Number(v || 0));
    el.innerHTML = `
      <div class="toolbar">
        <div style="display:flex;align-items:center;gap:.5rem">
          <button class="btn small ghost" id="accPrev" type="button">‹</button>
          <input type="month" id="accMonth" value="${ym}" dir="ltr" style="max-width:170px">
          <button class="btn small ghost" id="accNext" type="button">›</button>
        </div>
      </div>
      <div class="stat-grid">
        <div class="stat"><div class="n">${nf(acc.revenue)}</div><div class="l">${T('إيراد الشهر', 'Revenue this month')}</div></div>
        <div class="stat"><div class="n">${nf(acc.parts_cost)}</div><div class="l">${T('تكلفة قطع الغيار', 'Parts cost')}</div></div>
        <div class="stat"><div class="n">${nf(acc.expenses)}</div><div class="l">${T('المصروفات', 'Expenses')}</div></div>
        <div class="stat"><div class="n">${nf(acc.profit)}</div><div class="l">${T('صافي الربح', 'Net profit')}</div></div>
      </div>
      <div class="hint" style="color:var(--muted);font-size:.85rem;margin:.2rem 0 1rem">
        ${T('المحصل نقدًا', 'Cash collected')}: <b>${nf(acc.collected)}</b> · ${T('مبيعات', 'Sales')}: <b>${nf(acc.sales_revenue)}</b> · ${T('تكلفة المبيعات', 'Sales cost')}: <b>${nf(acc.sales_cost)}</b>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
          <h2 style="font-size:1.05rem">${T('المصروفات', 'Expenses')}</h2>
          <span class="badge">${exps.length}</span>
        </div>
        ${exps.length ? `<div class="table-wrap"><table class="tbl">
          <tr><th>${T('التاريخ', 'Date')}</th><th>${T('النوع', 'Type')}</th><th>${T('المبلغ', 'Amount')}</th><th>${T('ملاحظة', 'Note')}</th><th></th></tr>
          ${exps.map(x => `<tr>
            <td dir="ltr">${esc(x.spent_on)}</td>
            <td>${esc(CATS[x.category] || x.category)}</td>
            <td><b>${nf(x.amount)}</b></td>
            <td>${esc(x.note || '')}${x.created_by_name ? `<div class="hint" style="font-size:.75rem;color:var(--muted)">${esc(x.created_by_name)}</div>` : ''}</td>
            <td><button class="btn small ghost" data-del="${x.id}" type="button">${T('مسح', 'Delete')}</button></td>
          </tr>`).join('')}
        </table></div>` : `<div class="empty"><div class="ic">🧾</div>${T('مفيش مصروفات الشهر ده.', 'No expenses this month.')}</div>`}
        <form id="expForm" style="margin-top:1rem">
          <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
            <div class="field" style="flex:1;min-width:150px"><label>${T('النوع', 'Type')}</label>
              <select name="category">${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
            <div class="field" style="flex:1;min-width:120px"><label>${T('المبلغ', 'Amount')}</label><input name="amount" type="number" min="0" step="any" required dir="ltr"></div>
            <div class="field" style="flex:1;min-width:150px"><label>${T('التاريخ', 'Date')}</label><input name="spent_on" type="date" dir="ltr" value="${r.to}"></div>
          </div>
          <div class="field"><label>${T('ملاحظة', 'Note')}</label><input name="note" placeholder="${T('اختياري', 'optional')}"></div>
          <div id="expMsg"></div>
          <button class="btn" type="submit">${T('إضافة مصروف', 'Add expense')}</button>
        </form>
      </div>`;

    const monthEl = el.querySelector('#accMonth');
    monthEl.onchange = () => { ym = monthEl.value || curYm(); render(el); };
    el.querySelector('#accPrev').onclick = () => { const [Y, M] = ym.split('-').map(Number); ym = M === 1 ? (Y - 1) + '-12' : Y + '-' + pad(M - 1); render(el); };
    el.querySelector('#accNext').onclick = () => { const [Y, M] = ym.split('-').map(Number); ym = M === 12 ? (Y + 1) + '-01' : Y + '-' + pad(M + 1); render(el); };
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (!confirm(T('تمسح المصروف ده؟', 'Delete this expense?'))) return;
      try { await mutate('w_del_expense', { p_token: token(), p_id: b.dataset.del }); render(el); }
      catch (e) { alert(e.message); }
    });
    el.querySelector('#expForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target, msg = el.querySelector('#expMsg');
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        const res = await mutate('w_add_expense', {
          p_token: token(), p_category: f.category.value, p_amount: Number(f.amount.value),
          p_spent_on: f.spent_on.value || r.to, p_note: f.note.value.trim() || null
        });
        if (res && res.queued) msg.innerHTML = '<div class="msg ok">' + T('اتحفظ على الجهاز ومستني النت.', 'Saved on this device, waiting for a connection.') + '</div>';
        render(el);
      } catch (err) {
        msg.innerHTML = '<div class="msg err">' + esc(err.message) + '</div>';
        btn.disabled = false;
      }
    };
  }
  window.W.views3 = { renderAccounting: render };
})();
