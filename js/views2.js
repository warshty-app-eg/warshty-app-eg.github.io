// views2.js - customers, parts, team, subscription
(function () {
  const { esc, rpc, token, money, dateAr, state } = window.W;

  // ---------- customers ----------
  async function renderCustomers(el) {
    el.innerHTML = `
      <div class="toolbar"><input class="grow" id="cSearch" placeholder="بحث بالاسم أو رقم التليفون"></div>
      <div class="card" id="cList"><div class="empty">جاري التحميل...</div></div>`;
    let deb;
    el.querySelector('#cSearch').oninput = (e) => {
      clearTimeout(deb);
      deb = setTimeout(() => load(e.target.value.trim()), 350);
    };
    load('');
    async function load(q) {
      const list = await rpc('list_customers', { p_token: token(), p_search: q || null });
      const box = el.querySelector('#cList');
      if (!box) return;
      box.innerHTML = list.length ? `<div class="table-wrap"><table class="tbl">
        <tr><th>الاسم</th><th>التليفون</th><th>عدد الإيصالات</th><th>إجمالي المصاريف</th><th>آخر زيارة</th></tr>
        ${list.map(c => `<tr><td>${esc(c.name)}</td><td dir="ltr">${esc(c.phone)}</td>
          <td>${c.ticket_count}</td><td>${money(c.total_spent)}</td><td>${dateAr(c.last_visit)}</td></tr>`).join('')}
        </table></div>`
        : `<div class="empty"><div class="ic">👥</div>مفيش عملاء لسه. بيتسجلوا تلقائيًا أول ما تعمل إيصال برقم تليفون.</div>`;
    }
  }

  // ---------- parts ----------
  async function renderParts(el) {
    el.innerHTML = `
      <div class="toolbar">
        <button class="btn" id="addPartBtn">＋ قطعة جديدة</button>
        <input class="grow" id="pSearch" placeholder="بحث بالاسم أو الكود">
      </div>
      <div class="card" id="pList"><div class="empty">جاري التحميل...</div></div>`;
    el.querySelector('#addPartBtn').onclick = () => partModal(null);
    let deb;
    el.querySelector('#pSearch').oninput = (e) => {
      clearTimeout(deb);
      deb = setTimeout(() => load(e.target.value.trim()), 350);
    };
    load('');
    async function load(q) {
      const list = await rpc('list_parts', { p_token: token(), p_search: q || null });
      const box = el.querySelector('#pList');
      if (!box) return;
      box.innerHTML = list.length ? `<div class="table-wrap"><table class="tbl">
        <tr><th>القطعة</th><th>الكود</th><th>الكمية</th><th>سعر الشراء</th><th>سعر البيع</th><th></th></tr>
        ${list.map(p => `<tr>
          <td>${esc(p.name)} ${p.low ? '<span class="badge b-waiting_parts">ناقصة</span>' : ''}</td>
          <td dir="ltr">${esc(p.sku) || '-'}</td><td>${p.quantity}</td>
          <td>${money(p.buy_price)}</td><td>${money(p.sell_price)}</td>
          <td style="white-space:nowrap">
            <button class="btn small ghost" data-edit="${p.id}">تعديل</button>
            <button class="btn small danger" data-del="${p.id}">مسح</button>
          </td></tr>`).join('')}
        </table></div>`
        : `<div class="empty"><div class="ic">📦</div>المخزون فاضي. ضيف أول قطعة غيار.</div>`;
      box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => partModal(list.find(p => p.id === b.dataset.edit)));
      box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        if (!confirm('متأكد إنك عايز تمسح القطعة دي؟')) return;
        try { await rpc('delete_part', { p_token: token(), p_id: b.dataset.del }); load(el.querySelector('#pSearch').value.trim()); }
        catch (err) { alert(err.message); }
      });
    }
    function partModal(p) {
      const bg = document.createElement('div');
      bg.className = 'modal-bg';
      bg.innerHTML = `<div class="modal">
        <h2>${p ? 'تعديل قطعة' : 'قطعة جديدة'}</h2>
        <div id="mErr"></div>
        <form id="pForm">
          <div class="field"><label>اسم القطعة *</label><input name="name" required value="${esc(p?.name || '')}"></div>
          <div class="row">
            <div class="field"><label>الكود (SKU)</label><input name="sku" dir="ltr" style="text-align:left" value="${esc(p?.sku || '')}"></div>
            <div class="field"><label>الكمية</label><input name="quantity" type="number" min="0" value="${p?.quantity ?? 0}" dir="ltr"></div>
          </div>
          <div class="row">
            <div class="field"><label>سعر الشراء</label><input name="buy_price" type="number" min="0" step="any" value="${p?.buy_price ?? 0}" dir="ltr"></div>
            <div class="field"><label>سعر البيع</label><input name="sell_price" type="number" min="0" step="any" value="${p?.sell_price ?? 0}" dir="ltr"></div>
          </div>
          <div class="field"><label>نبهني لما تقل عن</label><input name="low_stock_at" type="number" min="0" value="${p?.low_stock_at ?? 2}" dir="ltr"></div>
          <div class="actions">
            <button type="button" class="btn ghost" id="mCancel">إلغاء</button>
            <button type="submit" class="btn">حفظ</button>
          </div>
        </form>
      </div>`;
      document.body.appendChild(bg);
      bg.querySelector('#mCancel').onclick = () => bg.remove();
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
      bg.querySelector('#pForm').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        try {
          await rpc('upsert_part', {
            p_token: token(), p_id: p?.id || null, p_name: f.name.value.trim(),
            p_sku: f.sku.value.trim(), p_quantity: Number(f.quantity.value) || 0,
            p_buy_price: Number(f.buy_price.value) || 0, p_sell_price: Number(f.sell_price.value) || 0,
            p_low_stock_at: Number(f.low_stock_at.value) || 0
          });
          bg.remove();
          load(el.querySelector('#pSearch').value.trim());
        } catch (err) {
          bg.querySelector('#mErr').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
        }
      };
    }
  }

  // ---------- team ----------
  async function renderTeam(el) {
    if (state.member?.role !== 'owner') {
      el.innerHTML = '<div class="card"><div class="empty"><div class="ic">🔒</div>الصفحة دي لصاحب المحل بس.</div></div>';
      return;
    }
    el.innerHTML = `
      <div class="toolbar" style="display:flex;align-items:center;gap:.7rem;flex-wrap:wrap">
        <button class="btn" id="addMemBtn">＋ موظف جديد</button>
        <span id="staffUsage" class="hint" style="color:var(--muted);font-size:.85rem"></span>
      </div>
      <div class="card" id="mList"><div class="empty">جاري التحميل...</div></div>`;
    el.querySelector('#addMemBtn').onclick = () => memModal(null);
    load();
    (async () => {
      try {
        const u = await rpc('shop_staff_usage', { p_token: token() });
        const box = el.querySelector('#staffUsage');
        if (box) box.textContent = `الموظفين: ${u.used} من ${u.limit}`;
        if (u.used >= u.limit) {
          const b = el.querySelector('#addMemBtn');
          if (b) { b.disabled = true; b.title = 'وصلت للحد الأقصى - محتاج اشتراك إضافي'; }
        }
      } catch (_) {}
    })();
    async function load() {
      const list = await rpc('list_members', { p_token: token() });
      const box = el.querySelector('#mList');
      if (!box) return;
      box.innerHTML = `<div class="table-wrap"><table class="tbl">
        <tr><th>الاسم</th><th>اسم المستخدم</th><th>الدور</th><th>الحالة</th><th></th></tr>
        ${list.map(m => `<tr>
          <td>${esc(m.display_name)}</td><td dir="ltr">${esc(m.username)}</td>
          <td>${({ owner: 'صاحب المحل', cashier: 'كاشير', technician: 'فني' })[m.role] || 'موظف'}</td>
          <td>${m.active ? '<span class="badge b-done">شغال</span>' : '<span class="badge b-cancelled">متوقف</span>'}</td>
          <td><button class="btn small ghost" data-edit="${m.id}">${m.role === 'owner' ? 'تغيير كلمة السر' : 'تعديل'}</button></td>
        </tr>`).join('')}
        </table></div>`;
      box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => memModal(list.find(m => m.id === b.dataset.edit)));
    }
    function memModal(m) {
      const isOwner = m?.role === 'owner';
      const bg = document.createElement('div');
      bg.className = 'modal-bg';
      bg.innerHTML = `<div class="modal">
        <h2>${m ? (isOwner ? 'تغيير كلمة السر' : 'تعديل موظف') : 'موظف جديد'}</h2>
        <div class="hint" style="color:var(--muted);font-size:.82rem;margin-bottom:.8rem">الفني بيشوف ويحدث حالة الإيصالات اللي متعينة عليه بس. الكاشير بيفتح الإيصالات وياخد المدفوعات من غير ما يشوف التكلفة أو الأرباح.</div>
        <div id="mErr"></div>
        <form id="memForm">
          ${!m ? `
          <div class="field"><label>اسم الموظف *</label><input name="display_name" required></div>
          <div class="field"><label>اسم المستخدم *</label><input name="username" required dir="ltr" style="text-align:left"></div>
          ` : !isOwner ? `
          <div class="field"><label>اسم الموظف</label><input name="display_name" value="${esc(m.display_name)}"></div>
          ` : ''}
          ${!isOwner ? `<div class="field"><label>الوظيفة</label>
            <select name="role">
              <option value="technician" ${m?.role === 'technician' ? 'selected' : ''}>فني</option>
              <option value="cashier" ${m?.role === 'cashier' ? 'selected' : ''}>كاشير</option>
            </select></div>` : ''}
          <div class="field"><label>${m ? 'كلمة سر جديدة (سيبها فاضية لو مش عايز تغيرها)' : 'كلمة السر *'}</label>
            <input name="password" type="password" ${m ? '' : 'required'} autocomplete="new-password">
          </div>
          ${m && !isOwner ? `
          <label class="check-row"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}> الحساب شغال</label>
          ` : ''}
          <div class="actions">
            <button type="button" class="btn ghost" id="mCancel">إلغاء</button>
            <button type="submit" class="btn">حفظ</button>
          </div>
        </form>
      </div>`;
      document.body.appendChild(bg);
      bg.querySelector('#mCancel').onclick = () => bg.remove();
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
      bg.querySelector('#memForm').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        try {
          await rpc('upsert_member', {
            p_token: token(), p_id: m?.id || null,
            p_display_name: f.display_name ? f.display_name.value.trim() : null,
            p_username: f.username ? f.username.value.trim() : null,
            p_password: f.password.value || null,
            p_active: f.active ? f.active.checked : null,
            p_role: f.role ? f.role.value : null
          });
          bg.remove();
          if (isOwner && f.password.value) {
            alert('اتغيرت كلمة السر. هتحتاج تسجل دخولك من جديد على الأجهزة التانية.');
          }
          load();
        } catch (err) {
          bg.querySelector('#mErr').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
        }
      };
    }
  }

  // ---------- subscription ----------
  const PLANS = {
    basic: { name: 'أساسية', price: 99, feats: ['إيصالات وعملاء ومخزون بلا حدود', 'حساب واحد (صاحب المحل)', 'لوحة المتابعة اليومية', 'نسخ احتياطي يومي'] },
    pro: { name: 'احترافية', price: 199, feats: ['كل مميزات الأساسية', 'حسابات موظفين غير محدودة', 'تنبيهات نقص المخزون', 'أولوية في الدعم'] }
  };

  async function renderSubscription(el) {
    if (state.member?.role !== 'owner') {
      el.innerHTML = '<div class="card"><div class="empty"><div class="ic">🔒</div>الصفحة دي لصاحب المحل بس.</div></div>';
      return;
    }
    const info = await rpc('me', { p_token: token() });
    const s = info.shop;
    let statusHtml = '';
    if (s.plan === 'trial') {
      const left = info.shop.trial_days_left;
      statusHtml = left > 0
        ? `<div class="msg info">إنت في التجربة المجانية - فاضل <b>${left} يوم</b> (بتخلص ${dateAr(s.trial_ends_at)}).
            <div style="margin-top:.4rem;font-size:.9rem">تاريخ انتهاء التجربة: <b>${dateAr(s.trial_ends_at)}</b></div></div>`
        : `<div class="msg err">التجربة المجانية خلصت. فعّل اشتراكك عشان تكمل شغلك - بياناتك كلها محفوظة.</div>`;
    } else {
      statusHtml = `<div class="msg ok">اشتراكك (${PLANS[s.plan]?.name || s.plan}) شغال لحد <b>${dateAr(s.sub_ends_at)}</b>.
        <div style="margin-top:.4rem;font-size:.9rem">تاريخ انتهاء الاشتراك: <b>${dateAr(s.sub_ends_at)}</b></div></div>`;
    }
    if (info.pending_request) {
      statusHtml += `<div class="msg info">طلب الاشتراك بتاعك وصلنا وهيتفعل في أقرب وقت. لو محتاج تفعيل فوري كلمنا واتساب.</div>`;
    }

    let waSub = null;
    try {
      const ps = await rpc('get_platform_settings', {});
      if (ps && ps.subscribe_whatsapp) waSub = String(ps.subscribe_whatsapp);
    } catch (e) {}
    const waSubHtml = waSub ? `
      <div class="card" style="margin-bottom:1rem">
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">اشترك أو جدد على واتساب</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-bottom:.9rem">كلمنا على الرقم ده وهنفعّل اشتراكك بعد الدفع.</p>
        <div class="row" style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center">
          <a class="btn wa" id="subWaBtn" target="_blank" rel="noopener" href="https://wa.me/${waSub.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('عايز أشترك في الورشة - المحل: ' + ((state.shop && state.shop.name) || ''))}">واتساب الاشتراك</a>
          <span dir="ltr" style="font-family:monospace">${esc(waSub)}</span>
        </div>
      </div>` : '';

    el.innerHTML = `
      ${statusHtml}
      ${waSubHtml}
      <div class="card">
        <h2 style="font-size:1.1rem;margin-bottom:1rem">اختار خطتك</h2>
        <div class="plan-pick">
          ${Object.entries(PLANS).map(([k, p]) => `
            <div class="plan-opt" data-plan="${k}">
              <h3>${p.name}</h3>
              <div class="amount">${p.price} <small>جنيه/شهر</small></div>
              <ul style="list-style:none;text-align:right;margin-top:.8rem;font-size:.88rem">
                ${p.feats.map(f => `<li>✓ ${f}</li>`).join('')}
              </ul>
            </div>`).join('')}
        </div>
        <div class="field" style="max-width:200px"><label>عدد الشهور</label>
          <select id="subMonths">${[1, 3, 6, 12].map(n => `<option value="${n}">${n} ${n === 1 ? 'شهر' : 'شهور'}</option>`).join('')}</select>
        </div>
        <div id="subMsg"></div>
        <button class="btn" id="subBtn" disabled>اطلب الاشتراك</button>
        <p class="hint" style="margin-top:.8rem;color:var(--muted);font-size:.85rem">
          الدفع الأونلاين عن طريق Paymob (بطاقة أو محفظة إلكترونية) هيتفعل قريبًا. دلوقتي: اطلب الاشتراك وهنتواصل معاك لتحصيل المبلغ وتفعيل الحساب.
        </p>
      </div>`;

    let sel = null;
    el.querySelectorAll('.plan-opt').forEach(o => o.onclick = () => {
      el.querySelectorAll('.plan-opt').forEach(x => x.classList.remove('sel'));
      o.classList.add('sel');
      sel = o.dataset.plan;
      el.querySelector('#subBtn').disabled = false;
    });
    el.querySelector('#subBtn').onclick = async () => {
      if (!sel) return;
      try {
        await rpc('request_subscription', {
          p_token: token(), p_plan: sel, p_months: Number(el.querySelector('#subMonths').value)
        });
        el.querySelector('#subMsg').innerHTML = '<div class="msg ok">طلبك اتسجل ✓ هنتواصل معاك للدفع والتفعيل.</div>';
        el.querySelector('#subBtn').disabled = true;
      } catch (err) {
        el.querySelector('#subMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
  }

  // ---------- shop settings (owner) ----------
  async function renderSettings(el) {
    if (state.member?.role !== 'owner') {
      el.innerHTML = '<div class="card"><div class="empty"><div class="ic">🔒</div>الصفحة دي لصاحب المحل بس.</div></div>';
      return;
    }
    const info = await rpc('me', { p_token: token() });
    const s = info.shop;
    el.innerHTML = `
      <div class="card">
        <h2 style="font-size:1.1rem;margin-bottom:.3rem">إعدادات المحل</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-bottom:1.1rem">البيانات دي بتظهر على الإيصال اللي بتطبعه.</p>
        <div id="setMsg"></div>
        <form id="setForm">
          <div class="field"><label>اسم المحل *</label><input name="name" required value="${esc(s.name)}"></div>
          <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap">
            <div class="field" style="flex:1;min-width:170px"><label>تليفون المحل</label>
              <input name="phone" dir="ltr" style="text-align:left" value="${esc(s.phone || '')}" placeholder="01012345678"></div>
            <div class="field" style="flex:1;min-width:200px"><label>العنوان</label>
              <input name="address" value="${esc(s.address || '')}" placeholder="مثال: 12 شارع الهرم، الجيزة"></div>
          </div>
          <div class="field"><label>رقم واتساب المحل</label>
            <input name="wa_phone" dir="ltr" style="text-align:left" value="${esc(s.wa_phone || '')}" placeholder="01xxxxxxxxx">
            <div class="hint">الرقم اللي بيتكتب في رسالة الواتساب اللي بتتبعت للعميل مع رابط الإيصال.</div>
          </div>
          <div class="field"><label>شروط الإيصال</label>
            <textarea name="terms" rows="7" placeholder="كل شرط في سطر لوحده.">${esc(s.receipt_terms || '')}</textarea>
            <div class="hint">بتظهر على الإيصال تحت بيانات الجهاز وقبل خانة التوقيع. سيبها فاضية لو مش عايزها.</div>
          </div>
          <button class="btn" type="submit">حفظ</button>
        </form>
      </div>
      <div class="card" style="margin-top:1rem" id="permCard">
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">صلاحيات الموظفين</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-bottom:1rem">اختار إيه اللي الكاشير والفني يقدروا يعدلوه. صاحب المحل دايمًا بيقدر يعدل كل حاجة.</p>
        <div id="permMsg"></div>
        <div id="permTable"></div>
        <button class="btn" id="permSave" type="button" style="margin-top:.8rem">حفظ الصلاحيات</button>
      </div>
      <div class="card" style="margin-top:1rem" id="platCard" hidden>
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">رقم واتساب الاشتراك</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-bottom:1rem">الرقم اللي بيظهر في صفحة الموقع وفي صفحة الاشتراك، وبيتبعت عليه طلبات الاشتراك. اكتبه إنت هنا - مش بيتبعت في أي محادثة.</p>
        <div id="platMsg"></div>
        <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap;align-items:flex-end">
          <div class="field" style="flex:1;min-width:200px;margin-bottom:0"><label>رقم واتساب الاشتراك</label>
            <input id="platPhone" dir="ltr" style="text-align:left" placeholder="01xxxxxxxxx"></div>
          <button class="btn" id="platBtn" type="button">حفظ الرقم</button>
        </div>
      </div>
      <div class="card" style="margin-top:1rem">
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">الإيصالات التجريبية</h2>
        <p style="color:var(--muted);font-size:.85rem;margin-bottom:1rem">بيغيّر رقم التليفون في كل الإيصالات المعلّمة "بيانات تجريبية" لرقم واحد تختاره إنت. الافتراضي نجوم (010********) عشان يبان مقنّع في صور العرض.</p>
        <div id="demoMsg"></div>
        <div class="row" style="display:flex;gap:.8rem;flex-wrap:wrap;align-items:flex-end">
          <div class="field" style="flex:1;min-width:200px;margin-bottom:0"><label>الرقم</label>
            <input id="demoPhone" dir="ltr" style="text-align:left" placeholder="010********" value="010********"></div>
          <button class="btn" id="demoBtn" type="button">طبّقه على الإيصالات التجريبية</button>
        </div>
      </div>`;
    (async () => {
      const PERM_ROWS = [
        ['customer_name', 'اسم العميل'], ['customer_phone', 'رقم التليفون'], ['customer_phone2', 'تليفون تاني'],
        ['device', 'الجهاز'], ['serial', 'السيريال (IMEI)'], ['problem', 'العطل'], ['condition', 'حالة الجهاز'], ['dates', 'التواريخ'],
        ['price', 'السعر'], ['status', 'الحالة'], ['notes', 'ملاحظات'], ['comments', 'التعليقات'],
        ['cost', 'التكلفة'], ['payments', 'المدفوعات'], ['delete', 'مسح الإيصال']
      ];
      let perms = {};
      try { perms = await rpc('get_shop_perms', { p_token: token() }); } catch (e) { perms = {}; }
      const box = el.querySelector('#permTable');
      box.innerHTML = `<div class="table-wrap"><table class="tbl">
        <tr><th>الحقل</th><th>كاشير</th><th>فني</th></tr>
        ${PERM_ROWS.map(([k, label]) => {
          const p = perms[k] || {};
          return `<tr><td>${label}</td>
            <td><input type="checkbox" data-perm="${k}" data-role="cashier" ${p.cashier ? 'checked' : ''}></td>
            <td><input type="checkbox" data-perm="${k}" data-role="technician" ${p.technician ? 'checked' : ''}></td></tr>`;
        }).join('')}
      </table></div>`;
      el.querySelector('#permSave').onclick = async () => {
        const out = {};
        el.querySelectorAll('[data-perm]').forEach(cb => {
          const k = cb.dataset.perm;
          out[k] = out[k] || { cashier: false, technician: false };
          out[k][cb.dataset.role] = cb.checked;
        });
        try {
          await rpc('set_shop_perms', { p_token: token(), p_perms: out });
          el.querySelector('#permMsg').innerHTML = '<div class="msg ok">اتحفظت الصلاحيات ✓</div>';
        } catch (err) {
          el.querySelector('#permMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
        }
      };
    })();
    (async () => {
      try {
        const isPlat = await rpc('am_platform_admin', { p_token: token() });
        if (!isPlat) return;
        const ps = await rpc('get_platform_settings', {});
        const card = el.querySelector('#platCard');
        card.hidden = false;
        el.querySelector('#platPhone').value = (ps && ps.subscribe_whatsapp) || '';
        el.querySelector('#platBtn').onclick = async () => {
          try {
            await rpc('set_platform_setting', {
              p_token: token(), p_key: 'subscribe_whatsapp', p_value: el.querySelector('#platPhone').value.trim()
            });
            el.querySelector('#platMsg').innerHTML = '<div class="msg ok">اتحفظ ✓ الرقم ظاهر دلوقتي في الموقع وصفحة الاشتراك.</div>';
          } catch (err) {
            el.querySelector('#platMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
          }
        };
      } catch (e) {}
    })();
    el.querySelector('#demoBtn').onclick = async () => {
      const v = el.querySelector('#demoPhone').value.trim();
      if (!v) return;
      try {
        const r = await rpc('set_demo_phone', { p_token: token(), p_phone: v });
        el.querySelector('#demoMsg').innerHTML = `<div class="msg ok">اتغير رقم ${r.updated} إيصال تجريبي ✓</div>`;
      } catch (err) {
        el.querySelector('#demoMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
    el.querySelector('#setForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await rpc('set_shop_profile', {
          p_token: token(), p_name: f.name.value.trim(), p_phone: f.phone.value.trim(),
          p_address: f.address.value.trim(), p_terms: f.terms.value, p_wa_phone: f.wa_phone.value.trim()
        });
        state.shop = Object.assign({}, state.shop, {
          name: f.name.value.trim(), phone: f.phone.value.trim(),
          address: f.address.value.trim(), receipt_terms: f.terms.value,
          wa_phone: f.wa_phone.value.trim()
        });
        const sn = document.querySelector('.shop-name');
        if (sn) sn.textContent = state.shop.name;
        el.querySelector('#setMsg').innerHTML = '<div class="msg ok">اتحفظت ✓</div>';
      } catch (err) {
        el.querySelector('#setMsg').innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      }
    };
  }

  // ---------- my account ----------
  async function renderAccount(el) {
    const m = state.member || {};
    const roleAr = ({ owner: 'صاحب المحل', cashier: 'كاشير', technician: 'فني' })[m.role] || 'موظف';
    el.innerHTML = `
      <div class="card" style="max-width:520px">
        <h2 style="font-size:1.05rem;margin-bottom:.8rem">حسابي</h2>
        <div class="detail-grid">
          <div class="d"><div class="l">الاسم</div><div class="v">${esc(m.display_name || '')}</div></div>
          <div class="d"><div class="l">اسم المستخدم</div><div class="v" dir="ltr">${esc(m.username || '')}</div></div>
          <div class="d"><div class="l">الوظيفة</div><div class="v">${roleAr}</div></div>
          <div class="d"><div class="l">المحل</div><div class="v">${esc(state.shop?.name || '')}</div></div>
        </div>
      </div>
      <div class="card" style="max-width:520px;margin-top:1rem">
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">تغيير كلمة السر</h2>
        <div class="hint" style="color:var(--muted);font-size:.83rem;margin-bottom:.9rem">6 حروف على الأقل. باقي الأجهزة اللي عليها حسابك هتخرج، والجهاز ده هيفضل داخل.</div>
        <div id="pwMsg"></div>
        <form id="pwForm">
          <div class="field"><label>كلمة السر الحالية</label><input name="old" type="password" required autocomplete="current-password"></div>
          <div class="field"><label>كلمة السر الجديدة</label><input name="new1" type="password" required autocomplete="new-password"></div>
          <div class="field"><label>تأكيد كلمة السر الجديدة</label><input name="new2" type="password" required autocomplete="new-password"></div>
          <button class="btn" type="submit">حفظ كلمة السر</button>
        </form>
      </div>
      <div class="card" style="max-width:520px;margin-top:1rem">
        <h2 style="font-size:1.05rem;margin-bottom:.3rem">الخروج</h2>
        <div class="hint" style="color:var(--muted);font-size:.83rem;margin-bottom:.9rem">هيخرجك من الجهاز ده بس. كود المحل هيفضل محفوظ عشان تدخل بسرعة المرة الجاية.</div>
        <button class="btn ghost" id="accLogout" type="button">تسجيل الخروج</button>
      </div>`;
    const lo = el.querySelector('#accLogout');
    if (lo) lo.onclick = () => { if (window.W.logout) window.W.logout(); };
    el.querySelector('#pwForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target, msg = el.querySelector('#pwMsg');
      if (f.new1.value !== f.new2.value) { msg.innerHTML = '<div class="msg err">كلمتين السر مش زي بعض</div>'; return; }
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'جاري الحفظ...';
      try {
        await rpc('change_my_password', { p_token: token(), p_old_password: f.old.value, p_new_password: f.new1.value });
        f.reset();
        msg.innerHTML = '<div class="msg ok">اتغيرت كلمة السر ✅</div>';
      } catch (err) {
        msg.innerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      } finally {
        btn.disabled = false; btn.textContent = 'حفظ كلمة السر';
      }
    };
  }

  window.W.views2 = { renderCustomers, renderParts, renderTeam, renderSubscription, renderSettings, renderAccount };
})();
