// main.js - router + app shell
(function () {
  const { esc, rpc, token, clearToken, state, dateAr } = window.W;
  const root = document.getElementById('root');

  const NAV = [
    { path: 'dashboard', label: 'الرئيسية', ic: '📊', roles: ['owner', 'cashier', 'technician'] },
    { path: 'tickets', label: 'الإيصالات', ic: '🎫', roles: ['owner', 'cashier', 'technician'] },
    { path: 'sales', label: 'المبيعات', ic: '🛒', roles: ['owner', 'cashier'] },
    { path: 'customers', label: 'العملاء', ic: '👥', roles: ['owner', 'cashier'] },
    { path: 'parts', label: 'المخزون', ic: '📦', roles: ['owner'] },
    { path: 'accounting', label: 'الحسابات', ic: '📈', roles: ['owner'] },
    { path: 'team', label: 'الفريق', ic: '🧑‍🔧', roles: ['owner'] },
    { path: 'subscription', label: 'الاشتراك', ic: '💳', roles: ['owner'] },
    { path: 'settings', label: 'الإعدادات', ic: '⚙️', roles: ['owner'] },
    { path: 'account', label: 'حسابي', ic: '🔑', roles: ['owner', 'cashier', 'technician'] }
  ];

  function shell(activePath) {
    return `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand" style="display:flex;align-items:center;gap:.5rem"><span style="width:26px;height:26px;border-radius:999px;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="display:block"><rect x="6.6" y="2.6" width="10.8" height="18.8" rx="2.6" fill="none" stroke="#1d4ed8" stroke-width="1.9"/><path d="M9.6 12.3l2 2 3.5-4.1" fill="none" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg></span> الورشة</div>
        <div class="shop-name">${esc(state.shop?.name || '')}</div>
        ${NAV.filter(n => !n.roles || n.roles.includes(state.member?.role)).map(n => `<a class="nav ${activePath === n.path ? 'on' : ''}" href="#/app/${n.path === 'dashboard' ? '' : n.path}">${n.ic} ${n.label}</a>`).join('')}
        <div class="spacer"></div>
        <a class="nav" href="#" id="logoutBtn">🚪 خروج</a>
      </aside>
      <div class="main">
        <div class="topbar">
          <div style="display:flex;align-items:center;gap:.6rem">
            <button class="burger" id="burger">☰</button>
            <h1 id="pageTitle"></h1>
          </div>
          <div class="who" dir="auto">${esc(state.member?.display_name || '')} · ${(() => { const ar = ({ owner: 'صاحب المحل', cashier: 'كاشير', technician: 'فني' })[state.member?.role] || 'موظف'; const en = ({ owner: 'Owner', cashier: 'Cashier', technician: 'Technician' })[state.member?.role] || 'Staff'; return window.I18N ? window.I18N.T(ar, en) : ar; })()}</div>
        </div>
        <div id="queueBar" class="offline-bar" style="display:none;background:#dbeafe;border-color:#93c5fd;color:#1e3a8a"></div>
        <div id="offlineSlot">${state.offline ? `<div class="offline-bar" id="offlineBar">📴 وضع بدون إنترنت - بتشوف آخر بيانات محفوظة على الجهاز. أي تعديل محتاج نت.</div>` : ''}</div>
        <div id="trialSlot"></div>
        <div id="page"></div>
      </div>
    </div>`;
  }

  function trialBanner() {
    if (!state.shop) return '';
    if (state.shop.plan === 'trial') {
      const left = Math.max(0, Math.ceil((new Date(state.shop.trial_ends_at) - Date.now()) / 86400000));
      if (left > 0 && left <= 5) {
        return `<div class="trial-banner">⏳ فاضل ${left} يوم على نهاية تجربتك المجانية. <a href="#/app/subscription">فعّل اشتراكك</a></div>`;
      }
      if (left <= 0) {
        return `<div class="msg err">التجربة المجانية خلصت. <a href="#/app/subscription">فعّل اشتراكك</a> عشان تكمل شغلك.</div>`;
      }
    } else if (state.shop.sub_ends_at) {
      const days = Math.ceil((new Date(state.shop.sub_ends_at) - Date.now()) / 86400000);
      if (days <= 0) {
        return `<div class="msg err">اشتراكك انتهى. <a href="#/app/subscription">جدّد اشتراكك</a> عشان تكمل شغلك.</div>`;
      }
      if (days <= 7) {
        return `<div class="trial-banner">⏳ اشتراكك بينتهي بعد ${days} يوم. <a href="#/app/subscription">جدّد اشتراكك</a></div>`;
      }
    }
    return '';
  }

  async function ensureSession() {
    if (!token()) { location.hash = '#/login'; return false; }
    try {
      const info = await rpc('me', { p_token: token() });
      state.shop = info.shop;
      state.member = info.member;
      state.hasAccess = info.shop.has_access;
      state.pendingRequest = info.pending_request;
      state.offline = false;
      window.W.cacheSet('me', info);
      rpc('app_config', {}).then(cfg => window.W.guardTouch(info, cfg)).catch(() => window.W.guardTouch(info, null));
      window.W.flushQueue().catch(() => {});
      return true;
    } catch (err) {
      // No internet: keep the session and show the last saved data instead of logging out.
      const cached = window.W.cacheGet('me');
      if (window.W.isNetErr(err) && cached && cached.member) {
        state.shop = cached.shop;
        state.member = cached.member;
        state.hasAccess = cached.shop.has_access;
        state.pendingRequest = cached.pending_request;
        state.offline = true;
        return true;
      }
      clearToken();
      location.hash = '#/login';
      return false;
    }
  }

  window.addEventListener('online', () => { window.W.flushQueue().then(r => { if (r && r.flushed) { window.W.paintQueue(); } }).catch(() => {}); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) window.W.paintQueue(); });

  function renderLock(reason, g) {
    const wa = (g && g.support_wa) || '';
    const title = reason === 'EXPIRED' ? 'اشتراك محلك خلص'
      : reason === 'OFFLINE' ? 'محتاج نت للتأكد من الاشتراك'
      : 'تاريخ الجهاز مش مظبوط';
    const body = reason === 'EXPIRED'
      ? 'الاشتراك انتهى وبياناتك كلها محفوظة. فعّل الاشتراك وارجع كمّل شغلك على طول.'
      : reason === 'OFFLINE'
      ? 'الجهاز قعد من غير نت مدة أطول من المسموح، والتطبيق لازم يتأكد من الاشتراك. وصّل النت واضغط تحقق دلوقتي، وكل حاجة محفوظة زي ما هي.'
      : 'الساعة في الجهاز اتغيرت لوقت قديم. ظبط تاريخ ووقت الموبايل تلقائي وبعدين اضغط تحقق دلوقتي.';
    root.innerHTML = `
      <div class="auth-page"><div class="card auth-card" style="text-align:center">
        <div class="emblem" style="margin:0 auto 1rem">🔒</div>
        <h1 style="font-size:1.2rem">${title}</h1>
        <p class="sub" style="margin:.6rem 0 1.2rem">${body}</p>
        ${wa ? `<a class="btn block" href="https://wa.me/${wa.replace(/\D/g,'')}" target="_blank" rel="noopener">كلم الدعم على واتساب</a><div style="height:.5rem"></div>` : ''}
        <button class="btn block ghost" id="relockBtn">تحقق دلوقتي</button>
      </div></div>`;
    const btn = root.querySelector('#relockBtn');
    if (btn) btn.onclick = async () => {
      btn.disabled = true; btn.textContent = 'بنتحقق...';
      try { await ensureSession(); } catch (_) {}
      const st = window.W.guardState();
      if (st.locked) { btn.disabled = false; btn.textContent = 'لسه مش متأكدين - جرب تاني'; }
      else location.reload();
    };
  }

  async function route() {
    const h = location.hash || '#/';
    const parts = h.replace(/^#\//, '').split('/');

    if (parts[0] === 'admin') {
      if (window.W.adminToken()) window.W.admin.renderAdmin(root);
      else window.W.admin.renderAdminLogin(root);
      return;
    }
    if (parts[0] === 'login') { window.W.auth.renderLogin(root); return; }
    if (parts[0] === 'signup') { window.W.auth.renderSignup(root); return; }

    if (parts[0] !== 'app') {
      if (token()) {
        if (await ensureSession()) { location.hash = '#/app'; }
      } else {
        location.hash = '#/login';
      }
      return;
    }

    const gs = window.W.guardState ? window.W.guardState() : { locked: false };
    if (gs.locked && (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      renderLock(gs.reason, gs.g); return;
    }
    if (!state.member || state.hasAccess === undefined) {
      if (!(await ensureSession())) return;
    }

    const sub = parts[1] || 'dashboard';
    const detailId = parts[2];
    const navItem = NAV.find(n => n.path === sub) || NAV[0];

    root.innerHTML = shell(navItem.path);
    document.getElementById('pageTitle').textContent =
      sub === 'tickets' && detailId ? 'تفاصيل الإيصال'
        : sub === 'sales' && detailId === 'new' ? 'بيع جديد'
        : sub === 'sales' && detailId ? 'فاتورة بيع'
        : navItem.label;
    document.getElementById('trialSlot').innerHTML = trialBanner();
    const isEn = () => { try { return localStorage.getItem('warshty_lang') === 'en'; } catch (_) { return false; } };
    const doLogout = async () => {
      const n = window.W.queueCount ? window.W.queueCount() : 0;
      const msg = n
        ? (isEn()
            ? `There ${n === 1 ? 'is 1 unsynced change' : 'are ' + n + ' unsynced changes'} saved on this device. Logging out discards ${n === 1 ? 'it' : 'them'} for good.\n\nLog out anyway?`
            : `فيه ${n} تعديل لسه متزامنتش ومحفوظين على الجهاز. لو خرجت هيتشالوا ومش هيرجعوا.\n\nتحب تخرج برضه؟`)
        : (isEn() ? 'Log out on this device? Your shop code stays saved.' : 'تسجيل الخروج من الجهاز ده؟ كود المحل هيفضل محفوظ.');
      if (!window.confirm(msg)) return false;
      try { await rpc('logout', { p_token: token() }); } catch (_) {}
      clearToken();
      state.shop = null; state.member = null;
      location.hash = '#/login';
      return true;
    };
    window.W.logout = doLogout;
    document.getElementById('logoutBtn').onclick = (e) => { e.preventDefault(); doLogout(); };
    const burger = document.getElementById('burger');
    const sidebar = document.getElementById('sidebar');
    burger.onclick = () => sidebar.classList.toggle('open');
    sidebar.querySelectorAll('a.nav').forEach(a => a.addEventListener('click', () => sidebar.classList.remove('open')));

    const page = document.getElementById('page');
    const allowed = !navItem.roles || navItem.roles.includes(state.member?.role);
    if (!allowed) {
      page.innerHTML = `<div class="card"><div class="empty"><div class="ic">🔒</div>الصفحة دي مش من صلاحيتك.</div></div>`;
      return;
    }
    const gated = ['dashboard', 'tickets', 'customers', 'parts', 'sales'].includes(sub);
    if (gated && !state.hasAccess) {
      page.innerHTML = `<div class="card"><div class="empty">
        <div class="ic">⏳</div>
        التجربة المجانية خلصت وبياناتك محفوظة بالكامل.<br><br>
        <a class="btn" href="#/app/subscription">فعّل اشتراكك</a>
      </div></div>`;
      return;
    }

    try {
      if (sub === 'dashboard') await window.W.views1.renderDashboard(page);
      else if (sub === 'tickets' && detailId) await window.W.views1.renderTicketDetail(page, detailId);
      else if (sub === 'tickets') await window.W.views1.renderTickets(page);
      else if (sub === 'sales' && detailId === 'new') await window.W.views4.renderNew(page);
      else if (sub === 'sales' && detailId) await window.W.views4.renderReceipt(page, detailId);
      else if (sub === 'sales') await window.W.views4.renderSales(page);
      else if (sub === 'customers') await window.W.views2.renderCustomers(page);
      else if (sub === 'parts') await window.W.views2.renderParts(page);
      else if (sub === 'team') await window.W.views2.renderTeam(page);
      else if (sub === 'subscription') await window.W.views2.renderSubscription(page);
      else if (sub === 'settings') await window.W.views2.renderSettings(page);
      else if (sub === 'accounting') await window.W.views3.renderAccounting(page);
      else if (sub === 'account') await window.W.views2.renderAccount(page);
      else await window.W.views1.renderDashboard(page);
    } catch (err) {
      if (err.code === 'SESSION_EXPIRED') {
        clearToken(); state.member = null;
        location.hash = '#/login';
        return;
      }
      if (err.code === 'SUBSCRIPTION_REQUIRED') {
        state.hasAccess = false;
        page.innerHTML = `<div class="card"><div class="empty">
          <div class="ic">⏳</div>
          التجربة المجانية خلصت وبياناتك محفوظة بالكامل.<br><br>
          <a class="btn" href="#/app/subscription">فعّل اشتراكك</a>
        </div></div>`;
        return;
      }
      page.innerHTML = `<div class="card"><div class="msg err">${esc(err.message)}</div></div>`;
    }
  }

  window.addEventListener('hashchange', route);
  route();
})();
