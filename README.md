# 🌿 إليان سكين كير | Elyan Skincare

## موقع شركة إليان للعناية بالبشرة - Egyptian Natural Skincare Brand

### 📋 وصف المشروع
موقع إلكتروني متكامل لشركة إليان سكين كير، شركة مصرية متخصصة في تصنيع منتجات طبيعية للعناية بالبشرة. يدعم الموقع عرض المنتجات، نظام سلة تسوق كامل، ونظام طلبات متكامل مع توصيل لجميع محافظات مصر.

---

### ✅ الميزات المكتملة

#### 🏠 الصفحة الرئيسية (`index.html`)
- أنيميشن لودر (Loader) أنيق مع شريط تقدم
- Hero Section مع تأثيرات عائمة وإحصائيات متحركة
- شريط مكونات متحرك (Marquee)
- عرض المنتجات المميزة من قاعدة البيانات
- أقسام: لماذا إليان، الفئات، روتين العناية، آراء البلوجرز
- Swiper/Slider للتقييمات مع تحكم لمسي
- قسم CTA (Call to Action) مع عرض خصم
- فوتر شامل مع نشرة بريدية

#### 🛍️ صفحة المنتجات (`products.html`)
- عرض جميع المنتجات من API
- فلترة حسب نوع البشرة (دهنية، مختلطة، جافة، حساسة، الكل)
- بحث حي عن المنتجات
- تصفية عبر URL parameters

#### 📦 صفحة تفاصيل المنتج (`product-detail.html`)
- عرض كامل للمنتج (صورة، وصف، سعر، تقييم)
- معلومات المكونات ونوع البشرة المناسب
- اختيار الكمية
- زر إضافة للسلة + استفسار واتساب

#### 🛒 صفحة السلة والطلب (`order.html`)
- سلة تسوق كاملة مع localStorage
- تعديل الكمية / حذف المنتجات
- ملخص الطلب مع حساب الشحن
- شحن مجاني للطلبات فوق 500 ج.م
- نموذج بيانات التوصيل (جميع محافظات مصر)
- تأكيد الطلب وحفظه في قاعدة البيانات
- نافذة نجاح الطلب (Modal)

#### 📖 صفحة قصتنا (`about.html`)
- قصة العلامة التجارية
- قيم ورؤية الشركة
- عملية التصنيع (4 خطوات)
- إحصائيات متحركة

#### ✍️ صفحة المدونة (`blog.html`)
- مقالات عناية بالبشرة
- مراجعات البلوجرز
- نصائح ومقالات تعليمية
- قسم تعاون البلوجرز

#### 📞 صفحة تواصل معنا (`contact.html`)
- معلومات التواصل الكاملة
- نموذج إرسال رسالة
- روابط واتساب وانستغرام

#### 🌙 الميزات العامة
- **Dark Mode** كامل مع حفظ التفضيل في localStorage
- **Scroll Reveal Animations** - تأثيرات ظهور عند التمرير
- **Responsive Design** - متوافق مع جميع الشاشات
- **Mobile Navigation** - قائمة جانبية للموبايل
- **Toast Notifications** - إشعارات أنيقة
- **Back to Top** - زر العودة للأعلى
- **WhatsApp Float** - زر واتساب عائم
- **SVG Icons** - أيقونات SVG بدون مكتبات خارجية
- **Arabic Professional Fonts** - خط Tajawal + Playfair Display
- **Cart Badge** - عداد السلة في الهيدر

---

### 📁 هيكل الملفات
```
/
├── index.html              # الصفحة الرئيسية
├── products.html           # صفحة المنتجات
├── product-detail.html     # تفاصيل المنتج
├── order.html              # سلة التسوق والطلب
├── about.html              # قصتنا
├── blog.html               # المدونة
├── contact.html            # تواصل معنا
├── css/
│   └── style.css           # الستايلات الرئيسية (62KB+)
├── js/
│   └── app.js              # JavaScript الرئيسي (39KB+)
└── README.md               # ملف التوثيق
```

---

### 🔗 روابط الصفحات وال Parameters

| الصفحة | المسار | Parameters |
|--------|--------|------------|
| الرئيسية | `index.html` | — |
| المنتجات | `products.html` | `?category=oily\|combination\|dry\|sensitive\|all` |
| تفاصيل المنتج | `product-detail.html` | `?id={product_id}` |
| السلة | `order.html` | — |
| قصتنا | `about.html` | — |
| المدونة | `blog.html` | — |
| تواصل معنا | `contact.html` | — |

---

### 💾 نماذج البيانات

#### Products Table
| الحقل | النوع | الوصف |
|-------|-------|-------|
| id | text | معرف المنتج |
| name_ar | text | اسم المنتج بالعربي |
| name_en | text | اسم المنتج بالإنجليزي |
| description_ar | rich_text | وصف المنتج بالعربي |
| price | number | السعر بالجنيه المصري |
| old_price | number | السعر القديم (للعروض) |
| category | text | الفئة (oily, combination, dry, sensitive, all) |
| image_url | text | رابط صورة المنتج |
| ingredients | text | المكونات الرئيسية |
| rating | number | التقييم من 5 |
| badge | text | شارة (bestseller, new, sale) |
| size | text | حجم المنتج |

#### Orders Table
| الحقل | النوع | الوصف |
|-------|-------|-------|
| id | text | معرف الطلب |
| customer_name | text | اسم العميل |
| customer_phone | text | رقم الهاتف |
| address | text | العنوان |
| governorate | text | المحافظة |
| items | text | JSON للمنتجات |
| total_amount | number | إجمالي الطلب |
| status | text | حالة الطلب |

---

### 🛠️ التقنيات المستخدمة
- **HTML5** - Semantic HTML
- **CSS3** - Custom Properties, Grid, Flexbox, Animations, Transitions
- **Vanilla JavaScript** - ES6+, Fetch API, Intersection Observer, localStorage
- **Google Fonts** - Tajawal (Arabic), Playfair Display (English), Cormorant Garamond
- **RESTful API** - Table API for products and orders

---

### 🚀 خطوات التطوير المستقبلية
1. إضافة نظام تتبع الطلبات
2. لوحة تحكم إدارية (Admin Dashboard)
3. نظام مراجعات العملاء
4. برنامج نقاط الولاء
5. تكامل مع بوابات الدفع الإلكتروني
6. إشعارات SMS للطلبات
7. مزامنة المخزون
8. نظام كوبونات الخصم
9. صفحة تتبع الشحن
10. تطبيق موبايل
