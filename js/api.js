// api.js - Supabase RPC client + session store + helpers
(function () {
  const cfg = window.WARSHTY_CONFIG || {};
  const sb = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

  const TOKEN_KEY = 'warshty_token';
  const ADMIN_KEY = 'warshty_admin_token';

  function token() { return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || ''; }
  function saveToken(t, remember) {
    clearToken();
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
  }
  function clearToken() { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); }
  function adminToken() { return sessionStorage.getItem(ADMIN_KEY) || ''; }
  function saveAdminToken(t) { sessionStorage.setItem(ADMIN_KEY, t); }
  function clearAdminToken() { sessionStorage.removeItem(ADMIN_KEY); }

  const ERR = {
    SESSION_EXPIRED: 'انتهت الجلسة، سجل دخولك من جديد',
    BAD_LOGIN: 'في حاجة غلط، راجع البيانات',
    ACCOUNT_DISABLED: 'الحساب ده متوقف، كلم صاحب المحل',
    SHOP_DISABLED: 'حساب المحل متوقف، تواصل مع الدعم',
    SUBSCRIPTION_REQUIRED: 'التجربة المجانية خلصت. فعّل اشتراكك عشان تكمل',
    USERNAME_TAKEN: 'اسم المستخدم ده محجوز',
    USERNAME_SHORT: 'اسم المستخدم 3 حروف على الأقل',
    PASSWORD_SHORT: 'كلمة السر 6 حروف على الأقل',
    NAME_SHORT: 'اكتب الاسم كامل',
    SHOP_NAME_SHORT: 'اكتب اسم المحل',
    SLUG_INVALID: 'كود المحل: حروف إنجليزي صغيرة وأرقام وشرطة، من 3 لـ 30 خانة',
    SLUG_TAKEN: 'كود المحل ده محجوز، جرب كود تاني',
    CUSTOMER_NAME_SHORT: 'اكتب اسم العميل',
    DEVICE_SHORT: 'اكتب نوع الجهاز',
    BAD_STATUS: 'حالة غير صحيحة',
    BAD_PLAN: 'خطة غير صحيحة',
    NOT_FOUND: 'العنصر مش موجود',
    OWNER_ONLY: 'الصلاحية دي لصاحب المحل بس',
    REQUEST_PENDING: 'في طلب اشتراك مستني المراجعة بالفعل',
    NOT_ALLOWED: 'الإجراء ده مش من صلاحيتك',
    BAD_ROLE: 'الوظيفة دي مش موجودة',
    OWNER_ONLY: 'الحاجة دي لصاحب المحل بس'
  };

  async function rpc(fn, args) {
    const { data, error } = await sb.rpc(fn, args || {});
    if (error) {
      const m = (error.message || '').match(/[A-Z_]{4,}/);
      const code = m ? m[0] : null;
      const net = (typeof navigator !== 'undefined' && navigator.onLine === false) || /fetch|network|load failed|Failed to fetch/i.test(String(error.message || ''));
      const e = new Error(ERR[code] || (net ? 'محتاج نت عشان تحفظ. جرّب تاني لما النت يرجع.' : 'مش قادر أحفظ التعديل ده. جرّب تاني' + (code ? ' (' + code + ')' : '')));
      e.code = code; e.raw = error.message;
      throw e;
    }
    return data;
  }


  // ---- offline cache (last good data, per shop session) ----
  const CK = 'warshty_cache_';
  function cacheSet(k, v) { try { localStorage.setItem(CK + k, JSON.stringify({ t: Date.now(), v: v })); } catch (_) {} }
  function cacheGet(k) { try { const raw = localStorage.getItem(CK + k); if (!raw) return null; return JSON.parse(raw).v; } catch (_) { return null; } }
  function isNetErr(e) { return (typeof navigator !== 'undefined' && navigator.onLine === false) || /fetch|network|load failed/i.test(String(e && e.message || '')); }

  // helpers
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function isEn() { return window.I18N && window.I18N.lang() === 'en'; }
  function money(n) {
    const v = Number(n || 0);
    if (isEn()) return 'EGP ' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });
    return v.toLocaleString('ar-EG', { maximumFractionDigits: 2 }).replace(/\u061c/g, '') + ' ج';
  }
  function dateAr(iso) {
    if (!iso) return '-';
    return new Date(iso).toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function timeAr(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString(isEn() ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit' });
  }
  function dateTimeAr(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    const day = d.toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
    const t = d.toLocaleTimeString(isEn() ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit' });
    return isEn() ? day + ', ' + t : day + ' - ' + t;
  }
  function slugify(s) {
    return String(s || '').toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s]+/g, '-').replace(/-+/g, '-').slice(0, 30);
  }

  const STATUS = {
    new: 'جديدة',
    in_progress: 'تحت الإصلاح',
    waiting_parts: 'في انتظار قطع',
    done: 'تمت',
    delivered: 'اتسلمت',
    cancelled: 'ملغية',
    rejected: 'رفض'
  };

  window.W = {
    sb, rpc, esc, money, dateAr, timeAr, dateTimeAr, slugify, STATUS,
    token, saveToken, clearToken, cacheSet, cacheGet, isNetErr,
    adminToken, saveAdminToken, clearAdminToken,
    state: { shop: null, member: null, hasAccess: undefined, pendingRequest: false }
  };
})();
