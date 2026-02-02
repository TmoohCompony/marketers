// متغيرات التطبيق
let marketers = JSON.parse(localStorage.getItem('leen_marketers')) || [];
let totalSalaries = 0;
let highestSalary = 0;

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تحديث الإحصائيات
    updateStatistics();
    
    // تفعيل الأكورديون
    initAccordion();
    
    // تفعيل النماذج
    initForms();
    
    // تفعيل الأزرار السريعة
    initQuickButtons();
    
    // تفعيل أزرار الإجراءات
    initActionButtons();
    
    // إضافة تأثيرات للأرقام
    initNumberAnimations();
});

// تفعيل الأكورديون
function initAccordion() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const accordion = this.parentElement;
            accordion.classList.toggle('active');
            
            // تحريك السهم
            const icon = this.querySelector('.fa-chevron-down');
            if (accordion.classList.contains('active')) {
                icon.style.transform = 'rotate(180deg)';
            } else {
                icon.style.transform = 'rotate(0deg)';
            }
        });
    });
}

// تفعيل النماذج
function initForms() {
    const salaryForm = document.getElementById('salary-form');
    
    if (salaryForm) {
        salaryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            calculateSalary();
        });
    }
    
    // تفعيل التحقق من المدخلات
    const inputs = document.querySelectorAll('input[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', validateInput);
        input.addEventListener('input', validateInput);
    });
}

// التحقق من المدخلات
function validateInput(e) {
    const input = e.target;
    const group = input.closest('.form-group');
    
    if (!group) return;
    
    const hint = group.querySelector('.form-hint');
    
    if (!input.checkValidity()) {
        group.classList.add('error');
        input.classList.add('shake');
        
        // إزالة تأثير الاهتزاز بعد الانتهاء
        setTimeout(() => {
            input.classList.remove('shake');
        }, 500);
        
        if (hint) {
            hint.style.color = 'var(--secondary-red)';
        }
    } else {
        group.classList.remove('error');
        if (hint) {
            hint.style.color = 'var(--gray-color)';
        }
    }
}

// تفعيل الأزرار السريعة
function initQuickButtons() {
    const quickButtons = document.querySelectorAll('.btn-quick');
    
    quickButtons.forEach(button => {
        button.addEventListener('click', function() {
            const salary = this.dataset.salary;
            const salaryInput = document.getElementById('salary');
            
            if (salaryInput) {
                salaryInput.value = salary;
                salaryInput.dispatchEvent(new Event('input'));
                
                // تأثير تأكيد
                this.style.background = 'var(--primary-pink)';
                this.style.color = 'white';
                
                setTimeout(() => {
                    this.style.background = '';
                    this.style.color = '';
                }, 500);
            }
        });
    });
}

// حساب المرتب
function calculateSalary() {
    // جمع البيانات من النموذج
    const name = document.getElementById('marketer-name').value.trim();
    const basicSalary = parseFloat(document.getElementById('salary').value) || 0;
    const commissionRate = parseFloat(document.getElementById('commission').value) || 0;
    const bonus = parseFloat(document.getElementById('bonus').value) || 0;
    const deductions = parseFloat(document.getElementById('deductions').value) || 0;
    
    // التحقق من البيانات
    if (!name || name.length < 2) {
        showError('يرجى إدخال اسم مسوق صحيح (حرفين على الأقل)');
        return;
    }
    
    if (basicSalary <= 0) {
        showError('يرجى إدخال مرتب أساسي صحيح');
        return;
    }
    
    // حساب المرتب النهائي
    const commissionAmount = basicSalary * (commissionRate / 100);
    const totalSalary = basicSalary + commissionAmount + bonus - deductions;
    
    // حفظ المسوق في القائمة
    const marketer = {
        id: Date.now(),
        name: name,
        basicSalary: basicSalary,
        commissionRate: commissionRate,
        commissionAmount: commissionAmount,
        bonus: bonus,
        deductions: deductions,
        totalSalary: totalSalary,
        date: new Date().toLocaleDateString('ar-SA'),
        registerNumber: 'LEEN-' + Math.random().toString(36).substr(2, 9).toUpperCase()
    };
    
    // إضافة المسوق إلى القائمة
    marketers.push(marketer);
    localStorage.setItem('leen_marketers', JSON.stringify(marketers));
    
    // تحديث الإحصائيات
    updateStatistics();
    
    // عرض المحفظة
    showWallet(marketer);
}

// عرض المحفظة
function showWallet(marketer) {
    // تحديث البيانات في واجهة المحفظة
    document.getElementById('wallet-name').textContent = marketer.name;
    document.getElementById('wallet-id').textContent = '#' + marketer.id;
    document.getElementById('wallet-date').textContent = marketer.date;
    document.getElementById('wallet-register').textContent = marketer.registerNumber;
    
    // تحديث تفاصيل المرتب
    document.getElementById('basic-salary').textContent = formatCurrency(marketer.basicSalary);
    document.getElementById('commission-amount').textContent = '+' + formatCurrency(marketer.commissionAmount);
    document.getElementById('commission-percent').textContent = marketer.commissionRate + '%';
    document.getElementById('bonus-amount').textContent = '+' + formatCurrency(marketer.bonus);
    document.getElementById('deduction-amount').textContent = '-' + formatCurrency(marketer.deductions);
    document.getElementById('total-amount').textContent = formatCurrency(marketer.totalSalary);
    
    // حساب وتحديث شريط الأداء
    updatePerformanceBar(marketer);
    
    // تبديل البطاقات
    document.getElementById('calculator-card').style.display = 'none';
    document.getElementById('wallet-card').style.display = 'block';
    
    // تأثير الانتقال
    document.getElementById('wallet-card').style.animation = 'cardAppear 0.6s ease-out';
    
    // تمرير إلى الأعلى
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// تحديث شريط الأداء
function updatePerformanceBar(marketer) {
    const progressBar = document.getElementById('performance-bar').querySelector('.progress-fill');
    const performanceText = document.getElementById('performance-text');
    
    // حساب مستوى الأداء بناءً على المرتب
    let performance = 0;
    let text = '';
    
    if (marketer.totalSalary < 5000) {
        performance = 25;
        text = 'مستوى مبتدئ - تحتاج لتطوير المهارات';
    } else if (marketer.totalSalary < 10000) {
        performance = 50;
        text = 'مستوى متوسط - أداء جيد';
    } else if (marketer.totalSalary < 20000) {
        performance = 75;
        text = 'مستوى متقدم - أداء ممتاز';
    } else {
        performance = 100;
        text = 'مستوى متميز - أداء استثنائي';
    }
    
    // تحديث شريط التقدم
    progressBar.style.width = performance + '%';
    
    // تحديث النص
    performanceText.textContent = text;
    
    // تحديث لون النص حسب الأداء
    if (performance >= 75) {
        performanceText.style.color = 'var(--success-color)';
    } else if (performance >= 50) {
        performanceText.style.color = 'var(--warning-color)';
    } else {
        performanceText.style.color = 'var(--secondary-red)';
    }
}

// تحديث الإحصائيات
function updateStatistics() {
    totalSalaries = marketers.reduce((sum, marketer) => sum + marketer.totalSalary, 0);
    highestSalary = marketers.length > 0 ? Math.max(...marketers.map(m => m.totalSalary)) : 0;
    
    // تحديث واجهة المستخدم
    document.getElementById('total-marketers').textContent = marketers.length;
    document.getElementById('total-salaries').textContent = formatCurrency(totalSalaries);
    document.getElementById('highest-salary').textContent = formatCurrency(highestSalary);
    
    // تأثيرات العد
    animateCounters();
}

// تأثيرات العد
function animateCounters() {
    const counters = document.querySelectorAll('.stat-value');
    
    counters.forEach(counter => {
        const originalText = counter.textContent;
        counter.classList.add('animate-count');
        
        setTimeout(() => {
            counter.classList.remove('animate-count');
        }, 800);
    });
}

// تنسيق العملة
function formatCurrency(amount) {
    return new Intl.NumberFormat('ar-SA', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount) + ' ج.س';
}

// عرض رسالة خطأ
function showError(message) {
    // إنشاء عنصر رسالة الخطأ
    let errorDiv = document.querySelector('.error-message');
    
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--secondary-red);
            color: white;
            padding: 15px 30px;
            border-radius: var(--border-radius-sm);
            box-shadow: 0 10px 30px rgba(255, 59, 109, 0.3);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 600;
            animation: cardAppear 0.3s ease-out;
        `;
        
        const icon = document.createElement('i');
        icon.className = 'fas fa-exclamation-circle';
        errorDiv.appendChild(icon);
        
        const text = document.createElement('span');
        errorDiv.appendChild(text);
        
        document.body.appendChild(errorDiv);
    }
    
    errorDiv.querySelector('span').textContent = message;
    
    // إخفاء الرسالة بعد 3 ثوانٍ
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.style.animation = 'cardAppear 0.3s ease-out reverse';
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 300);
        }
    }, 3000);
}

// العودة إلى الحاسبة
function goBackToCalculator() {
    document.getElementById('wallet-card').style.display = 'none';
    document.getElementById('calculator-card').style.display = 'block';
    
    // تأثير الانتقال
    document.getElementById('calculator-card').style.animation = 'cardAppear 0.6s ease-out';
    
    // تمرير إلى الأعلى
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // إعادة تعيين النموذج
    document.getElementById('salary-form').reset();
}

// تفعيل أزرار الإجراءات
function initActionButtons() {
    window.printSalary = function() {
        // يمكن تطوير هذه الوظيفة لطباعة التقرير
        showError('سيتم تطوير وظيفة الطباعة قريباً');
    };
    
    window.saveSalary = function() {
        // يمكن تطوير هذه الوظيفة لحفظ التقرير
        showError('تم حفظ البيانات بنجاح في السجل المحلي');
    };
    
    window.shareSalary = function() {
        // يمكن تطوير هذه الوظيفة للمشاركة
        if (navigator.share) {
            navigator.share({
                title: 'مرتب المسوق - لين',
                text: 'تفاصيل مرتب المسوق من نظام لين',
                url: window.location.href
            });
        } else {
            showError('شارك الرابط مع زملائك');
        }
    };
    
    window.viewHistory = function() {
        if (marketers.length === 0) {
            showError('لا يوجد سجل للمسوقين بعد');
            return;
        }
        
        let historyMessage = 'سجل المسوقين:\n\n';
        marketers.forEach((marketer, index) => {
            historyMessage += `${index + 1}. ${marketer.name}: ${formatCurrency(marketer.totalSalary)}\n`;
        });
        
        alert(historyMessage);
    };
}

// تأثيرات للأرقام
function initNumberAnimations() {
    const observerOptions = {
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                if (element.classList.contains('stat-value')) {
                    element.classList.add('animate-count');
                }
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.stat-value').forEach(element => {
        observer.observe(element);
    });
}

// تحسين تجربة المستخدم للجوال
function initMobileOptimizations() {
    // منع التكبير على الأجهزة المحمولة عند التركيز على المدخلات
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            document.querySelector('meta[name=viewport]')
                .setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
        });
        
        input.addEventListener('blur', () => {
            document.querySelector('meta[name=viewport]')
                .setAttribute('content', 'width=device-width, initial-scale=1.0');
        });
    });
}

// تهيئة تحسينات الجوال
initMobileOptimizations();

// دالة مساعدة لتنسيق التاريخ
function formatDate(date) {
    return new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

// تأثيرات إضافية عند النقر على الأزرار
document.addEventListener('click', function(e) {
    if (e.target.matches('.btn-submit, .btn-quick, .action-btn')) {
        const button = e.target.closest('button');
        createRippleEffect(button, e);
    }
});

// تأثير التموجات
function createRippleEffect(button, event) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple 0.6s linear;
        width: ${size}px;
        height: ${size}px;
        top: ${y}px;
        right: ${x}px;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// إضافة أنيميشن الريبل إلى CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);