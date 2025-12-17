const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// إنشاء المجلدات إذا لم تكن موجودة
if (!fs.existsSync('public')) fs.mkdirSync('public');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// تكوين multer لرفع الملفات
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const upload = multer({ storage: storage });

// بيانات وهمية للتجربة
const users = [
    { id: 1, username: 'admin', password: 'admin123', name: 'مدير النظام', role: 'admin' },
    { id: 2, username: 'teacher', password: 'teacher123', name: 'مشرف المواد', role: 'teacher' },
    { id: 3, username: 'student', password: 'student123', name: 'طالب تجريبي', role: 'student' }
];

const files = [
    { id: 1, name: 'بنك أسئلة لفظي', category: 'verbal', size: '2.4MB', downloads: 150 },
    { id: 2, name: 'بنك أسئلة كمي', category: 'quantitative', size: '3.1MB', downloads: 120 },
    { id: 3, name: 'تمارين لفظية', category: 'verbal', size: '1.8MB', downloads: 90 }
];

const exams = [
    { id: 1, title: 'اختبار لفظي 1', category: 'verbal', questions: 20, duration: 30 },
    { id: 2, title: 'اختبار كمي 1', category: 'quantitative', questions: 25, duration: 40 }
];

// ========== Routes ==========

// الصفحة الرئيسية
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API تسجيل الدخول
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        res.json({ 
            success: true, 
            user: { 
                id: user.id, 
                username: user.username, 
                name: user.name, 
                role: user.role 
            } 
        });
    } else {
        res.status(401).json({ success: false, error: 'خطأ في اسم المستخدم أو كلمة المرور' });
    }
});

// API الملفات
app.get('/api/files', (req, res) => {
    res.json({ success: true, files });
});

// API الاختبارات
app.get('/api/exams', (req, res) => {
    res.json({ success: true, exams });
});

// API رفع ملف
app.post('/api/files/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'لم يتم رفع ملف' });
    }
    
    const newFile = {
        id: files.length + 1,
        name: req.body.name || req.file.originalname,
        category: req.body.category || 'general',
        size: (req.file.size / 1024 / 1024).toFixed(2) + 'MB',
        downloads: 0
    };
    
    files.push(newFile);
    res.json({ success: true, file: newFile });
});

// API تحميل ملف
app.get('/api/files/:id/download', (req, res) => {
    const file = files.find(f => f.id == req.params.id);
    if (file) {
        file.downloads++;
        res.json({ success: true, message: 'تم التحميل' });
    } else {
        res.status(404).json({ success: false, error: 'الملف غير موجود' });
    }
});

// API تسجيل نتيجة اختبار
app.post('/api/exams/submit', (req, res) => {
    const { examId, answers } = req.body;
    // محاكاة نتيجة الاختبار
    const score = Math.floor(Math.random() * 20) + 10; // نتيجة عشوائية
    const total = 20;
    
    res.json({ 
        success: true, 
        result: { 
            score, 
            total, 
            percentage: (score / total * 100).toFixed(1) 
        } 
    });
});

// خدمة الملفات المرفوعة
app.use('/uploads', express.static('uploads'));

// جميع الطلبات الأخرى تذهب إلى index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// بدء الخادم
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════╗
║     نظام مدارس جدارس الذكر النموذجية     ║
╚══════════════════════════════════════════╝
✅ الخادم يعمل على: http://localhost:${PORT}
📁 الملفات الثابتة: /public
💾 الملفات المرفوعة: /uploads

👤 حسابات الدخول:
   • مدير النظام: admin / admin123
   • مشرف المواد: teacher / teacher123
   • طالب: student / student123
    `);
});