# Pinterest Pin Generator API

مشروع يقوم بتوليد صور Pinterest Pin احترافية من خلال API.

## الهدف
إنشاء خادم (Server/API) يستقبل بيانات وصفية (عنوان، نص فرعي، لون، وصورة أساسية) ويُرجع ملف صورة (PNG أو WEBP) مصمم بدقة عالية (1000×1500 px) ومناسب لمنشورات Pinterest الخاصة بالوصفات والمخبوزات.

## المواصفات
- أبعاد الصورة: 1000 عرض × 1500 ارتفاع (نسبة 2:3)
- منطقة صورة رئيسية (MAIN_IMAGE): تغطي 80% من الإطار، وتملأ العرض كاملًا (object-fit: cover)
- شريط لوني (COLOR_BAND): ارتفاعه 300px، لونه الافتراضي `#5B3A1D`، يتداخل 14px مع الصورة للأعلى
- نص العنوان (TITLE_TEXT): بخط Playfair Display، أبيض، بحجم ~90px، uppercase، في منتصف الشريط
- نص فرعي (SUBTITLE_TEXT): بخط Inter، أبيض، حجم ~36px، أسفله مباشرة
- زوايا الصورة كلها مستديرة (radius 20px)
- ظل خفيف (drop shadow) أسفل منطقة الصورة
- دعم تنسيقات PNG و WEBP

## التثبيت
```bash
npm install
```

## التشغيل
```bash
npm start
```

## استخدام الـAPI
أرسل طلب POST إلى `/render` مع البيانات التالية:

### الحقول الإلزامية:
- `main_image`: رابط الصورة الرئيسية
- `title`: العنوان الرئيسي
- `subtitle`: النص الفرعي

### الحقول الاختيارية:
- `color`: لون الشريط اللوني (الافتراضي: `#5B3A1D`)
- `format`: تنسيق الصورة - `png` أو `webp` (الافتراضي: `png`)

### مثال:
```json
{
  "main_image": "https://example.com/cake.jpg",
  "color": "#5B3A1D",
  "title": "BAKE RECIPES",
  "subtitle": "Brown minimalist bakery template",
  "format": "png"
}
```

### مثال باستخدام cURL:
```bash
curl -X POST http://localhost:3000/render \
-H "Content-Type: application/json" \
-d '{
  "main_image": "https://example.com/cake.jpg",
  "color": "#5B3A1D",
  "title": "BAKE RECIPES",
  "subtitle": "Brown minimalist bakery template",
  "format": "png"
}' \
--output pin.png
```
