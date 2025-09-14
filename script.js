// 🚀 مذكرتي اليومية - JavaScript

// الحصول على العناصر من HTML
const journalText = document.getElementById('journalText');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const entriesList = document.getElementById('entriesList');
const currentDate = document.getElementById('currentDate');
const searchInput = document.getElementById('searchInput');
const exportBtn = document.getElementById('exportBtn');

// متغير لحفظ جميع المذكرات (للبحث السريع)
let allEntries = [];

// عرض التاريخ الحالي
function showCurrentDate() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    currentDate.textContent = now.toLocaleDateString('ar-SA', options);
}

// حفظ المذكرة
function saveEntry() {
    const text = journalText.value.trim();
    
    // التحقق من وجود نص
    if (text === '') {
        alert('⚠️ من فضلك اكتب شيئاً قبل الحفظ!');
        return;
    }
    
    // إنشاء كائن المذكرة
    const entry = {
        id: Date.now(), // معرف فريد
        date: new Date().toISOString(),
        content: text
    };
    
    // الحصول على المذكرات المحفوظة
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // إضافة المذكرة الجديدة في المقدمة
    entries.unshift(entry);
    
    // حفظ في المتصفح
    localStorage.setItem('journalEntries', JSON.stringify(entries));
    
    // تحديث المتغير المحلي
    allEntries = entries;
    
    // مسح النص وإعادة عرض المذكرات
    journalText.value = '';
    displayEntries();
    
    // رسالة نجاح
    showMessage('✅ تم حفظ مذكرتك بنجاح!', 'success');
}

// مسح النص
function clearText() {
    if (journalText.value.trim() !== '') {
        if (confirm('🤔 هل أنت متأكد من مسح النص؟')) {
            journalText.value = '';
            journalText.focus();
        }
    }
}

// عرض المذكرات المحفوظة
function displayEntries() {
    // تحديث البيانات من التخزين
    allEntries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // الحصول على نص البحث
    const searchTerm = searchInput ? searchInput.value.trim() : '';
    
    if (allEntries.length === 0) {
        entriesList.innerHTML = `
            <div class="empty-message">
                📝 لا توجد مذكرات محفوظة بعد.<br>
                ابدأ بكتابة أول مذكرة لك!
            </div>
        `;
        return;
    }
    
    // تصفية المذكرات حسب البحث
    const filteredEntries = searchTerm 
        ? allEntries.filter(entry => 
            entry.content.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : allEntries;
    
    // عرض إحصائيات
    const statsHtml = `
        <div class="stats">
            📊 إجمالي المذكرات: ${allEntries.length} | 
            🔍 المعروضة: ${filteredEntries.length} |
            📝 إجمالي الكلمات: ${getTotalWords(allEntries)}
        </div>
    `;
    
    if (filteredEntries.length === 0 && searchTerm) {
        entriesList.innerHTML = statsHtml + `
            <div class="empty-message">
                🔍 لا توجد نتائج للبحث: "${searchTerm}"<br>
                جرب كلمات أخرى أو امسح البحث
            </div>
        `;
        return;
    }
    
    entriesList.innerHTML = statsHtml + filteredEntries.map(entry => `
        <div class="entry-item">
            <div class="entry-date">
                📅 ${formatDate(entry.date)}
            </div>
            <div class="entry-content">${highlightSearchTerm(entry.content, searchTerm)}</div>
            <div class="word-count">📝 ${countWords(entry.content)} كلمة</div>
            <button class="delete-btn" onclick="deleteEntry(${entry.id})">
                🗑️ حذف
            </button>
        </div>
    `).join('');
}

// البحث في المذكرات
function searchEntries() {
    displayEntries();
}

// تمييز النص المطابق للبحث
function highlightSearchTerm(text, searchTerm) {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark style="background-color: #ffff00; color: #000; padding: 1px 3px; border-radius: 3px;">$1</mark>');
}

// حساب عدد الكلمات
function countWords(text) {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

// حساب إجمالي الكلمات
function getTotalWords(entries) {
    return entries.reduce((total, entry) => total + countWords(entry.content), 0);
}

// تصدير المذكرات
function exportEntries() {
    const entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    if (entries.length === 0) {
        alert('📭 لا توجد مذكرات للتصدير!');
        return;
    }
    
    // تحويل المذكرات لنص
    let exportText = '📝 مذكراتي اليومية\n';
    exportText += '=' .repeat(50) + '\n\n';
    
    entries.forEach((entry, index) => {
        exportText += `المذكرة رقم ${index + 1}\n`;
        exportText += `التاريخ: ${formatDate(entry.date)}\n`;
        exportText += `المحتوى:\n${entry.content}\n`;
        exportText += '-'.repeat(30) + '\n\n';
    });
    
    exportText += `\nإجمالي المذكرات: ${entries.length}\n`;
    exportText += `إجمالي الكلمات: ${getTotalWords(entries)}\n`;
    exportText += `تم التصدير في: ${new Date().toLocaleDateString('ar-SA')}\n`;
    
    // إنشاء ملف للتحميل
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `مذكراتي_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showMessage('📤 تم تصدير مذكراتك بنجاح!', 'success');
}

// تنسيق التاريخ
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('ar-SA', options);
}

// حذف مذكرة
function deleteEntry(id) {
    if (confirm('🗑️ هل أنت متأكد من حذف هذه المذكرة؟')) {
        let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
        entries = entries.filter(entry => entry.id !== id);
        localStorage.setItem('journalEntries', JSON.stringify(entries));
        allEntries = entries;
        displayEntries();
        showMessage('🗑️ تم حذف المذكرة', 'info');
    }
}

// عرض رسائل النظام
function showMessage(message, type = 'info') {
    // إنشاء عنصر الرسالة
    const messageDiv = document.createElement('div');
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        z-index: 1000;
        font-weight: 500;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(messageDiv);
    
    // تحريك الرسالة للداخل
    setTimeout(() => {
        messageDiv.style.transform = 'translateX(0)';
    }, 100);
    
    // إخفاء الرسالة بعد 3 ثوان
    setTimeout(() => {
        messageDiv.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(messageDiv)) {
                document.body.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// تشغيل الوظائف عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 تم تحميل التطبيق بنجاح');
    
    // التحقق من وجود العناصر
    if (!searchInput) {
        console.error('❌ لم يتم العثور على صندوق البحث');
        return;
    }
    
    if (!exportBtn) {
        console.error('❌ لم يتم العثور على زر التصدير');
        return;
    }
    
    // إضافة مستمعي الأحداث
    saveBtn.addEventListener('click', saveEntry);
    clearBtn.addEventListener('click', clearText);
    exportBtn.addEventListener('click', exportEntries);
    
    // البحث الفوري
    searchInput.addEventListener('input', function() {
        console.log('🔍 البحث عن:', searchInput.value);
        searchEntries();
    });
    
    // مسح البحث بالـ Escape
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            searchInput.value = '';
            displayEntries();
        }
    });
    
    // حفظ بمفتاح Ctrl+S
    journalText.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveEntry();
        }
    });
    
    // تحديث العرض
    showCurrentDate();
    displayEntries();
    journalText.focus(); // وضع المؤشر في منطقة النص
    
    console.log('✅ جميع الوظائف جاهزة');
});

// تحديث التاريخ كل دقيقة
setInterval(showCurrentDate, 60000);