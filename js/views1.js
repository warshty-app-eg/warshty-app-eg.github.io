// views1.js - dashboard + tickets
(function () {
  const { esc, rpc, token, money, dateAr, timeAr, dateTimeAr, STATUS, state } = window.W;

  async function renderDashboard(el) {
    el.innerHTML = '<div class="empty">جاري التحميل...</div>';
    const s = await rpc('dashboard_stats', { p_token: token() });
    const recent = await rpc('list_tickets_v2', { p_token: token(), p_limit: 8 });
    let acc = null;
    if (state.member && state.member.role === 'owner') {
      try {
        const d = new Date(), pad = n => String(n).padStart(2, '0');
        const from = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-01';
        const to = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate());
        acc = await rpc('w_accounting', { p_token: token(), p_from: from, p_to: to });
      } catch (_) {}
    }
    el.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><div class="n">${s.open_tickets}</div><div class="l">إيصالات مفتوحة</div></div>
        <div class="stat"><div class="n">${s.done_not_delivered}</div><div class="l">تمت ومستنية التسليم</div></div>
        <div class="stat"><div class="n">${s.delivered_this_month}</div><div class="l">اتسلمت الشهر ده</div></div>
        ${s.revenue_this_month != null ? `<div class="stat"><div class="n">${money(s.revenue_this_month)}</div><div class="l">إيراد الشهر</div></div>` : ''}
        ${s.total_customers != null ? `<div class="stat"><div class="n">${s.total_customers}</div><div class="l">عميل مسجل</div></div>` : ''}
        ${acc ? `<div class="stat"><div class="n">${money(acc.profit)}</div><div class="l">صافي ربح الشهر</div></div>` : ''}
        ${s.low_stock != null ? `<div class="stat warn"><div class="n">${s.low_stock}</div><div class="l">قطع تحت الحد الأدنى</div></div>` : ''}
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
          <h2 style="font-size:1.05rem">أحدث الإيصالات</h2>
          <a class="btn small" href="#/app/tickets">كل الإيصالات</a>
        </div>
        ${recent.length ? (window.matchMedia('(max-width: 620px)').matches ? `<div class="tcards">${recent.map(t => `
          <div class="tcard" onclick="location.hash='#/app/tickets/${t.id}'">
            <div class="tc-top"><span class="tc-no">#${t.ticket_no}</span>
              <span class="badge b-${t.status}">${STATUS[t.status] || t.status}</span></div>
            <div class="tc-name">${esc(t.customer_name)}</div>
            <div class="tc-dev">${esc(t.device)}</div>
            <div class="tc-foot"><b>${money(t.price)}</b><span>${dateAr(t.created_at)}</span></div>
          </div>`).join('')}</div>` : `<div class="table-wrap"><table class="tbl">
          <tr><th>رقم</th><th>العميل</th><th>الجهاز</th><th>الحالة</th><th>السعر</th><th>التاريخ</th></tr>
          ${recent.map(t => `<tr class="clickable" onclick="location.hash='#/app/tickets/${t.id}'">
            <td>#${t.ticket_no}</td><td>${esc(t.customer_name)}</td><td>${esc(t.device)}</td>
            <td><span class="badge b-${t.status}">${STATUS[t.status] || t.status}</span></td>
            <td>${money(t.price)}</td><td>${dateAr(t.created_at)}</td></tr>`).join('')}
        </table></div>`) : `<div class="empty"><div class="ic">🎫</div>لسه مفيش إيصالات. ابدأ بأول إيصال من صفحة الإيصالات.</div>`}
      </div>`;
  }

  let tFilter = { status: '', search: '' };

  async function renderTickets(el) {
    el.innerHTML = `
      <div class="toolbar">
        <button class="btn" id="addTicketBtn">＋ إيصال جديد</button>
        <select id="tStatus">
          <option value="">كل الحالات</option>
          ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${tFilter.status === k ? 'selected' : ''}>${v}</option>`).join('')}
        </select>
        <input class="grow" id="tSearch" placeholder="بحث بالاسم أو التليفون أو السيريال أو رقم الإيصال" value="${esc(tFilter.search)}">
      </div>
      <div class="card" id="tList"><div class="empty">جاري التحميل...</div></div>`;
    el.querySelector('#addTicketBtn').onclick = () => ticketModal(el);
    el.querySelector('#tStatus').onchange = (e) => { tFilter.status = e.target.value; loadTickets(); };
    let deb;
    el.querySelector('#tSearch').oninput = (e) => {
      clearTimeout(deb);
      deb = setTimeout(() => { tFilter.search = e.target.value.trim(); loadTickets(); }, 350);
    };
    loadTickets();
  }

  async function loadTickets() {
    let list = null;
    try {
      list = await rpc('list_tickets_v2', {
        p_token: token(),
        p_status: tFilter.status || null,
        p_search: tFilter.search || null
      });
      if (!tFilter.search && !tFilter.status) window.W.cacheSet('tickets', list);
    } catch (err) {
      const cached = window.W.cacheGet('tickets');
      if (window.W.isNetErr(err) && cached) { list = cached; state.offline = true; } else throw err;
    }
    const box = document.querySelector('#tList');
    if (!box) return;
    const locals = (window.W.localTickets ? window.W.localTickets() : []).map(r => ({
      id: r.local_id, ticket_no: '—', customer_name: r.customer_name, customer_phone: r.customer_phone,
      device: r.device, status: 'new', price: r.price, paid: 0, remaining: r.price,
      created_at: r.created_at, notes: r.notes, local: true
    }));
    if (locals.length && !tFilter.search && !tFilter.status) list = locals.concat(list);
    if (!list.length) {
      box.innerHTML = `<div class="empty"><div class="ic">🔍</div>مفيش إيصالات مطابقة.</div>`;
      return;
    }
    if (window.matchMedia('(max-width: 620px)').matches) {
      box.innerHTML = `<div class="tcards">${list.map(t => `
        <div class="tcard" onclick="location.hash='#/app/tickets/${t.id}'">
          <div class="tc-top">
            <span class="tc-no">${t.local ? '⏳ مستني نت' : '#' + t.ticket_no}</span>
            <span class="badge b-${t.status}">${STATUS[t.status] || t.status}</span>
          </div>
          <div class="tc-name">${esc(t.customer_name)}</div>
          <div class="tc-dev">${esc(t.device)}${t.customer_phone ? ` · <span dir="ltr">${esc(t.customer_phone)}</span>` : ''}</div>
          <div class="tc-foot"><b>${money(t.price)}</b><span>${dateAr(t.created_at)}</span></div>
        </div>`).join('')}</div>`;
      return;
    }
    const showTech = (state.member?.role || 'owner') !== 'technician';
    box.innerHTML = `<div class="table-wrap"><table class="tbl">
      <tr><th>رقم</th><th>العميل</th><th>التليفون</th><th>الجهاز</th>${showTech ? '<th>الفني</th>' : ''}<th>الحالة</th><th>السعر</th><th>التاريخ</th></tr>
      ${list.map(t => `<tr class="clickable" onclick="location.hash='#/app/tickets/${t.id}'">
        <td>#${t.ticket_no}</td><td>${esc(t.customer_name)}</td><td dir="ltr">${esc(t.customer_phone)}</td>
        <td>${esc(t.device)}</td>${showTech ? `<td>${esc(t.technician_name || '-')}</td>` : ''}<td><span class="badge b-${t.status}">${STATUS[t.status] || t.status}</span></td>
        <td>${money(t.price)}</td><td>${dateAr(t.created_at)}</td></tr>`).join('')}
      </table></div>`;
  }

  function openFieldEditor(conf, t, el, id) {
    const cur = conf.key === 'delivery_due'
      ? (t.delivery_due || '')
      : (conf.key === 'status' ? t.status : (t[conf.key] == null ? '' : t[conf.key]));
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    let inputHtml;
    if (conf.type === 'dtype') {
      inputHtml = `<select id="feInput">${Object.entries(DEVICE_TYPES).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
    } else if (conf.type === 'select') {
      inputHtml = `<select id="feInput">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
    } else if (conf.type === 'textarea') {
      inputHtml = `<textarea id="feInput" rows="3">${esc(cur)}</textarea>`;
    } else {
      inputHtml = `<input id="feInput" type="${conf.type}" ${conf.dir ? 'dir="ltr" style="text-align:left"' : ''} value="${esc(cur)}">`;
    }
    bg.innerHTML = `<div class="modal" style="max-width:420px">
      <h3 style="font-size:1rem;margin-bottom:1rem">تعديل</h3>
      <div class="field">${inputHtml}</div>
      <div id="feMsg"></div>
      <div class="actions">
        <button type="button" class="btn ghost" id="feCancel">إلغاء</button>
        <button type="button" class="btn" id="feSave">حفظ</button>
      </div>
    </div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.querySelector('#feCancel').onclick = close;
    bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    const inp = bg.querySelector('#feInput');
    if (inp) inp.focus();
    bg.querySelector('#feSave').onclick = async () => {
      const val = inp.value;
      if (conf.required && !String(val).trim()) { bg.querySelector('#feMsg').innerHTML = '<div class="msg err">الحقل مطلوب</div>'; return; }
      try {
        if (conf.rpc === 'fields') {
          const payload = { p_token: token(), p_ticket_id: id };
          payload['p_' + conf.key] = conf.key === 'delivery_due' ? (val || null) : String(val);
          if (conf.key === 'delivery_due') payload.p_delivery_due_set = true;
          afterSave(await window.W.mutate('update_ticket_fields', payload));
        } else {
          const payload = { p_token: token(), p_ticket_id: id };
          if (conf.key === 'price') payload.p_price = Number(val) || 0;
          else if (conf.key === 'cost') payload.p_cost = Number(val) || 0;
          else if (conf.key === 'status') payload.p_status = val;
          else if (conf.key === 'notes') payload.p_notes = val;
          afterSave(await window.W.mutate('update_ticket_v2', payload));
        }
        close();
        renderTicketDetail(el, id);
      } catch (err) {
        const lbl = EDIT_LABELS[conf.key] || '';
        bg.querySelector('#feMsg').innerHTML = `<div class="msg err">${esc(lbl ? lbl + ': ' : '')}${esc(err.message)}</div>`;
      }
    };
  }

  function suggestList(key) {
    try {
      const rows = window.W.cacheGet('tickets') || [];
      const seen = new Set(); const out = [];
      for (const r of rows) {
        const v = (r[key] || '').toString().trim();
        if (!v || seen.has(v)) continue;
        seen.add(v); out.push(v);
        if (out.length >= 60) break;
      }
      return out;
    } catch (_) { return []; }
  }

  function ticketModal(el) {
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal">
      <h2>إيصال جديد</h2>
      <div id="mErr"></div>
      <form id="tForm">
        <div class="row">
          <div class="field"><label>اسم العميل *</label><input name="customer_name" required></div>
          <div class="field"><label>رقم التليفون (واتساب)</label><input name="customer_phone" dir="ltr" style="text-align:left" placeholder="01xxxxxxxxx"></div>
          <div class="field"><label>رقم تليفون تاني (اختياري)</label><input name="customer_phone2" dir="ltr" style="text-align:left" placeholder="01xxxxxxxxx"></div>
        </div>
        <div id="custHint"></div>
        <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
          <div class="field" style="flex:1;min-width:180px"><label>الجهاز *</label><input name="device" list="dlDevice" required placeholder="مثال: iPhone 12"></div>
          <div class="field" style="flex:1;min-width:180px"><label>السيريال (IMEI)</label><input name="serial" dir="ltr" style="text-align:left" placeholder="اختياري"></div>
        </div>
        <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
          <div class="field" style="flex:1;min-width:150px"><label>الماركة</label><input name="brand" list="dlBrand" placeholder="مثال: Samsung"></div>
          <div class="field" style="flex:1;min-width:150px"><label>نوع الجهاز</label>
            <select name="device_type"><option value="">—</option>${Object.entries(DEVICE_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
          </div>
        </div>
        <datalist id="dlBrand">${suggestList('brand').map(v => `<option value="${esc(v)}"></option>`).join('')}</datalist>
        <div class="field"><label>العطل</label><input name="problem" list="dlProblem" placeholder="مثال: شاشة مكسورة"></div>
        <datalist id="dlDevice">${suggestList('device').map(v => `<option value="${esc(v)}"></option>`).join('')}</datalist>
        <datalist id="dlProblem">${suggestList('problem').map(v => `<option value="${esc(v)}"></option>`).join('')}</datalist>
        <div class="field"><label>حالة الجهاز وقت الاستلام</label>
          <textarea name="condition" rows="2" placeholder="مثال: الجهاز سليم، خدش على الظهر، الشاشة مكسورة"></textarea>
        </div>
        <div class="field"><label>صور الجهاز</label>
          <input type="file" name="photos" accept="image/*" multiple capture="environment">
          <div class="hint">صورة بالكاميرا أو من المعرض، لحد 5 صور. بتتصغر تلقائيًا قبل الرفع.</div>
        </div>
        <div class="row">
          <div class="field"><label>السعر المتفق عليه</label><input name="price" type="number" min="0" step="any" value="0" dir="ltr"></div>
          <div class="field"><label>تاريخ التسليم المتوقع</label><input name="delivery_due" type="date" dir="ltr"></div>
        </div>
        <div class="field"><label>ملاحظات</label><textarea name="notes" rows="2"></textarea></div>
        <div class="actions">
          <button type="button" class="btn ghost" id="mCancel">إلغاء</button>
          <button type="submit" class="btn" id="mSave">حفظ الإيصال</button>
        </div>
      </form>
    </div>`;
    document.body.appendChild(bg);
    (function wireCustLookup() {
      const form = bg.querySelector('#tForm');
      const hint = bg.querySelector('#custHint');
      let timer = null, last = '';
      const lookup = async () => {
        const ph = (form.customer_phone.value || '').trim() || (form.customer_phone2.value || '').trim();
        const digits = ph.replace(/\D/g, '');
        if (digits.length < 6 || digits === last) return;
        last = digits;
        try {
          const r = await rpc('find_customer', { p_token: token(), p_phone: ph });
          if (!r || !r.found) { hint.innerHTML = ''; return; }
          if (!form.customer_name.value.trim()) form.customer_name.value = r.customer_name || '';
          if (!form.customer_phone2.value.trim() && r.phone2 && r.phone2 !== form.customer_phone.value.trim()) form.customer_phone2.value = r.phone2;
          const picks = (r.recent || []).map(x => `<button type="button" class="btn small ghost pick-dev" data-dev="${esc(x.device)}" data-prob="${esc(x.problem || '')}" data-price="${Number(x.price) || 0}" style="margin:.2rem">${esc(x.device)}${x.problem ? ' · ' + esc(x.problem) : ''}</button>`).join('');
          hint.innerHTML = `<div class="msg info" style="margin-bottom:.6rem">عميل مسجل: <b>${esc(r.customer_name)}</b>${picks ? '<div style="margin-top:.4rem">اختيار سريع لجهاز قديم:<br>' + picks + '</div>' : ''}</div>`;
          hint.querySelectorAll('.pick-dev').forEach(btn => btn.onclick = () => {
            form.device.value = btn.dataset.dev;
            if (btn.dataset.prob) form.problem.value = btn.dataset.prob;
            if (Number(btn.dataset.price) > 0) form.price.value = btn.dataset.price;
          });
        } catch (e) { hint.innerHTML = ''; }
      };
      [form.customer_phone, form.customer_phone2].forEach(inp => {
        if (!inp) return;
        inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(lookup, 500); });
        inp.addEventListener('blur', lookup);
      });
    })();
    bg.querySelector('#mCancel').onclick = () => bg.remove();
    bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
    bg.querySelector('#tForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      const btn = bg.querySelector('#mSave');
      btn.disabled = true;
      try {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          const local_id = 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          const rec = {
            local_id: local_id, created_at: new Date().toISOString(),
            customer_name: f.customer_name.value.trim(), customer_phone: f.customer_phone.value.trim(),
            customer_phone2: (f.customer_phone2 && f.customer_phone2.value.trim()) || '',
            device: f.device.value.trim(), serial: (f.serial && f.serial.value.trim()) || '',
            brand: (f.brand && f.brand.value.trim()) || '', device_type: (f.device_type && f.device_type.value) || '',
            problem: f.problem.value.trim(), condition: f.condition.value.trim(),
            notes: f.notes.value.trim(), price: Number(f.price.value) || 0,
            delivery_due: (f.delivery_due && f.delivery_due.value) || ''
          };
          window.W.localAdd(rec);
          await window.W.mutate('__create_ticket', Object.assign({ p_token: token() }, rec));
          bg.remove();
          setTimeout(() => afterSave({ queued: true }), 200);
          if (location.hash === '#/app/tickets') {
            const pg = document.querySelector('#page');
            if (pg) window.W.views1.renderTickets(pg);
          } else {
            location.hash = '#/app/tickets';
          }
          return;
        }
        const t = await rpc('create_ticket', {
          p_token: token(), p_customer_name: f.customer_name.value.trim(),
          p_customer_phone: f.customer_phone.value.trim(), p_device: f.device.value.trim(),
          p_problem: f.problem.value.trim(), p_price: Number(f.price.value) || 0,
          p_notes: f.notes.value.trim(), p_condition: f.condition.value.trim()
        });
        {
          const extra = { p_token: token(), p_ticket_id: t.id };
          if (f.serial && f.serial.value.trim()) extra.p_serial = f.serial.value.trim();
          if (f.customer_phone2 && f.customer_phone2.value.trim()) extra.p_customer_phone2 = f.customer_phone2.value.trim();
          if (f.brand && f.brand.value.trim()) extra.p_brand = f.brand.value.trim();
          if (f.device_type && f.device_type.value) extra.p_device_type = f.device_type.value;
          if (Object.keys(extra).length > 2) {
            try { await rpc('update_ticket_fields', extra); } catch (err) { console.warn('extra fields not saved', err.message); }
          }
        }
        if (f.delivery_due && f.delivery_due.value) {
          try { await rpc('set_ticket_delivery', { p_token: token(), p_ticket_id: t.id, p_due: f.delivery_due.value }); } catch (_) {}
        }
        if (f.photos.files && f.photos.files.length) {
          btn.textContent = 'جاري رفع الصور...';
          try { await uploadPhotos(state.shop.id, t.id, f.photos.files); }
          catch (err) { alert(err.message + '\nالإيصال اتحفظ، تقدر تضيف الصور من صفحته.'); }
        }
        bg.remove();
        location.hash = '#/app/tickets/' + t.id;
      } catch (err) {
        btn.disabled = false;
        bg.querySelector('#mErr').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
  }

  function afterSave(res) {
    if (!res || !res.queued) return;
    const d = document.createElement('div');
    d.className = 'msg ok';
    d.style.cssText = 'position:fixed;bottom:1rem;left:1rem;right:1rem;z-index:9999;background:#dcfce7;color:#14532d;border:1px solid #86efac;border-radius:12px;padding:.7rem .9rem;font-size:.9rem';
    d.textContent = 'اتحفظ على الجهاز، وهيروح للسيرفر أول ما النت يرجع.';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 4000);
    if (window.W.paintQueue) window.W.paintQueue();
  }

  const DEVICE_TYPES = { mobile: 'موبايل', tablet: 'تابلت', watch: 'ساعة', laptop: 'لابتوب', audio: 'سماعات', other: 'أخرى' };
  const EDIT_LABELS = {
    customer_name: 'اسم العميل', customer_phone: 'التليفون', customer_phone2: 'تليفون تاني', serial: 'السيريال (IMEI)',
    device: 'الجهاز', problem: 'العطل', condition: 'حالة الجهاز', delivery_due: 'تاريخ التسليم',
    brand: 'الماركة', device_type: 'نوع الجهاز'
  };
  const PAY_METHODS = { cash: 'نقدي', vodafone_cash: 'فودافون كاش', instapay: 'انستاباي', bank: 'تحويل بنكي', other: 'غير ذلك' };

  async function renderTicketDetail(el, id) {
    if (String(id).indexOf('local-') === 0) {
      const r = (window.W.localTickets() || []).find(x => x.local_id === id);
      if (!r) { el.innerHTML = '<div class="empty"><div class="ic">❌</div>الإيصال مش موجود.</div>'; return; }
      el.innerHTML = `
        <div class="card">
          <div class="msg ok" style="margin-bottom:1rem">⏳ الإيصال ده محفوظ على الجهاز ولسه مش متزامن. هيتسجل بالسيرفر وياخد رقم إيصال أول ما النت يرجع.</div>
          <div class="detail-grid">
            <div class="d"><div class="l">العميل</div><div class="v">${esc(r.customer_name)}</div></div>
            <div class="d"><div class="l">التليفون</div><div class="v" dir="ltr">${esc(r.customer_phone) || '-'}</div></div>
            <div class="d"><div class="l">الجهاز</div><div class="v">${esc(r.device)}</div></div>
            <div class="d"><div class="l">الماركة</div><div class="v">${esc(r.brand) || '-'}</div></div>
            <div class="d"><div class="l">نوع الجهاز</div><div class="v">${esc(DEVICE_TYPES[r.device_type] || r.device_type) || '-'}</div></div>
            <div class="d"><div class="l">السيريال (IMEI)</div><div class="v" dir="ltr">${esc(r.serial) || '-'}</div></div>
            <div class="d"><div class="l">العطل</div><div class="v">${esc(r.problem) || '-'}</div></div>
            <div class="d"><div class="l">حالة الجهاز وقت الاستلام</div><div class="v">${esc(r.condition) || '-'}</div></div>
            <div class="d"><div class="l">السعر</div><div class="v">${money(r.price)}</div></div>
            <div class="d"><div class="l">ملاحظات</div><div class="v">${esc(r.notes) || '-'}</div></div>
          </div>
          <div style="margin-top:1rem"><a class="btn ghost" href="#/app/tickets">← رجوع</a></div>
        </div>`;
      return;
    }
    el.innerHTML = '<div class="empty">جاري التحميل...</div>';
    const role = state.member?.role || 'owner';
    const isOwner = role === 'owner';
    const canEditPrice = role === 'owner' || role === 'cashier';
    const canEditNotes = role !== 'technician';
    const canPay = role !== 'technician';
    const canEditText = role === 'owner' || role === 'cashier';
    const list = await rpc('list_tickets_v2', { p_token: token() });
    const t = list.find(x => x.id === id);
    if (!t) { el.innerHTML = '<div class="empty"><div class="ic">❌</div>الإيصال مش موجود.</div>'; return; }
    // all of these are independent - fire them together instead of one after another
    const canSeeEdits = role === 'owner' || role === 'cashier';
    const [techsR, paysR, dlR, permsR, commentsR, editsR] = await Promise.all([
      role !== 'technician' ? rpc('list_technicians', { p_token: token() }).catch(() => []) : Promise.resolve([]),
      canPay ? rpc('list_payments', { p_token: token(), p_ticket_id: id }).catch(() => []) : Promise.resolve([]),
      rpc('get_ticket_delivery', { p_token: token(), p_ticket_id: id }).catch(() => null),
      rpc('get_shop_perms', { p_token: token() }).catch(() => ({})),
      rpc('list_comments', { p_token: token(), p_ticket_id: id }).catch(() => []),
      canSeeEdits ? rpc('list_ticket_edits', { p_token: token(), p_ticket_id: id }).catch(() => []) : Promise.resolve([])
    ]);
    const techs = techsR || [], pays = paysR || [], comments = commentsR || [], edits = editsR || [];
    const dl = dlR;
    if (dl) {
      t.delivery_due = dl.delivery_due ? String(dl.delivery_due).slice(0, 10) : '';
      t.delivered_at = dl.delivered_at || null;
      t.customer_phone2 = dl.customer_phone2 || '';
    } else { t.delivery_due = t.delivery_due || ''; }
    const perms = permsR || {};
    const permRole = role === 'technician' ? 'technician' : 'cashier';
    const canField = (f) => role === 'owner' || !!((perms[f] || {})[permRole]);
    const photos = Array.isArray(t.photos) ? t.photos : [];
    const paid = Number(t.paid || 0);
    const rem = Number(t.remaining != null ? t.remaining : (Number(t.price) - paid));
    const isDemo = /تجريبية/.test(t.notes || '');

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.6rem;margin-bottom:1.2rem">
          <h2 style="font-size:1.1rem">إيصال #${t.ticket_no}</h2>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
            <button class="btn" id="printBtn">🖨 طباعة الإيصال</button>
            ${t.customer_phone ? `<a class="btn wa" id="waBtn" target="_blank" rel="noopener">واتساب</a>` : ''}
            ${t.customer_phone2 ? `<a class="btn wa" id="waBtn2" target="_blank" rel="noopener">واتساب ٢</a>` : ''}
            ${isDemo ? '<span class="badge b-waiting_parts" title="الإيصالات التجريبية مالهاش رقم حقيقي">إيصال تجريبي</span>' : ''}
            ${isOwner ? '<button class="btn small danger" id="delBtn">مسح</button>' : ''}
            <a class="btn ghost small" href="#/app/tickets">← رجوع</a>
          </div>
        </div>
        <div id="dMsg"></div>
        <div class="detail-grid">
          <div class="d"><div class="l">العميل</div><div class="v">${esc(t.customer_name)}</div></div>
          <div class="d"><div class="l">التليفون</div><div class="v" dir="ltr">${esc(t.customer_phone) || '-'}</div></div>
          ${t.customer_phone2 ? `<div class="d"><div class="l">تليفون تاني</div><div class="v" dir="ltr">${esc(t.customer_phone2)}</div></div>` : ''}
          <div class="d"><div class="l">الجهاز</div><div class="v">${esc(t.device)}</div></div>
          <div class="d"><div class="l">السيريال (IMEI)</div><div class="v" dir="ltr">${esc(t.serial) || '-'}</div></div>
          <div class="d"><div class="l">الماركة</div><div class="v">${esc(t.brand) || '-'}</div></div>
          <div class="d"><div class="l">نوع الجهاز</div><div class="v">${esc(DEVICE_TYPES[t.device_type] || t.device_type) || '-'}</div></div>
          <div class="d"><div class="l">العطل</div><div class="v">${esc(t.problem) || '-'}</div></div>
          <div class="d"><div class="l">حالة الجهاز وقت الاستلام</div><div class="v">${esc(t.condition) || '-'}</div></div>
          ${isOwner ? `<div class="d"><div class="l">التكلفة (قطع)</div><div class="v">${money(Number(t.cost) || 0)}</div></div>
          <div class="d"><div class="l">الربح</div><div class="v">${money((Number(t.price) || 0) - (Number(t.cost) || 0))}</div></div>` : ''}
          <div class="d"><div class="l">تاريخ الاستلام</div><div class="v">${dateTimeAr(t.created_at)}</div></div>
          <div class="d"><div class="l">تاريخ التسليم</div><div class="v">${t.delivered_at ? 'اتسلمت في ' + dateAr(t.delivered_at) : (t.delivery_due ? 'متوقع ' + dateAr(t.delivery_due) : '-')}</div></div>
          <div class="d"><div class="l">آخر تحديث</div><div class="v">${dateAr(t.updated_at)}</div></div>
          ${t.technician_name ? `<div class="d"><div class="l">الفني المسؤول</div><div class="v">${esc(t.technician_name)}</div></div>` : ''}
        </div>

        ${(role === 'owner' || role === 'cashier') ? `
        <div class="field" style="max-width:300px;margin-top:1rem">
          <label>تاريخ التسليم المتوقع</label>
          <div style="display:flex;gap:.5rem;align-items:center">
            <input type="date" id="dueInput" dir="ltr" value="${t.delivery_due || ''}">
            <button class="btn small" id="dueSave" type="button">حفظ التاريخ</button>
          </div>
        </div>` : ''}
        <div class="photos-block">
          <div class="photos-head">
            <b>صور الجهاز</b>
            ${canPay ? `<label class="btn small ghost" style="cursor:pointer;margin:0">＋ إضافة صور
              <input type="file" id="photoInput" accept="image/*" multiple capture="environment" style="display:none"></label>` : ''}
          </div>
          ${photos.length ? `<div class="photos-grid">${photos.map(p => `<a href="${photoUrl(p)}" target="_blank" rel="noopener"><img src="${photoUrl(p)}" alt="صورة الجهاز" loading="lazy"></a>`).join('')}</div>`
            : '<div class="hint" style="color:var(--muted);font-size:.85rem">مفيش صور للجهاز ده.</div>'}
        </div>

        ${techs.length ? `<div class="field" style="max-width:280px"><label>الفني المسؤول</label>
          <select id="techSel"><option value="">بدون فني</option>
            ${techs.map(x => `<option value="${x.id}" ${t.technician_id === x.id ? 'selected' : ''}>${esc(x.display_name)}</option>`).join('')}
          </select></div>` : ''}

        <details class="adv-edit"><summary>تعديل متقدم (كل الحقول مرة واحدة)</summary>
        <form id="dForm">
          ${(role === 'owner' || role === 'cashier') ? `
          <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
            <div class="field" style="flex:1;min-width:180px"><label>اسم العميل *</label><input name="customer_name" value="${esc(t.customer_name)}" required></div>
            <div class="field" style="flex:1;min-width:150px"><label>رقم التليفون</label><input name="customer_phone" dir="ltr" style="text-align:left" value="${esc(t.customer_phone || '')}"></div>
            <div class="field" style="flex:1;min-width:150px"><label>رقم تليفون تاني</label><input name="customer_phone2" dir="ltr" style="text-align:left" value="${esc(t.customer_phone2 || '')}"></div>
          </div>
          <div class="field"><label>الجهاز *</label><input name="device" value="${esc(t.device)}" required></div>
          <div class="field"><label>العطل</label><input name="problem" value="${esc(t.problem || '')}"></div>
          <div class="field"><label>حالة الجهاز وقت الاستلام</label><textarea name="condition" rows="2">${esc(t.condition || '')}</textarea></div>
          ` : ''}
          <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
            <div class="field" style="flex:1;min-width:150px"><label>الحالة</label>
              <select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
            ${canEditPrice ? `<div class="field" style="flex:1;min-width:120px"><label>السعر</label><input name="price" type="number" min="0" step="any" value="${t.price}" dir="ltr"></div>` : ''}
            ${isOwner ? `<div class="field" style="flex:1;min-width:120px"><label>التكلفة (قطع)</label><input name="cost" type="number" min="0" step="any" value="${t.cost}" dir="ltr"></div>` : ''}
          </div>
          ${canEditNotes ? `<div class="field"><label>ملاحظات</label><textarea name="notes" rows="2">${esc(t.notes)}</textarea></div>` : ''}
          <button class="btn" type="submit">${role === 'technician' ? 'تحديث الحالة' : 'حفظ التعديلات'}</button>
        </form>
        </details>
        <div style="margin-top:1.4rem" id="commentsBox">
          <b style="font-size:.95rem">تعليقات الفنيين</b>
          <div style="margin-top:.5rem;font-size:.88rem">
            ${comments.length ? comments.map(c => `<div style="padding:.45rem 0;border-top:1px solid var(--line)">
              <b>${esc(c.member_name || '')}</b>
              <span style="opacity:.65;font-size:.8rem">· ${esc(c.member_role === 'owner' ? 'صاحب المحل' : c.member_role === 'technician' ? 'فني' : 'كاشير')} · ${dateTimeAr(c.at)}</span>
              <div style="margin-top:.2rem">${esc(c.body)}</div>
              ${role === 'owner' ? `<button class="btn small ghost" data-delcomment="${c.id}" style="margin-top:.3rem">مسح</button>` : ''}
            </div>`).join('') : '<div class="hint" style="color:var(--muted)">مفيش تعليقات.</div>'}
          </div>
          ${canField('comments') ? `<form id="cForm" style="margin-top:.6rem;display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap">
            <div class="field" style="flex:1;min-width:200px;margin-bottom:0"><label>تعليق جديد</label><input name="body" placeholder="مثال: الجهاز محتاج شاشة أصلية"></div>
            <button class="btn" type="submit">إضافة تعليق</button>
          </form>` : ''}
        </div>
        ${edits.length ? `<div style="margin-top:1.2rem">
          <b style="font-size:.95rem">سجل التعديلات</b>
          <div style="margin-top:.5rem;font-size:.85rem;color:var(--muted)">
            ${edits.map(e => `<div style="padding:.35rem 0;border-top:1px solid var(--line)">
              <b>${esc(EDIT_LABELS[e.field] || e.field)}</b>:
              ${esc(e.old_value || '—')} ← ${esc(e.new_value || '—')}
              <span style="opacity:.7">· ${esc(e.member_name || '')} · ${dateAr(e.at)}</span>
            </div>`).join('')}
          </div>
        </div>` : ''}
      </div>

      ${canPay ? `<div class="card" style="margin-top:1rem" id="payCard">
        <div class="pay-sum">
          <div><span>المتفق عليه</span><b>${money(t.price)}</b></div>
          <div><span>المدفوع</span><b class="ok">${money(paid)}</b></div>
          <div><span>المتبقي</span><b class="${rem > 0 ? 'due' : 'ok'}">${rem > 0 ? money(rem) : 'خالص ✓'}</b></div>
        </div>
        <div id="payList">${pays.length ? pays.map(p => `<div class="payrow">
            <span>${money(p.amount)} · ${PAY_METHODS[p.method] || p.method}</span>
            <span class="muted">${dateAr(p.created_at)} ${p.note ? '· ' + esc(p.note) : ''}</span>
            <button class="btn small ghost" data-delpay="${p.id}">مسح</button>
          </div>`).join('') : '<div class="hint" style="color:var(--muted);font-size:.85rem">مفيش دفعات مسجلة.</div>'}</div>
        <form id="payForm" class="pay-form">
          <div class="field" style="max-width:150px"><label>المبلغ</label><input name="amount" type="number" min="0" step="any" dir="ltr" required></div>
          <div class="field" style="max-width:170px"><label>طريقة الدفع</label>
            <select name="method">${Object.entries(PAY_METHODS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
          <div class="field" style="flex:1;min-width:140px"><label>ملاحظة</label><input name="note" placeholder="اختياري"></div>
          <button class="btn" type="submit">إضافة دفعة</button>
        </form>
      </div>` : ''}`;

    // pencil editing on each read-only field
    const FIELD_MAP = {
      'العميل': { key: 'customer_name', type: 'text', rpc: 'fields', can: true, required: true, perm: 'customer_name' },
      'اسم العميل': { key: 'customer_name', type: 'text', rpc: 'fields', can: canEditText, required: true },
      'التليفون': { key: 'customer_phone', type: 'text', dir: 'ltr', rpc: 'fields', can: true, perm: 'customer_phone' },
      'رقم التليفون': { key: 'customer_phone', type: 'text', dir: 'ltr', rpc: 'fields', can: canEditText },
      'تليفون تاني': { key: 'customer_phone2', type: 'text', dir: 'ltr', rpc: 'fields', can: true, perm: 'customer_phone2' },
      'الجهاز': { key: 'device', type: 'text', rpc: 'fields', can: true, required: true, perm: 'device' },
      'السيريال (IMEI)': { key: 'serial', type: 'text', dir: 'ltr', rpc: 'fields', can: true, perm: 'serial' },
      'الماركة': { key: 'brand', type: 'text', rpc: 'fields', can: true, perm: 'device' },
      'نوع الجهاز': { key: 'device_type', type: 'dtype', rpc: 'fields', can: true, perm: 'device' },
      'العطل': { key: 'problem', type: 'textarea', rpc: 'fields', can: true, perm: 'problem' },
      'حالة الجهاز وقت الاستلام': { key: 'condition', type: 'textarea', rpc: 'fields', can: true, perm: 'condition' },
      'تاريخ التسليم': { key: 'delivery_due', type: 'date', rpc: 'fields', can: true, perm: 'dates' },
      'السعر': { key: 'price', type: 'number', rpc: 'ticket', can: true, perm: 'price' },
      'الحالة': { key: 'status', type: 'select', rpc: 'ticket', can: true, perm: 'status' },
      'ملاحظات': { key: 'notes', type: 'textarea', rpc: 'ticket', can: true, perm: 'notes' },
      'التكلفة (قطع)': { key: 'cost', type: 'number', rpc: 'ticket', can: true, perm: 'cost' }
    };
    el.querySelectorAll('.detail-grid .d').forEach(d => {
      const lab = (d.querySelector('.l') || {}).textContent || '';
      const conf = FIELD_MAP[lab.trim()];
      if (!conf || !conf.can) return;
      if (!canField(conf.perm || conf.key)) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pencil';
      btn.title = 'تعديل';
      btn.textContent = '✏️';
      btn.onclick = () => openFieldEditor(conf, t, el, id);
      d.appendChild(btn);
    });

    const cForm = el.querySelector('#cForm');
    if (cForm) cForm.onsubmit = async (e) => {
      e.preventDefault();
      const body = cForm.body.value.trim();
      if (!body) return;
      try {
        afterSave(await window.W.mutate('add_comment', { p_token: token(), p_ticket_id: id, p_body: body }));
        renderTicketDetail(el, id);
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
    el.querySelectorAll('[data-delcomment]').forEach(b => b.onclick = async () => {
      if (!confirm('تمسح التعليق ده؟')) return;
      try {
        afterSave(await window.W.mutate('delete_comment', { p_token: token(), p_comment_id: b.dataset.delcomment }));
        renderTicketDetail(el, id);
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    });

    const dueSave = el.querySelector('#dueSave');
    if (dueSave) dueSave.onclick = async () => {
      try {
        afterSave(await window.W.mutate('set_ticket_delivery', { p_token: token(), p_ticket_id: id, p_due: el.querySelector('#dueInput').value || null }));
        el.querySelector('#dMsg').innerHTML = '<div class="msg ok">اتحفظ التاريخ ✓</div>';
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
    el.querySelector('#printBtn').onclick = () => showReceipt(t);
    const waBtn = el.querySelector('#waBtn');
    if (waBtn) waBtn.href = waLink(t);
    const waBtn2 = el.querySelector('#waBtn2');
    if (waBtn2) waBtn2.href = waLink(Object.assign({}, t, { customer_phone: t.customer_phone2 }));

    const delBtn = el.querySelector('#delBtn');
    if (delBtn) delBtn.onclick = async () => {
      if (!confirm('متأكد إنك عايز تمسح الإيصال ده نهائي؟ مش هينفع ترجعه.')) return;
      try {
        await rpc('delete_ticket', { p_token: token(), p_ticket_id: id });
        location.hash = '#/app/tickets';
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };

    const photoInput = el.querySelector('#photoInput');
    if (photoInput) photoInput.onchange = async () => {
      if (!photoInput.files || !photoInput.files.length) return;
      el.querySelector('#dMsg').innerHTML = '<div class="msg info">جاري رفع الصور...</div>';
      try {
        await uploadPhotos(state.shop.id, id, photoInput.files);
        el.querySelector('#dMsg').innerHTML = '<div class="msg ok">الصور اترفعت ✓</div>';
        renderTicketDetail(el, id);
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };

    const techSel = el.querySelector('#techSel');
    if (techSel) techSel.onchange = async () => {
      try {
        await rpc('assign_technician', { p_token: token(), p_ticket_id: id, p_member_id: techSel.value || null });
        el.querySelector('#dMsg').innerHTML = '<div class="msg ok">اتعين الفني ✓</div>';
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };

    const payForm = el.querySelector('#payForm');
    if (payForm) payForm.onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        const pr = await window.W.mutate('add_payment_v2', {
          p_token: token(), p_ticket_id: id, p_amount: Number(f.amount.value) || 0,
          p_method: f.method.value, p_note: f.note.value.trim()
        });
        afterSave(pr);
        renderTicketDetail(el, id);
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
    el.querySelectorAll('[data-delpay]').forEach(b => b.onclick = async () => {
      if (!confirm('تمسح الدفعة دي؟')) return;
      try {
        afterSave(await window.W.mutate('delete_payment_v2', { p_token: token(), p_payment_id: b.dataset.delpay }));
        renderTicketDetail(el, id);
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    });

    el.querySelector('#dForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      const payload = { p_token: token(), p_ticket_id: id, p_status: f.status.value };
      if (canEditPrice && f.price) payload.p_price = Number(f.price.value) || 0;
      if (isOwner && f.cost) payload.p_cost = Number(f.cost.value) || 0;
      if (canEditNotes && f.notes) payload.p_notes = f.notes.value;
      try {
        if (f.customer_name) {
          const fp = { p_token: token(), p_ticket_id: id };
          fp.p_customer_name = f.customer_name.value.trim();
          fp.p_customer_phone = f.customer_phone.value.trim();
          fp.p_customer_phone2 = f.customer_phone2.value.trim();
          fp.p_device = f.device.value.trim();
          fp.p_problem = f.problem.value.trim();
          fp.p_condition = f.condition.value.trim();
          const due = el.querySelector('#dueInput');
          if (due) { fp.p_delivery_due = due.value || null; fp.p_delivery_due_set = true; }
          afterSave(await window.W.mutate('update_ticket_fields', fp));
        }
        afterSave(await window.W.mutate('update_ticket_v2', payload));
        el.querySelector('#dMsg').innerHTML = '<div class="msg ok">اتحفظت التعديلات ✓</div>';
      } catch (err) {
        el.querySelector('#dMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
  }

  // ---------- photos + whatsapp helpers ----------
  function randHex(n) {
    const b = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(b);
    return Array.from(b).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function photoUrl(path) {
    return (window.WARSHTY_CONFIG || {}).SUPABASE_URL + '/storage/v1/object/public/ticket-photos/' + path;
  }
  function resizeImage(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? resolve(b) : reject(new Error('الصورة مش مقروءة')), 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('الصورة مش مقروءة')); };
      img.src = url;
    });
  }
  async function uploadPhotos(shopId, ticketId, files) {
    const list = Array.from(files || []).slice(0, 5);
    for (const f of list) {
      const blob = await resizeImage(f, 1400, 0.82);
      const path = shopId + '/' + ticketId + '/' + randHex(16) + '.jpg';
      const res = await window.W.sb.storage.from('ticket-photos')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (res.error) throw new Error('رفع الصور فشل: ' + res.error.message);
      await rpc('add_ticket_photo', { p_token: token(), p_ticket_id: ticketId, p_path: path });
    }
  }
  function waPhone(p) {
    let n = String(p || '').replace(/[^\d]/g, '');
    if (n.startsWith('00')) n = n.slice(2);
    if (n.startsWith('0')) n = '20' + n.slice(1);
    return n;
  }
  function waMessage(t) {
    const shop = state.shop || {};
    return [
      'أهلاً ' + t.customer_name + '،',
      'إيصال استلام جهاز من ' + (shop.name || ''),
      'رقم الإيصال: #' + t.ticket_no,
      'الجهاز: ' + t.device,
      'الحالة: ' + (STATUS[t.status] || t.status),
      'المتفق عليه: ' + money(t.price),
      'تشوف تفاصيل الإيصال وصور الجهاز من الرابط:',
      location.origin + '/r.html?t=' + t.public_token
    ].join('\n');
  }
  function waLink(t) {
    const n = waPhone(t.customer_phone);
    // رقم غير صالح (زي الإيصالات التجريبية بالنجوم) → افتح واتساب واختار المحادثة بنفسك
    const num = n.length >= 8 ? n : '';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(waMessage(t));
  }

  // ---------- receipt printing ----------
  function receiptHtml(t) {
    const shop = state.shop || {};
    const contact = [shop.phone, shop.address].filter(x => x && String(x).trim());
    const terms = String(shop.receipt_terms || '').trim();
    const photos = Array.isArray(t.photos) ? t.photos : [];
    const paid = Number(t.paid || 0);
    const rem = Number(t.remaining != null ? t.remaining : (Number(t.price) - paid));
    return `<div class="rsheet">
      <div class="rhead">
        <div class="rshop">${esc(shop.name || '')}</div>
        ${contact.length ? `<div class="rcontact">${contact.map(x => esc(x)).join(' • ')}</div>` : ''}
      </div>
      <div class="rtitle">إيصال استلام جهاز للصيانة</div>
      <div class="rmeta">
        <div>رقم الإيصال: <b dir="ltr">#${t.ticket_no}</b></div>
        <div>تاريخ الاستلام: <b>${dateAr(t.created_at)} - ${timeAr(t.created_at)}</b></div>
      </div>
      <table class="rtbl">
        <tr><th>العميل</th><td>${esc(t.customer_name)}</td><th>التليفون</th><td dir="ltr" style="text-align:right">${esc(t.customer_phone) || '-'}</td></tr>
        <tr><th>الجهاز</th><td>${esc(t.device)}</td><th>الحالة</th><td>${STATUS[t.status] || t.status}</td></tr>
        ${t.brand ? `<tr><th>الماركة</th><td colspan="3">${esc(t.brand)}</td></tr>` : ''}
        ${t.device_type ? `<tr><th>نوع الجهاز</th><td colspan="3">${esc(DEVICE_TYPES[t.device_type] || t.device_type)}</td></tr>` : ''}
        ${t.serial ? `<tr><th>السيريال (IMEI)</th><td colspan="3" dir="ltr" style="text-align:left">${esc(t.serial)}</td></tr>` : ''}
        ${t.customer_phone2 ? `<tr><th>تليفون تاني</th><td colspan="3" dir="ltr" style="text-align:left">${esc(t.customer_phone2)}</td></tr>` : ''}
        <tr><th>العطل</th><td colspan="3">${esc(t.problem) || '-'}</td></tr>
        ${t.condition ? `<tr><th>حالة الجهاز</th><td colspan="3">${esc(t.condition)}</td></tr>` : ''}
        <tr><th>تاريخ الاستلام</th><td>${dateAr(t.created_at)}</td><th>تاريخ التسليم</th><td>${t.delivered_at ? dateAr(t.delivered_at) : (t.delivery_due ? dateAr(t.delivery_due) : '-')}</td></tr>
        <tr><th>المتفق عليه</th><td class="rmoney">${money(t.price)}</td><th>المدفوع</th><td>${money(paid)}</td></tr>
        <tr><th>المتبقي</th><td colspan="3" class="${rem > 0 ? 'rrem' : 'rpaid'}">${rem > 0 ? money(rem) : 'خالص ✓'}</td></tr>
        ${t.notes && String(t.notes).trim() ? `<tr><th>ملاحظات</th><td colspan="3">${esc(t.notes)}</td></tr>` : ''}
      </table>
      ${photos.length ? `<div class="rphotos">${photos.map(p => `<img src="${photoUrl(p)}" alt="صورة الجهاز">`).join('')}</div>` : ''}
      ${terms ? `<div class="rterms"><div class="rterms-h">الشروط والأحكام</div>${terms.split('\n').filter(x => x.trim()).map(l => `<p>${esc(l.trim())}</p>`).join('')}</div>` : ''}
      <div class="rsigs"><div>توقيع العميل</div><div>التوقيع المعتمد</div></div>
      <div class="rfoot">تم الإصدار بواسطة الورشة</div>
    </div>`;
  }

  function showReceipt(t) {
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal wide">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-bottom:1rem">
        <h2 style="margin:0;font-size:1.05rem">معاينة الإيصال</h2>
        <span style="color:var(--muted);font-size:.8rem">مقاس A4</span>
      </div>
      <div id="rcPrev">${receiptHtml(t)}</div>
      <div class="actions" style="margin-top:1rem">
        <button class="btn ghost" id="rcClose">إغلاق</button>
        <button class="btn" id="rcPrint">🖨 طباعة</button>
      </div>
    </div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.querySelector('#rcClose').onclick = close;
    bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    bg.querySelector('#rcPrint').onclick = () => printReceipt(t);
  }

  function printReceipt(t) {
    let pr = document.getElementById('printRoot');
    if (!pr) { pr = document.createElement('div'); pr.id = 'printRoot'; document.body.appendChild(pr); }
    pr.innerHTML = receiptHtml(t);
    try { window.print(); } catch (err) { alert('الطباعة مش متاحة على الجهاز ده. جرب تفتح التطبيق من متصفح كروم.'); }
  }

  window.W.views1 = { renderDashboard, renderTickets, renderTicketDetail };
})();
