// admin.js - platform admin panel (route #/admin)
(function () {
  const { esc, rpc, dateAr, adminToken, saveAdminToken, clearAdminToken } = window.W;

  function renderAdminLogin(root, errMsg) {
    root.innerHTML = `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="emblem">🛡️</div>
        <h1>لوحة تحكم المنصة</h1>
        <p class="sub">دخول المشرف فقط</p>
        ${errMsg ? `<div class="msg err">${esc(errMsg)}</div>` : ''}
        <form id="aForm">
          <div class="field"><label>اسم المستخدم</label><input name="username" required dir="ltr" style="text-align:left"></div>
          <div class="field"><label>كلمة السر</label>
            <div class="pass-wrap">
              <input name="password" type="password" required>
              <button type="button" class="eye">👁️</button>
            </div>
          </div>
          <button class="btn block" type="submit">دخول</button>
        </form>
      </div>
    </div>`;
    const eye = root.querySelector('.eye');
    eye.onclick = () => {
      const inp = root.querySelector('input[name=password]');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    };
    root.querySelector('#aForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        const r = await rpc('admin_login', { p_username: f.username.value.trim(), p_password: f.password.value });
        saveAdminToken(r.token);
        renderAdmin(root);
      } catch (err) {
        renderAdminLogin(root, err.message);
      }
    };
  }

  async function renderAdmin(root) {
    root.innerHTML = `
    <div class="main" style="margin-inline-start:0;max-width:1100px;margin:0 auto;padding:1.5rem">
      <div class="topbar">
        <h1>🛡️ لوحة تحكم الورشة</h1>
        <button class="btn ghost small" id="aLogout">خروج</button>
      </div>
      <div class="card" id="aList"><div class="empty">جاري التحميل...</div></div>
    </div>`;
    root.querySelector('#aLogout').onclick = () => { clearAdminToken(); location.hash = '#/admin'; location.reload(); };
    let shops;
    try {
      shops = await rpc('admin_list_shops', { p_token: adminToken() });
    } catch (err) {
      renderAdminLogin(root, err.message);
      return;
    }
    const box = root.querySelector('#aList');
    box.innerHTML = shops.length ? `<div class="table-wrap"><table class="tbl">
      <tr><th>المحل</th><th>الكود</th><th>الخطة</th><th>التجربة تخلص</th><th>الاشتراك ينتهي</th><th>إيصالات</th><th>مستخدمين</th><th>الحالة</th><th>إجراءات</th></tr>
      ${shops.map(s => `<tr>
        <td>${esc(s.name)}</td><td dir="ltr">${esc(s.slug)}</td><td>${esc(s.plan)}</td>
        <td>${dateAr(s.trial_ends_at)}</td><td>${s.sub_ends_at ? dateAr(s.sub_ends_at) : '-'}</td>
        <td>${s.ticket_count}</td><td>${s.member_count}</td>
        <td>${s.active ? '<span class="badge b-done">شغال</span>' : '<span class="badge b-cancelled">موقوف</span>'}
          ${s.requests && s.requests.length ? '<span class="badge b-in_progress">طلب اشتراك</span>' : ''}</td>
        <td style="white-space:nowrap">
          <button class="btn small" data-plan="basic" data-shop="${s.id}">أساسية</button>
          <button class="btn small" data-plan="pro" data-shop="${s.id}">احترافية</button>
          <button class="btn small ${s.active ? 'danger' : 'ghost'}" data-toggle="${s.id}" data-active="${s.active}">${s.active ? 'إيقاف' : 'تشغيل'}</button>
        </td></tr>`).join('')}
      </table></div>` : `<div class="empty"><div class="ic">🏪</div>مفيش محال مسجلة لسه.</div>`;

    box.querySelectorAll('[data-plan]').forEach(b => b.onclick = async () => {
      const months = Number(prompt('عدد الشهور؟', '1'));
      if (!months) return;
      try {
        await rpc('admin_set_subscription', { p_token: adminToken(), p_shop_id: b.dataset.shop, p_plan: b.dataset.plan, p_months: months });
        renderAdmin(root);
      } catch (err) { alert(err.message); }
    });
    box.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
      const toActive = b.dataset.active !== 'true';
      if (!confirm(toActive ? 'تشغيل المحل ده؟' : 'إيقاف المحل ده؟ هيتسجل خروج كل مستخدميه.')) return;
      try {
        await rpc('admin_set_shop_active', { p_token: adminToken(), p_shop_id: b.dataset.toggle, p_active: toActive });
        renderAdmin(root);
      } catch (err) { alert(err.message); }
    });
  }

  window.W.admin = { renderAdminLogin, renderAdmin };
})();
