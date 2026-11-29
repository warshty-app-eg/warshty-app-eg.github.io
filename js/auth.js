// auth.js - login + signup views
(function () {
  const { esc, rpc, saveToken, slugify, state } = window.W;

  function eyeBind(root) {
    root.querySelectorAll('.eye').forEach(btn => {
      btn.onclick = () => {
        const inp = btn.parentElement.querySelector('input');
        inp.type = inp.type === 'password' ? 'text' : 'password';
        btn.textContent = inp.type === 'password' ? '👁️' : '🙈';
      };
    });
  }

  function renderLogin(root, errMsg) {
    const lastSlug = localStorage.getItem('warshty_last_slug') || '';
    root.innerHTML = `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="emblem"><svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true"><rect x="13" y="6" width="22" height="36" rx="6" fill="none" stroke="#fff" stroke-width="3.2"/><circle cx="24" cy="24" r="6.2" fill="#22a34a"/><path d="M20.6 24.2l2.4 2.6 4.4-4.8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <h1>أهلًا بعودتك</h1>
        <p class="sub">سجّل دخولك لحساب محلك</p>
        ${errMsg ? `<div class="msg err">${esc(errMsg)}</div>` : ''}
        <form id="loginForm">
          ${lastSlug ? `
          <div class="shop-chip" id="shopChip" style="display:flex;align-items:center;gap:.5rem;justify-content:space-between;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:.6rem .8rem;margin-bottom:.9rem">
            <span>المحل: <b dir="ltr">${esc(lastSlug)}</b></span>
            <button type="button" class="btn small ghost" id="chShop">تغيير</button>
          </div>
          <input type="hidden" name="slug" value="${esc(lastSlug)}">` : `
          <div class="field">
            <label>كود المحل</label>
            <input name="slug" required placeholder="مثال: hima-store" dir="ltr" style="text-align:left">
          </div>`}
          <div class="field">
            <label>اسم المستخدم</label>
            <input name="username" required autocomplete="username" dir="ltr" style="text-align:left">
          </div>
          <div class="field">
            <label>كلمة السر</label>
            <div class="pass-wrap">
              <input name="password" type="password" required autocomplete="current-password">
              <button type="button" class="eye">👁️</button>
            </div>
          </div>
          <label class="check-row"><input type="checkbox" name="remember" checked> تذكرني على الجهاز ده</label>
          <button class="btn block" type="submit">دخول</button>
        </form>
        <p class="switch">محلك لسه مش مسجل؟ <a href="#/signup">افتح حساب مجانًا</a></p>
        <p class="switch"><a href="index.html">← رجوع للصفحة الرئيسية</a></p>
      </div>
    </div>`;
    eyeBind(root);
    const chShop = root.querySelector('#chShop');
    if (chShop) chShop.onclick = () => {
      const chip = root.querySelector('#shopChip');
      const hid = root.querySelector('input[name="slug"]');
      const val = hid.value;
      chip.remove(); hid.remove();
      const box = document.createElement('div');
      box.className = 'field';
      box.innerHTML = '<label>كود المحل</label><input name="slug" required dir="ltr" style="text-align:left" value="' + esc(val) + '">';
      const form = root.querySelector('#loginForm');
      form.insertBefore(box, form.firstChild);
      box.querySelector('input').focus();
    };
    root.querySelector('#loginForm').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'جاري الدخول...';
      try {
        const r = await rpc('login', {
          p_slug: f.slug.value.trim(), p_username: f.username.value.trim(),
          p_password: f.password.value, p_remember: f.remember.checked
        });
        saveToken(r.token, f.remember.checked);
        localStorage.setItem('warshty_last_slug', f.slug.value.trim().toLowerCase());
        state.shop = r.shop; state.member = r.member;
        location.hash = '#/app';
      } catch (err) {
        renderLogin(root, err.message);
        if (f.slug.value) {
          const nf = root.querySelector('#loginForm');
          nf.slug.value = f.slug.value; nf.username.value = f.username.value;
        }
      }
    };
  }

  function renderSignup(root, errMsg, keep) {
    root.innerHTML = `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="emblem"><svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true"><rect x="13" y="6" width="22" height="36" rx="6" fill="none" stroke="#fff" stroke-width="3.2"/><circle cx="24" cy="24" r="6.2" fill="#22a34a"/><path d="M20.6 24.2l2.4 2.6 4.4-4.8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <h1>افتح حساب محلك</h1>
        <p class="sub">14 يوم تجربة مجانية كاملة - من غير بطاقة</p>
        ${errMsg ? `<div class="msg err">${esc(errMsg)}</div>` : ''}
        <form id="signupForm">
          <div class="field">
            <label>اسم المحل</label>
            <input name="shop_name" required placeholder="مثال: مركز هيما للصيانة" value="${esc(keep?.shop_name || '')}">
          </div>
          <div class="field">
            <label>كود المحل (بيستخدمه فريقك عند الدخول)</label>
            <input name="slug" required dir="ltr" style="text-align:left" placeholder="hima-store" value="${esc(keep?.slug || '')}">
            <div class="hint">حروف إنجليزي صغيرة وأرقام وشرطة فقط</div>
          </div>
          <div class="field">
            <label>اسمك (صاحب المحل)</label>
            <input name="owner_name" required value="${esc(keep?.owner_name || '')}">
          </div>
          <div class="field">
            <label>اسم المستخدم</label>
            <input name="username" required autocomplete="username" dir="ltr" style="text-align:left" value="${esc(keep?.username || '')}">
          </div>
          <div class="field">
            <label>كلمة السر</label>
            <div class="pass-wrap">
              <input name="password" type="password" required autocomplete="new-password">
              <button type="button" class="eye">👁️</button>
            </div>
            <div class="hint">6 حروف على الأقل</div>
          </div>
          <button class="btn block" type="submit">إنشاء الحساب</button>
        </form>
        <p class="switch">عندك حساب؟ <a href="#/login">سجل دخولك</a></p>
      </div>
    </div>`;
    eyeBind(root);
    const form = root.querySelector('#signupForm');
    form.shop_name.addEventListener('input', () => {
      if (!form.slug.dataset.touched) form.slug.value = slugify(form.shop_name.value);
    });
    form.slug.addEventListener('input', () => { form.slug.dataset.touched = '1'; });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const keepVals = {
        shop_name: form.shop_name.value, slug: form.slug.value,
        owner_name: form.owner_name.value, username: form.username.value
      };
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'جاري الإنشاء...';
      try {
        const r = await rpc('signup_shop', {
          p_shop_name: form.shop_name.value.trim(), p_slug: form.slug.value.trim().toLowerCase(),
          p_owner_name: form.owner_name.value.trim(), p_username: form.username.value.trim(),
          p_password: form.password.value
        });
        saveToken(r.token, true);
        state.shop = r.shop; state.member = r.member;
        location.hash = '#/app';
      } catch (err) {
        renderSignup(root, err.message, keepVals);
      }
    };
  }

  window.W.auth = { renderLogin, renderSignup };
})();
