// public.js - read-only customer receipt page (r.html?t=<public_token>)
(function () {
  const { esc, rpc, money, dateAr, timeAr, dateTimeAr, STATUS } = window.W;
  const CFG = window.WARSHTY_CONFIG || {};
  const box = document.getElementById('pub');
  const tok = new URLSearchParams(location.search).get('t') || '';

  function photoUrl(path) {
    return CFG.SUPABASE_URL + '/storage/v1/object/public/ticket-photos/' + path;
  }

  function render(r) {
    document.title = 'إيصال #' + r.ticket_no + ' - ' + (r.shop.name || 'الورشة');
    const contact = [r.shop.phone, r.shop.address].filter(x => x && String(x).trim());
    const photos = Array.isArray(r.photos) ? r.photos : [];
    const terms = String(r.terms || '').trim();
    const paid = Number(r.paid || 0), rem = Number(r.remaining || 0);
    box.innerHTML = `
      <div class="pub-bar">
        <span class="brand" style="display:inline-flex;align-items:center;gap:.5rem"><span style="width:26px;height:26px;border-radius:999px;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="display:block"><rect x="6.6" y="2.6" width="10.8" height="18.8" rx="2.6" fill="none" stroke="#1d4ed8" stroke-width="1.9"/><path d="M9.6 12.3l2 2 3.5-4.1" fill="none" stroke="#16a34a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg></span> الورشة</span>
        <button class="btn small" id="pPrint">🖨 طباعة</button>
      </div>
      <div class="rsheet" id="sheet">
        <div class="rhead">
          <div class="rshop">${esc(r.shop.name || '')}</div>
          ${contact.length ? `<div class="rcontact">${contact.map(x => esc(x)).join(' • ')}</div>` : ''}
        </div>
        <div class="rtitle">إيصال استلام جهاز للصيانة</div>
        <div class="rmeta">
          <div>رقم الإيصال: <b dir="ltr">#${r.ticket_no}</b></div>
          <div>تاريخ الاستلام: <b>${dateTimeAr(r.received_at || r.created_at)}</b></div>
        </div>
        <table class="rtbl">
          <tr><th>العميل</th><td>${esc(r.customer_name)}</td><th>الحالة</th><td>${STATUS[r.status] || r.status}</td></tr>
          <tr><th>الجهاز</th><td colspan="3">${esc(r.device)}</td></tr>
          ${r.brand ? `<tr><th>الماركة</th><td colspan="3">${esc(r.brand)}</td></tr>` : ''}
          ${r.serial ? `<tr><th>السيريال (IMEI)</th><td colspan="3" dir="ltr" style="text-align:left">${esc(r.serial)}</td></tr>` : ''}
          ${r.customer_phone2 ? `<tr><th>تليفون تاني</th><td colspan="3" dir="ltr" style="text-align:left">${esc(r.customer_phone2)}</td></tr>` : ''}
          <tr><th>تاريخ الاستلام</th><td>${dateAr(r.received_at || r.created_at)}</td><th>تاريخ التسليم</th><td>${r.delivered_at ? dateAr(r.delivered_at) : (r.delivery_due ? dateAr(r.delivery_due) : '-')}</td></tr>
          <tr><th>العطل</th><td colspan="3">${esc(r.problem) || '-'}</td></tr>
          ${r.condition ? `<tr><th>حالة الجهاز</th><td colspan="3">${esc(r.condition)}</td></tr>` : ''}
          <tr><th>المتفق عليه</th><td class="rmoney">${money(r.price)}</td><th>المدفوع</th><td>${money(paid)}</td></tr>
          <tr><th>المتبقي</th><td colspan="3" class="${rem > 0 ? 'rrem' : 'rpaid'}">${rem > 0 ? money(rem) : 'خالص ✓'}</td></tr>
        </table>
        ${photos.length ? `<div class="rphotos">${photos.map(p => `<a href="${photoUrl(p)}" target="_blank" rel="noopener"><img src="${photoUrl(p)}" alt="صورة الجهاز" loading="lazy"></a>`).join('')}</div>` : ''}
        ${terms ? `<div class="rterms"><div class="rterms-h">الشروط والأحكام</div>${terms.split('\n').filter(x => x.trim()).map(l => `<p>${esc(l.trim())}</p>`).join('')}</div>` : ''}
        <div class="rsigs"><div>توقيع العميل</div><div>التوقيع المعتمد</div></div>
        <div class="rfoot">تم الإصدار بواسطة الورشة</div>
      </div>`;
    document.getElementById('pPrint').onclick = () => window.print();
  }

  (async () => {
    if (!tok) {
      box.innerHTML = '<div class="card"><div class="empty"><div class="ic">🔗</div>الرابط ناقص. افتح الرابط اللي وصلك من المحل.</div></div>';
      return;
    }
    try {
      const r = await rpc('public_receipt_v2', { p_token: tok });
      render(r);
    } catch (err) {
      box.innerHTML = '<div class="card"><div class="empty"><div class="ic">❌</div>الإيصال مش موجود أو الرابط غلط.</div></div>';
    }
  })();
})();
