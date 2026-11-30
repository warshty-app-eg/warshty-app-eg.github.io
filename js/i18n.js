// i18n.js - Arabic/English switch. Arabic is the source language; English is mapped here.
(function () {
  var DICT = {
    // ---- shell / nav / roles ----
    "إيصالات مفتوحة": "Open receipts",
    "تمت ومستنية التسليم": "Done, awaiting pickup",
    "اتسلمت الشهر ده": "Delivered this month",
    "أحدث الإيصالات": "Latest receipts",
    "كل الإيصالات": "All receipts",
    "الرئيسية": "Home",
    "رقم": "No.", "الحالة": "Status", "التاريخ": "Date", "الاسم": "Name",
    "عدد الإيصالات": "Receipts", "إجمالي المصاريف": "Total spent", "آخر زيارة": "Last visit",
    "الدور": "Role", "كل الحالات": "All statuses",
    "إيصال جديد": "New receipt", "طباعة الإيصال": "Print receipt", "رجوع": "Back",
    "إضافة صور": "Add photos", "قطعة جديدة": "New part", "موظف جديد": "New staff",
    "جنيه/شهر": "EGP/month",
    "إنت في التجربة المجانية - فاضل": "You are on the free trial -",
    "تاريخ التسليم المتوقع": "Expected delivery date",
    "تاريخ التسليم": "Delivery date",
    "تاريخ الاستلام": "Received date",
    "حفظ التاريخ": "Save date",
    "اتحفظ التاريخ ✓": "Date saved ✓",
    "رقم تليفون تاني": "Second phone",
    "رقم تليفون تاني (اختياري)": "Second phone (optional)",
    "تليفون تاني": "Second phone",
    "سجل التعديلات": "Edit history",
    "واتساب ٢": "WhatsApp 2",
    "رقم التليفون": "Phone",
    "المحل": "Shop", "الكود": "Code", "الخطة": "Plan", "التجربة تخلص": "Trial ends",
    "الاشتراك ينتهي": "Subscription ends", "إيصالات": "Receipts", "مستخدمين": "Users",
    "إجراءات": "Actions", "أساسية": "Basic", "احترافية": "Pro",
    "تاريخ انتهاء الاشتراك": "Subscription end date",
    "تاريخ انتهاء التجربة": "Trial end date",
    "الورشة": "Al Warsha",
    "الرئيسية": "Home", "الإيصالات": "Receipts", "العملاء": "Customers",
    "المخزون": "Inventory", "الفريق": "Team", "الاشتراك": "Subscription", "الإعدادات": "Settings",
    "صاحب المحل": "Owner", "كاشير": "Cashier", "فني": "Technician", "موظف": "Staff",
    "تفاصيل الإيصال": "Receipt details", "الصفحة دي مش من صلاحيتك.": "You do not have access to this page.",
    "الصفحة دي لصاحب المحل بس.": "This page is for the shop owner only.",
    "الخروج": "Log out", "تسجيل الخروج": "Log out", "الحسابات": "Accounting", "صافي ربح الشهر": "Profit this month", "صافي الربح": "Net profit", "إيراد الشهر": "Revenue this month", "تكلفة قطع الغيار": "Parts cost", "المصروفات": "Expenses", "إضافة مصروف": "Add expense", "المحصل نقدًا": "Cash collected", "تكلفة المبيعات": "Sales cost", "مفيش مصروفات الشهر ده.": "No expenses this month.", "هيخرجك من الجهاز ده بس. كود المحل هيفضل محفوظ عشان تدخل بسرعة المرة الجاية.": "Signs you out on this device only. Your shop code stays saved for next time.", "التكلفة (قطع)": "Parts cost", "الربح": "Profit", "النوع": "Type", "المبلغ": "Amount", "خروج": "Log out", "دخول": "Log in", "حفظ": "Save", "تعديل": "Edit", "مسح": "Delete",
    "إيقاف": "Disable", "تشغيل": "Enable", "اختياري": "Optional", "ناقصة": "Low",
    // ---- statuses ----
    "جديدة": "New", "تحت الإصلاح": "In progress", "في انتظار قطع": "Waiting for parts",
    "رفض": "Rejected",
    "تمت": "Done", "اتسلمت": "Delivered", "ملغية": "Cancelled", "ج": "EGP",
    "خالص ✓": "Paid ✓", "شغال": "Active", "متوقف": "Disabled", "طلب اشتراك": "Subscription request",
    // ---- landing ----
    "المميزات": "Features", "الأسعار": "Pricing", "الأسئلة": "FAQ",
    "محلك كله في مكان واحد": "Your whole shop in one place",
    "الورشة برنامج عربي بسيط لمحال صيانة الموبايلات والإلكترونيات: إيصالات الإصلاح، العملاء، مخزون قطع الغيار، وحسابات الموظفين - من الموبايل أو الكمبيوتر.": "Al Warsha is a simple app for phone and electronics repair shops: repair receipts, customers, spare-parts stock and staff accounts - from your phone or computer.",
    "ابدأ تجربتك المجانية": "Start your free trial",
    "شوف الأسعار": "See pricing",
    "اشترك على واتساب": "Subscribe on WhatsApp",
    "14 يوم مجانًا - من غير بطاقة ولا التزام": "14 days free - no card, no commitment",
    "كل اللي محتاجه عشان تدير محلك": "Everything you need to run your shop",
    "مصمم لشغل محال الصيانة اليومي، مش برنامج محاسبة معقد.": "Built for day-to-day repair shop work, not complicated accounting.",
    "إيصالات إصلاح مرقمة": "Numbered repair receipts",
    "سجل الجهاز والعطل والسعر لكل عميل، وتابع الحالة: جديد، تحت الإصلاح، في انتظار قطع، تم، اتسلم.": "Record the device, fault and price for each customer, and track status: new, in progress, waiting for parts, done, delivered.",
    "ملفات العملاء": "Customer records",
    "اسم ورقم كل عميل محفوظ، مع عدد زياراته وإجمالي مصاريفه عندك.": "Every customer's name and number saved, with their visits and total spend.",
    "مخزون قطع الغيار": "Spare parts inventory",
    "كميات وأسعار شراء وبيع، وتنبيه تلقائي لما القطعة تقل عن الحد الأدنى.": "Quantities, purchase and sale prices, and an automatic alert when a part drops below its minimum.",
    "حسابات للموظفين": "Staff accounts",
    "كل موظف ليه يوزر نيم وباسوورد خاصة، وإنت تتحكم في حساباتهم وتوقفها وقت ما تحب.": "Each staff member gets their own username and password, and you control or disable their accounts any time.",
    "لوحة متابعة يومية": "Daily dashboard",
    "الإيصالات المفتوحة، إيراد الشهر، والقطع الناقصة - في شاشة واحدة.": "Open receipts, this month's revenue and parts running low - on one screen.",
    "شغال على أي جهاز": "Works on any device",
    "من المتصفح مباشرة، على الموبايل والكمبيوتر، من غير تحميل أو تثبيت.": "Straight from the browser, on phone or computer, no download or install.",
    "طباعة الإيصال للعميل": "Print the customer receipt",
    "اطبع إيصال استلام الجهاز بمقاس A4 بضغطة واحدة، من الموبايل أو الكمبيوتر، وبيانات محلك وشروطك عليه.": "Print the A4 device intake receipt in one click, from phone or computer, with your shop details and terms on it.",
    "أسعار بسيطة، من غير مفاجآت": "Simple pricing, no surprises",
    "ابدأ بـ 14 يوم تجربة مجانية كاملة. بعدها اختار الخطة اللي تناسبك.": "Start with a full 14-day free trial, then pick the plan that fits.",
    "أساسية": "Basic", "احترافية": "Pro", "جنيه": "EGP", "شهريًا": "per month",
    "إيصالات وعملاء ومخزون بلا حدود": "Unlimited receipts, customers and inventory",
    "حساب واحد (صاحب المحل)": "One account (shop owner)",
    "لوحة المتابعة اليومية": "Daily dashboard",
    "نسخ احتياطي يومي للبيانات": "Daily data backup",
    "نسخ احتياطي يومي": "Daily backup",
    "ابدأ مجانًا": "Start free", "الأنسب للمحال": "Most popular",
    "كل مميزات الأساسية": "Everything in Basic",
    "حسابات موظفين غير محدودة": "Unlimited staff accounts",
    "تنبيهات نقص المخزون": "Low-stock alerts",
    "أولوية في الدعم": "Priority support",
    "أسئلة شائعة": "FAQ",
    "هل محتاج أثبت برنامج على الجهاز؟": "Do I need to install anything?",
    "لا. الورشة يشتغل من المتصفح مباشرة على الموبايل أو الكمبيوتر، وتحديثاته بتوصلك تلقائيًا.": "No. Al Warsha runs straight from the browser on your phone or computer, and updates arrive automatically.",
    "بياناتي آمنة؟": "Is my data safe?",
    "بيانات كل محل معزولة تمامًا عن باقي المحال، وكلمات السر متشفرة ولا يمكن لأي حد (حتى إحنا) قراءتها. البيانات على خوادم Supabase الأوروبية مع نسخ احتياطي يومي.": "Each shop's data is fully isolated from other shops. Passwords are hashed and nobody, not even us, can read them. Data sits on Supabase's European servers with daily backups.",
    "موظفي يقدروا يشوفوا كل حاجة؟": "Can my staff see everything?",
    "لأ، كل موظف بيشوف اللي يخصه بس. صاحب المحل بيشوف كل حاجة: الأرباح والتقارير والمخزون والفريق. الفني بيشوف ويحدث حالة الإيصالات المتعينة عليه بس. الكاشير بيفتح الإيصالات وياخد المدفوعات من غير ما يشوف التكلفة أو الأرباح. وإنت تقدر توقف حساب أي موظف في أي وقت.": "No. Each staff member sees only what concerns them. The owner sees everything: profit, reports, inventory and team. A technician sees and updates only the receipts assigned to him. A cashier opens receipts and takes payments without seeing cost or profit. You can disable any staff account at any time.",
    "لو خلصت التجربة المجانية هفقد بياناتي؟": "If the trial ends, do I lose my data?",
    "لا. بياناتك بتفضل محفوظة، وبس بيتوقف الدخول لحد ما تفعّل اشتراكك. أول ما تدفع بترجع تلاقي كل حاجة زي ما هي.": "No. Your data stays saved; only sign-in pauses until you activate a subscription. Once you pay, everything is back as it was.",
    "أدفع إزاي؟": "How do I pay?",
    "الدفع هيكون متاح أونلاين عن طريق Paymob (بطاقة أو محفظة إلكترونية). ولحد ما يتفعل، تواصل معنا وهنفعّل اشتراكك يدوي.": "Online payment through Paymob (card or mobile wallet) is coming. Until then, contact us and we will activate your subscription manually.",
    "أقدر ألغي في أي وقت؟": "Can I cancel any time?",
    "أيوه. مفيش عقد ولا التزام. تقدر توقف الاشتراك في أي شهر، ودخولك بيفضل شغال لحد آخر الفترة المدفوعة.": "Yes. No contract, no commitment. You can stop the subscription in any month and keep access until the end of the paid period.",
    "جاهز ترتب شغل محلك؟": "Ready to organise your shop?",
    "افتح حسابك في دقيقة، وسجل أول إيصال النهارده.": "Open your account in a minute and record your first receipt today.",
    "ابدأ تجربتك المجانية - 14 يوم": "Start your free trial - 14 days",
    "أو اشترك على واتساب": "Or subscribe on WhatsApp",
    "برنامج إدارة محال الصيانة": "Repair shop management software",
    "صُنع في مصر": "Made in Egypt",
    // ---- auth ----
    "مثال: hima-store": "e.g. hima-store",
    "مثال: مركز هيما للصيانة": "e.g. Hima Repair Center",
    "جاري الدخول...": "Signing in...",
    "جاري الإنشاء...": "Creating account...",
    "جاري التحميل...": "Loading...",
    "جاري تحميل الإيصال...": "Loading the receipt...",
    // ---- api errors ----
    "انتهت الجلسة، سجل دخولك من جديد": "Session expired, please sign in again",
    "في حاجة غلط، راجع البيانات": "Something is wrong, check your details",
    "الحساب ده متوقف، كلم صاحب المحل": "This account is disabled, contact the shop owner",
    "حساب المحل متوقف، تواصل مع الدعم": "This shop account is disabled, contact support",
    "التجربة المجانية خلصت. فعّل اشتراكك عشان تكمل": "Free trial ended. Activate your subscription to continue",
    "اسم المستخدم ده محجوز": "That username is taken",
    "اسم المستخدم 3 حروف على الأقل": "Username must be at least 3 characters",
    "كلمة السر 6 حروف على الأقل": "Password must be at least 6 characters",
    "اكتب الاسم كامل": "Enter the full name",
    "اكتب اسم المحل": "Enter the shop name",
    "كود المحل: حروف إنجليزي صغيرة وأرقام وشرطة، من 3 لـ 30 خانة": "Shop code: lowercase letters, digits and hyphens, 3 to 30 characters",
    "كود المحل ده محجوز، جرب كود تاني": "That shop code is taken, try another",
    "اكتب اسم العميل": "Enter the customer name",
    "اكتب نوع الجهاز": "Enter the device type",
    "حالة غير صحيحة": "Invalid status", "خطة غير صحيحة": "Invalid plan",
    "العنصر مش موجود": "Item not found",
    "الصلاحية دي لصاحب المحل بس": "Owner only",
    "الحاجة دي لصاحب المحل بس": "Owner only",
    "في طلب اشتراك مستني المراجعة بالفعل": "A subscription request is already pending",
    "الإجراء ده مش من صلاحيتك": "You are not allowed to do this",
    "الوظيفة دي مش موجودة": "That role does not exist",
    "حصل خطأ، جرب تاني": "Something went wrong, try again",
    // ---- dashboard / receipts ----
    "إيراد الشهر": "This month's revenue",
    "عميل مسجل": "Registered customers",
    "قطع تحت الحد الأدنى": "Parts below minimum",
    "لسه مفيش إيصالات. ابدأ بأول إيصال من صفحة الإيصالات.": "No receipts yet. Start with your first receipt from the Receipts page.",
    "بحث بالاسم أو الرقم أو الجهاز أو رقم الإيصال": "Search by name, phone, device or receipt number",
    "مفيش إيصالات مطابقة.": "No matching receipts.",
    "إيصال": "Receipt", "الفني": "Technician",
    "اسم العميل *": "Customer name *",
    "رقم التليفون (واتساب)": "Phone (WhatsApp)",
    "الجهاز *": "Device *",
    "مثال: iPhone 12": "e.g. iPhone 12",
    "العطل": "Fault",
    "مثال: شاشة مكسورة": "e.g. broken screen",
    "مثال: الجهاز سليم، خدش على الظهر، الشاشة مكسورة": "e.g. device intact, scratch on the back, screen broken",
    "السعر المتفق عليه": "Agreed price",
    "ملاحظات": "Notes",
    "جاري رفع الصور...": "Uploading photos...",
    "الإيصال اتحفظ، تقدر تضيف الصور من صفحته.": "Receipt saved. You can add photos from its page.",
    "نقدي": "Cash", "فودافون كاش": "Vodafone Cash", "انستاباي": "InstaPay",
    "تحويل بنكي": "Bank transfer", "غير ذلك": "Other",
    "الإيصال مش موجود.": "Receipt not found.",
    "واتساب": "WhatsApp",
    "الإيصالات التجريبية مالهاش رقم حقيقي": "Demo receipts have no real number",
    "إيصال تجريبي": "Demo receipt",
    "العميل": "Customer", "التليفون": "Phone", "الجهاز": "Device", "حسابي": "My account", "تغيير كلمة السر": "Change password", "الوظيفة": "Role", "السيريال (IMEI)": "Serial / IMEI", "الماركة": "Brand", "نوع الجهاز": "Device type", "موبايل": "Mobile", "تابلت": "Tablet", "ساعة": "Watch", "لابتوب": "Laptop", "سماعات": "Earphones", "أخرى": "Other",
    "حالة الجهاز": "Device condition",
    "حالة الجهاز وقت الاستلام": "Device condition on intake",
    "فتحت": "Opened", "آخر تحديث": "Last updated", "الفني المسؤول": "Assigned technician",
    "صور الجهاز": "Device photos", "صورة الجهاز": "Device photo",
    "+ إضافة صور": "+ Add photos",
    "مفيش صور للجهاز ده.": "No photos for this device.",
    "السعر": "Price", "التكلفة (قطع)": "Cost (parts)",
    "تحديث الحالة": "Update status", "حفظ التعديلات": "Save changes",
    "المتفق عليه": "Agreed", "المدفوع": "Paid", "المتبقي": "Remaining",
    "مفيش دفعات مسجلة.": "No payments recorded.",
    "المبلغ": "Amount", "ملاحظة": "Note",
    "طريقة الدفع": "Payment method", "إضافة دفعة": "Add payment",
    "متأكد إنك عايز تمسح الإيصال ده نهائي؟ مش هينفع ترجعه.": "Delete this receipt for good? It cannot be undone.",
    "الصور اترفعت ✓": "Photos uploaded ✓",
    "اتعين الفني ✓": "Technician assigned ✓",
    "تمسح الدفعة دي؟": "Delete this payment?",
    "اتحفظت التعديلات ✓": "Changes saved ✓",
    "الصورة مش مقروءة": "That image could not be read",
    "رفع الصور فشل:": "Photo upload failed:",
    "الطباعة مش متاحة على الجهاز ده. جرب تفتح التطبيق من متصفح كروم.": "Printing is not available on this device. Try opening the app in Chrome.",
    "أهلاً": "Hello",
    "إيصال استلام جهاز من": "Device intake receipt from",
    "رقم الإيصال:": "Receipt no:",
    "الحالة:": "Status:",
    "المتفق عليه:": "Agreed price:",
    "تشوف تفاصيل الإيصال وصور الجهاز من الرابط:": "See the receipt details and device photos here:",
    "الشروط والأحكام": "Terms and conditions",
    "الرابط ناقص. افتح الرابط اللي وصلك من المحل.": "The link is incomplete. Open the link you got from the shop.",
    "الإيصال مش موجود أو الرابط غلط.": "Receipt not found or the link is wrong.",
    // ---- customers / parts / team ----
    "بحث بالاسم أو رقم التليفون": "Search by name or phone",
    "مفيش عملاء لسه. بيتسجلوا تلقائيًا أول ما تعمل إيصال برقم تليفون.": "No customers yet. They are saved automatically when you create a receipt with a phone number.",
    "بحث بالاسم أو الكود": "Search by name or code",
    "المخزون فاضي. ضيف أول قطعة غيار.": "Inventory is empty. Add your first part.",
    "متأكد إنك عايز تمسح القطعة دي؟": "Delete this part?",
    "تعديل قطعة": "Edit part", "قطعة جديدة": "New part",
    "اسم القطعة *": "Part name *", "الكود (SKU)": "Code (SKU)", "الكمية": "Quantity",
    "سعر الشراء": "Purchase price", "سعر البيع": "Sale price",
    "نبهني لما تقل عن": "Alert me below",
    "تغيير كلمة السر": "Change password",
    "تعديل موظف": "Edit staff", "موظف جديد": "New staff",
    "اسم الموظف *": "Staff name *", "اسم المستخدم *": "Username *",
    "اسم الموظف": "Staff name", "اسم المستخدم": "Username",
    "كلمة سر جديدة (سيبها فاضية لو مش عايز تغيرها)": "New password (leave blank to keep it)",
    "كلمة السر *": "Password *", "كلمة السر": "Password",
    "اتغيرت كلمة السر. هتحتاج تسجل دخولك من جديد على الأجهزة التانية.": "Password changed. You will need to sign in again on other devices.",
    // ---- subscription / settings ----
    "اختار خطتك": "Choose your plan",
    "عدد الشهور": "Number of months", "عدد الشهور؟": "Number of months?",
    "شهر": "month", "شهور": "months",
    "اطلب الاشتراك": "Request subscription",
    "طلبك اتسجل ✓ هنتواصل معاك للدفع والتفعيل.": "Your request is saved ✓ We will contact you for payment and activation.",
    "طلب الاشتراك بتاعك وصلنا وهيتفعل في أقرب وقت. لو محتاج تفعيل فوري كلمنا واتساب.": "Your subscription request reached us and will be activated soon. If you need instant activation, message us on WhatsApp.",
    "عايز أشترك في الورشة - المحل:": "I want to subscribe to Al Warsha - shop:",
    "اشترك أو جدد على واتساب": "Subscribe or renew on WhatsApp",
    "كلمنا على الرقم ده وهنفعّل اشتراكك بعد الدفع.": "Message us on this number and we will activate your subscription after payment.",
    "واتساب الاشتراك": "Subscription WhatsApp",
    "الدفع الأونلاين عن طريق Paymob (بطاقة أو محفظة إلكترونية) هيتفعل قريبًا. دلوقتي: اطلب الاشتراك وهنتواصل معاك لتحصيل المبلغ وتفعيل الحساب.": "Online payment via Paymob (card or mobile wallet) is coming soon. For now: request the subscription and we will contact you to collect the amount and activate the account.",
    "إعدادات المحل": "Shop settings",
    "البيانات دي بتظهر على الإيصال اللي بتطبعه.": "These details appear on the receipt you print.",
    "اسم المحل *": "Shop name *",
    "تليفون المحل": "Shop phone",
    "العنوان": "Address",
    "مثال: 12 شارع الهرم، الجيزة": "e.g. 12 Haram St, Giza",
    "رقم واتساب المحل": "Shop WhatsApp number",
    "الرقم اللي بيتكتب في رسالة الواتساب اللي بتتبعت للعميل مع رابط الإيصال.": "The number written in the WhatsApp message sent to the customer with the receipt link.",
    "شروط الإيصال": "Receipt terms",
    "كل شرط في سطر لوحده.": "One condition per line.",
    "بتظهر على الإيصال تحت بيانات الجهاز وقبل خانة التوقيع. سيبها فاضية لو مش عايزها.": "Shown on the receipt below the device details and above the signature. Leave it empty if you do not want it.",
    "رقم واتساب الاشتراك": "Subscription WhatsApp number",
    "الرقم اللي بيظهر في صفحة الموقع وفي صفحة الاشتراك، وبيتبعت عليه طلبات الاشتراك. اكتبه إنت هنا - مش بيتبعت في أي محادثة.": "The number shown on the landing page and the subscription page, and where subscription requests go. Type it here yourself - it never goes through a chat.",
    "حفظ الرقم": "Save number",
    "الإيصالات التجريبية": "Demo receipts",
    "الرقم": "Number",
    "طبّقه على الإيصالات التجريبية": "Apply to demo receipts",
    "اتحفظ ✓ الرقم ظاهر دلوقتي في الموقع وصفحة الاشتراك.": "Saved ✓ The number now shows on the site and the subscription page.",
    "اتحفظت ✓": "Saved ✓",
    // ---- admin ----
    "مفيش محال مسجلة لسه.": "No shops registered yet.",
    "تشغيل المحل ده؟": "Enable this shop?",
    "إيقاف المحل ده؟ هيتسجل خروج كل مستخدميه.": "Disable this shop? All its users will be signed out."
  };

  // dynamic strings (runtime values inside the text)
  var PATTERNS = [
    [/^اشتراكك بينتهي بعد (\d+) يوم\.$/, "Your subscription ends in $1 days."],
    [/^جدّد اشتراكك$/, "Renew"],
    [/^فعّل اشتراكك$/, "Activate"],
    [/^متوقع (.+)$/, "Expected $1"],
    [/^اتسلمت في (.+)$/, "Delivered $1"],
    [/^(.+) · (صاحب المحل|كاشير|فني|موظف)$/, function (m) { var r = { "صاحب المحل": "Owner", "كاشير": "Cashier", "فني": "Technician", "موظف": "Staff" }; return m[1] + " · " + r[m[2]]; }],
    [/^\((بتخلص|ينتهي) (.+)\)\.$/, "(ends $2)."],
    [/^(\d+) يوم$/, "$1 days"],
    [/^(صاحب المحل|كاشير|فني|موظف) · (.+)$/, function (m) { var r = { "صاحب المحل": "Owner", "كاشير": "Cashier", "فني": "Technician", "موظف": "Staff" }; return r[m[1]] + " · " + m[2]; }],
    [/^إيصال #(\d+)$/, 'Receipt #$1'],
    [/^الإيصال #(\d+)$/, 'Receipt #$1'],
    [/^فاضل (\d+) يوم على نهاية تجربتك المجانية\.$/, '$1 days left in your free trial.'],
    [/^إنت في التجربة المجانية - فاضل (\d+) يوم \(بتخلص (.+)\)\.$/, 'You are on the free trial - $1 days left (ends $2).'],
    [/^التجربة المجانية خلصت\. فعّل اشتراكك عشان تكمل شغلك - بياناتك كلها محفوظة\.$/, 'Free trial ended. Activate your subscription to keep working - all your data is saved.'],
    [/^اشتراكك \((.+)\) شغال لحد (.+)\.$/, 'Your $1 plan is active until $2.'],
    [/^اتغير رقم (\d+) إيصال تجريبي ✓$/, 'Updated the phone on $1 demo receipts ✓'],
    [/^بيغيّر رقم التليفون في كل الإيصالات المعلّمة "بيانات تجريبية" لرقم واحد تختاره إنت\. الافتراضي نجوم \(010\*+\) عشان يبان مقنّع في صور العرض\.$/, 'Changes the phone on every receipt marked "demo data" to one number you pick. The default is stars (010********) so it reads as masked in promo shots.'],
    [/^بيغيّر رقم التليفون في كل الإيصالات المعلّمة "بيانات تجريبية" لرقم واحد تختاره إنت\.$/, 'Changes the phone on every receipt marked "demo data" to one number you pick.'],
    [/^(.+) جنيه$/, '$1 EGP'],
    [/^(\d+) جنيه\/شهر$/, '$1 EGP/month'],
    [/^(\d+) (شهر|شهور)$/, '$1 months']
  ];

  var KEY = 'warshty_lang';
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
  function T(ar, en) { return lang() === 'en' ? en : ar; }
  function tr(text) {
    var t = String(text).trim();
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(DICT, t)) return DICT[t];
    for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i][0].test(t)) return t.replace(PATTERNS[i][0], PATTERNS[i][1]);
    // strip emoji / symbols around the words (e.g. "🎫 الإيصالات", "✓ كل مميزات الأساسية")
    var lead = (t.match(/^[^\u0600-\u06FFA-Za-z0-9]+/) || [''])[0];
    var tail = (t.match(/[^\u0600-\u06FFA-Za-z0-9]+$/) || [''])[0];
    var core = t.slice(lead.length, t.length - tail.length);
    if (core && core !== t && Object.prototype.hasOwnProperty.call(DICT, core)) return lead + DICT[core] + tail;
    if (core && core !== t) {
      for (var j = 0; j < PATTERNS.length; j++) if (PATTERNS[j][0].test(core)) return lead + core.replace(PATTERNS[j][0], PATTERNS[j][1]) + tail;
    }
    return null;
  }
  function applyAttrs(root) {
    if (!root.querySelectorAll) return;
    var els = root.querySelectorAll('[placeholder],[title],[aria-label]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      ['placeholder', 'title', 'aria-label'].forEach(function (a) {
        var v = e.getAttribute(a);
        if (!v) return;
        var r = tr(v);
        if (r !== null) e.setAttribute(a, r);
      });
    }
  }
  function apply(root) {
    if (lang() !== 'en') return;
    root = root || document.body;
    if (!root) return;
    if (root.nodeType === 3) { // text node
      var r0 = tr(root.nodeValue);
      if (r0 !== null) {
        var lead = (root.nodeValue.match(/^\s*/) || [''])[0];
        var tail = (root.nodeValue.match(/\s*$/) || [''])[0];
        root.nodeValue = lead + r0 + tail;
      }
      return;
    }
    applyAttrs(root);
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      var r = tr(n.nodeValue);
      if (r !== null) {
        var lead2 = (n.nodeValue.match(/^\s*/) || [''])[0];
        var tail2 = (n.nodeValue.match(/\s*$/) || [''])[0];
        n.nodeValue = lead2 + r + tail2;
      }
    }
  }
  function setLang(l) { try { localStorage.setItem(KEY, l); } catch (e) {} location.reload(); }
  function dir() {
    var l = lang();
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
  }
  function switchButton() {
    if (document.getElementById('langBtn')) return;
    var b = document.createElement('button');
    b.id = 'langBtn';
    b.type = 'button';
    b.textContent = lang() === 'en' ? 'ع' : 'EN';
    b.title = lang() === 'en' ? 'العربية' : 'English';
    b.style.cssText = 'position:fixed;bottom:14px;inset-inline-start:14px;z-index:99999;background:#0b2a5b;color:#fff;border:0;border-radius:999px;padding:.5rem .85rem;font:700 13px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';
    b.onclick = function () { setLang(lang() === 'en' ? 'ar' : 'en'); };
    document.body.appendChild(b);
  }
  function boot() {
    dir();
    if (document.title && lang() === 'en') {
      var t = tr(document.title);
      if (t) document.title = t;
    }
    apply(document.body);
    switchButton();
    if (lang() === 'en') {
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (!m.addedNodes) continue;
          for (var j = 0; j < m.addedNodes.length; j++) {
            var nd = m.addedNodes[j];
            if (nd.nodeType === 1) apply(nd);
            else if (nd.nodeType === 3 && nd.parentNode) apply(nd);
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  window.I18N = { lang: lang, T: T, tr: tr, apply: apply, set: setLang };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
