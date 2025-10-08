const express = require('express');
const { createCanvas, loadImage, registerFont } = require('canvas');
const axios = require('axios');
const sharp = require('sharp');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// التأكد من وجود مجلد الخطوط
const fontsDir = path.join(__dirname, 'fonts');
if (!fs.existsSync(fontsDir)) {
  fs.mkdirSync(fontsDir);
}

// تحميل الخطوط (إذا كانت موجودة محلياً)
try {
  registerFont(path.join(__dirname, 'fonts', 'PlayfairDisplay-Regular.ttf'), { family: 'Playfair Display' });
  registerFont(path.join(__dirname, 'fonts', 'Inter-Regular.ttf'), { family: 'Inter' });
} catch (e) {
  console.log('الخطوط غير موجودة محلياً، سيتم استخدام الخطوط الافتراضية');
  // استخدام خطوط بديلة إذا لم تكن الخطوط المطلوبة متاحة
  try {
    registerFont(path.join(__dirname, 'fonts', 'PlayfairDisplay.ttf'), { family: 'Playfair Display' });
    registerFont(path.join(__dirname, 'fonts', 'Inter.ttf'), { family: 'Inter' });
  } catch (e2) {
    console.log('الخطوط البديلة غير موجودة أيضاً، سيتم استخدام الخطوط الافتراضية للنظام');
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/', (req, res) => {
  res.send('Pinterest Pin Generator API - استخدم POST /render لإنشاء صور Pin');
});

app.post('/render', async (req, res) => {
  try {
    const { main_image, color = '#5B3A1D', title, subtitle, format = 'png' } = req.body;

    // التحقق من صحة المدخلات
    if (!main_image) {
      return res.status(400).json({ error: 'معلم main_image إلزامي' });
    }
    if (!title) {
      return res.status(400).json({ error: 'معلم title إلزامي' });
    }
    if (!subtitle) {
      return res.status(400).json({ error: 'معلم subtitle إلزامي' });
    }
    if (format && !['png', 'webp'].includes(format.toLowerCase())) {
      return res.status(400).json({ error: 'يجب أن يكون التنسيق png أو webp' });
    }

    // تحميل الصورة الرئيسية
    let imageBuffer;
    try {
      const response = await axios({
        method: 'get',
        url: main_image,
        responseType: 'arraybuffer',
        timeout: 15000 // زيادة مهلة التحميل
      });
      imageBuffer = Buffer.from(response.data, 'binary');
    } catch (error) {
      return res.status(400).json({ error: 'فشل في تحميل الصورة: ' + error.message });
    }

    // معالجة الصورة باستخدام sharp للحصول على أفضل جودة
    // منطقة الصورة الرئيسية: 80% من الإطار، تغطي العرض كاملًا
    const processedImage = await sharp(imageBuffer)
      .resize({
        width: 1000,
        height: 1200, // 80% من 1500px
        fit: 'cover',
        position: 'center'
      })
      .toBuffer();

    // إنشاء لوحة الرسم بالأبعاد المطلوبة: 1000x1500px بنسبة 2:3
    const canvas = createCanvas(1000, 1500);
    const ctx = canvas.getContext('2d');

    // رسم الخلفية البيضاء مع الزوايا المستديرة (radius: 20px)
    ctx.fillStyle = 'white';
    roundRect(ctx, 0, 0, 1000, 1500, 20);
    ctx.fill();

    // إضافة ظل خفيف تحت منطقة الصورة
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;

    // رسم الصورة الرئيسية
    const img = await loadImage(processedImage);
    ctx.save(); // حفظ الحالة الحالية
    roundRect(ctx, 0, 0, 1000, 1200, 20);
    ctx.clip();
    ctx.drawImage(img, 0, 0, 1000, 1200);
    ctx.restore(); // استعادة الحالة السابقة (بما في ذلك الظلال)

    // رسم الشريط اللوني بارتفاع 300px، يتداخل 14px مع الصورة للأعلى
    ctx.fillStyle = color;
    ctx.fillRect(0, 1200 - 14, 1000, 300);

    // إضافة النصوص
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // العنوان الرئيسي بخط Playfair Display، حجم ~90px، uppercase
    ctx.font = 'bold 90px "Playfair Display", serif';
    ctx.fillText(title.toUpperCase(), 500, 1200 + 150 - 14);

    // النص الفرعي بخط Inter، حجم ~36px
    if (subtitle) {
      ctx.font = '36px "Inter", sans-serif';
      ctx.fillText(subtitle, 500, 1200 + 220 - 14);
    }

    // إرجاع الصورة بالتنسيق المطلوب
    const imageFormat = format.toLowerCase();
    const buffer = canvas.toBuffer(`image/${imageFormat}`);

    res.type(`image/${imageFormat}`);
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'حدث خطأ أثناء معالجة الصورة: ' + error.message });
  }
});

// دالة مساعدة لرسم المستطيلات ذات الزوايا المستديرة
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.save();
}

app.listen(PORT, () => {
  console.log(`Pinterest Pin Generator API يعمل على المنفذ ${PORT}`);
  console.log(`استخدم POST /render لإنشاء صور Pinterest Pin`);
});
