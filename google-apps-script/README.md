# حفظ الليدات في Google Sheet

كل من يكمل الاختبار (أو يخرج عند سؤال الاستثمار) يُرسل كسطر في شيت اسمه `Leads`.

## الإعداد (مرة واحدة، 5 دقائق)

1. أنشئ Google Sheet جديد (مثلاً: "ليدات الاستشارة").
2. من القائمة: **Extensions > Apps Script**.
3. احذف الكود الموجود والصق محتوى `lead-webhook.gs` كاملاً، ثم احفظ.
   - اختياري: ضع بريدك في `NOTIFY_EMAIL` لتصلك رسالة مع كل ليد مؤهل.
4. **Deploy > New deployment** > نوع **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - اضغط Deploy ووافق على الصلاحيات.
5. انسخ رابط **Web app URL** (ينتهي بـ `/exec`). افتحه في المتصفح، يجب أن يظهر `{"ok":true,...}`.
6. في GitHub: **Settings > Secrets and variables > Actions > Variables > New repository variable**
   - Name: `LEAD_WEBHOOK_URL`
   - Value: رابط `/exec`
7. أعد النشر: **Actions > Deploy to GitHub Pages > Run workflow**، أو أي دمج في `main`.

## ملاحظات

- عند تعديل السكربت لاحقاً: **Deploy > Manage deployments > Edit > Version: New version**. لا تنشئ deployment جديد وإلا تغيّر الرابط.
- الرابط يظهر داخل كود الموقع للزوار، وهذا طبيعي. أسوأ ما يمكن لأحد فعله هو إضافة سطور وهمية للشيت، ولا يستطيع قراءته.
- عمود `stage`: `completed` = أكمل وأعطى رقمه، `exit:not-ready` = رفض الاستثمار وخرج قبل كتابة رقمه.
- أي نص يرسله الزائر يُحفظ كنص عادي وليس كمعادلة: الخلية التي تبدأ بـ `=` أو `+` أو `-` أو `@` أو tab تُسبق بعلامة `'` مخفية، فيبقى رقم الواتساب ظاهراً كما هو `+971...`.
