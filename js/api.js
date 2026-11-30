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
    STAFF_LIMIT: 'وصلت للحد الأقصى من حسابات الموظفين. عشان تضيف موظف تاني محتاج اشتراك إضافي - كلم الدعم.',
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




  // ---- offline subscription guard ----
  const GK = 'warshty_guard';
  function guardLoad() { try { return JSON.parse(localStorage.getItem(GK) || 'null'); } catch (_) { return null; } }
  function guardTouch(info, cfg) {
    const prev = guardLoad() || {};
    const now = Date.now();
    const g = {
      last_check: now,
      max_seen: Math.max(prev.max_seen || 0, now),
      sub_ends_at: (info && info.shop && info.shop.sub_ends_at) || prev.sub_ends_at || null,
      plan: (info && info.shop && info.shop.plan) || prev.plan || null,
      has_access: info && info.shop ? info.shop.has_access : (prev.has_access ?? null),
      grace_days: (cfg && cfg.offline_grace_days) || prev.grace_days || 7,
      support_wa: (cfg && cfg.support_whatsapp) || prev.support_wa || ''
    };
    try { localStorage.setItem(GK, JSON.stringify(g)); } catch (_) {}
    return g;
  }
  function guardState() {
    const g = guardLoad();
    if (!g) return { locked: false };
    const now = Date.now();
    const grace = (g.grace_days || 7) * 86400000;
    if (g.max_seen && now < g.max_seen - 2 * 3600000) return { locked: true, reason: 'CLOCK', g: g };
    if (g.sub_ends_at && g.plan && g.plan !== 'trial' && new Date(g.sub_ends_at).getTime() < now) return { locked: true, reason: 'EXPIRED', g: g };
    if (g.last_check && now - g.last_check > grace) return { locked: true, reason: 'OFFLINE', g: g };
    return { locked: false, g: g };
  }

  // ---- offline write queue ----
  const QK = 'warshty_queue';
  function queueAll() { try { return JSON.parse(localStorage.getItem(QK) || '[]'); } catch (_) { return []; } }
  function queueSave(items) { try { localStorage.setItem(QK, JSON.stringify(items)); } catch (_) {} paintQueue(); }
  function queueCount() { return queueAll().length; }
  function paintQueue() {
    try {
      const n = queueCount();
      const el = document.getElementById('queueBar');
      if (el) {
        const bad = queueAll().filter(x => x.err).length;
        el.innerHTML = n
          ? (bad
              ? `⚠️ في ${n} تعديل محفوظ على الجهاز، منهم ${bad} مش راضي يترفع. افتح الإيصال/الفاتورة واتأكد منه.`
              : `⏳ في ${n} تعديل محفوظ على الجهاز ومستني النت يروح للسيرفر.`)
          : '';
        el.style.display = n ? '' : 'none';
      }
    } catch (_) {}
  }
  function queueAdd(fn, args) {
    const q = queueAll();
    q.push({ id: 'q' + Date.now() + Math.random().toString(36).slice(2, 7), fn: fn, args: args, ts: Date.now() });
    queueSave(q);
  }
  async function mutate(fn, args) {
    try { return await rpc(fn, args); }
    catch (err) {
      if (!isNetErr(err)) throw err;
      queueAdd(fn, args);
      return { queued: true };
    }
  }
  const LK = 'warshty_local_tickets';
  function localTickets() { try { return JSON.parse(localStorage.getItem(LK) || '[]'); } catch (_) { return []; } }
  function localSave(items) { try { localStorage.setItem(LK, JSON.stringify(items)); } catch (_) {} }
  function localAdd(t) { const a = localTickets(); a.unshift(t); localSave(a); }
  function localRemove(localId) { localSave(localTickets().filter(x => x.local_id !== localId)); }
  async function flushOne(item) {
    if (item.fn !== '__create_ticket') return rpc(item.fn, item.args);
    const a = item.args;
    const t = await rpc('create_ticket', {
      p_token: a.p_token, p_customer_name: a.customer_name, p_customer_phone: a.customer_phone,
      p_device: a.device, p_problem: a.problem, p_price: a.price, p_notes: a.notes, p_condition: a.condition
    });
    const extra = { p_token: a.p_token, p_ticket_id: t.id };
    if (a.serial) extra.p_serial = a.serial;
    if (a.customer_phone2) extra.p_customer_phone2 = a.customer_phone2;
    if (a.brand) extra.p_brand = a.brand;
    if (a.device_type) extra.p_device_type = a.device_type;
    if (Object.keys(extra).length > 2) { try { await rpc('update_ticket_fields', extra); } catch (_) {} }
    if (a.delivery_due) { try { await rpc('set_ticket_delivery', { p_token: a.p_token, p_ticket_id: t.id, p_due: a.delivery_due }); } catch (_) {} }
    localRemove(a.local_id);
    return t;
  }

  let flushing = false;
  async function flushQueue() {
    if (flushing) return { flushed: 0, conflicts: 0, left: queueCount(), busy: true };
    const q = queueAll();
    if (!q.length || (typeof navigator !== 'undefined' && navigator.onLine === false)) return { flushed: 0, conflicts: 0, left: q.length };
    flushing = true;
    try {
    const left = []; let flushed = 0, conflicts = 0;
    for (const item of q) {
      try {
        if (item.args && item.args.p_ticket_id && (item.fn === 'update_ticket_fields' || item.fn === 'update_ticket_v2')) {
          const cur = await rpc('get_ticket_stamp', { p_token: item.args.p_token, p_ticket_id: item.args.p_ticket_id }).catch(() => null);
          if (cur && cur.updated_at && new Date(cur.updated_at).getTime() > item.ts + 1500) { conflicts++; continue; }
        }
        await flushOne(item);
        flushed++;
      } catch (err) {
        if (isNetErr(err)) { left.push(item); }
        else { left.push(Object.assign({}, item, { err: String((err && err.message) || err).slice(0, 160) })); conflicts++; }
      }
    }
    const added = queueAll().filter(x => !q.some(y => y.id === x.id));
    queueSave(left.concat(added));
    return { flushed: flushed, conflicts: conflicts, left: left.length + added.length };
    } finally { flushing = false; }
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
    mutate, flushQueue, queueCount, paintQueue, guardTouch, guardState,
    localTickets, localAdd, localRemove,
    adminToken, saveAdminToken, clearAdminToken,
    state: { shop: null, member: null, hasAccess: undefined, pendingRequest: false }
  };
})();
