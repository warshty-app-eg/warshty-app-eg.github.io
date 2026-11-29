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
        <div class="emblem">🔧</div>
        <h1>أهلًا بعودتك</h1>
        <p class="sub">سجّل دخولك لحساب محلك</p>
        ${errMsg ? `<div class="msg err">${esc(errMsg)}</div>` : ''}
        <form id="loginForm">
          <div class="field">
            <label>كود المحل</label>
            <input name="slug" required value="${esc(lastSlug)}" placeholder="مثال: hima-store" dir="ltr" style="text-align:left">
          </div>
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
        <div class="emblem">🔧</div>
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
