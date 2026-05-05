// ===== CONFIG =====
var BOT_TOKEN = '8657749265:AAFheDpQT04tp2tT0LXatI4uCvYrsVNo-jU';
var CHAT_ID = '-1003666110665';

var formData = {
    name: '', type: '', description: '', designStyle: '',
    deadline: '', notes: '', phone: '', email: ''
};

// ===== NAVIGATSIYA =====
function showScreen(name) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    document.getElementById('screen-' + name).classList.add('active');
    window.scrollTo(0, 0);
}
function setActive(id) {
    document.querySelectorAll('.nav-item').forEach(function (n) { n.classList.remove('active'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
}
function goToOrder() { showScreen('order'); }

function selectService(type) {
    formData.type = type;
    showScreen('order');
    document.querySelectorAll('.type-option').forEach(function (o) {
        var n = o.querySelector('.type-name').textContent;
        if (type.toLowerCase().indexOf(n.toLowerCase()) !== -1 ||
            n.toLowerCase().indexOf(type.split(' ')[0].toLowerCase()) !== -1) {
            o.classList.add('selected');
        }
    });
}
function selectType(el, type) {
    document.querySelectorAll('.type-option').forEach(function (o) { o.classList.remove('selected'); });
    el.classList.add('selected');
    formData.type = type;
}
function goToAuth() {
    var desc = document.getElementById('description').value.trim();
    if (!formData.type) { alert('Iltimos sayt turini tanlang!'); return; }
    if (!desc) { alert("Iltimos sayt haqida ma'lumot yozing!"); return; }
    formData.description = desc;
    formData.designStyle = document.getElementById('designStyle').value || 'Tanlanmagan';
    formData.deadline = document.getElementById('deadline').value || 'Tanlanmagan';
    formData.notes = document.getElementById('notes').value;
    showScreen('auth');
}
function simulateGoogleAuth() {
    var email = 'foydalanuvchi@gmail.com';
    formData.email = email;
    document.getElementById('googleEmail').textContent = email;
    showScreen('phone');
}

// ===== BUYURTMA YUBORISH =====
async function submitOrder() {
    var fullName = document.getElementById('fullName').value.trim();
    var phone = document.getElementById('phoneNum').value.trim();

    if (!fullName) { alert("Iltimos ism familyangizni kiriting!"); return; }
    if (!phone || phone.length < 9) { alert("Iltimos to'g'ri telefon raqam kiriting!"); return; }

    formData.name = fullName;
    formData.phone = phone;

    var btn = document.getElementById('submitBtn');
    btn.disabled = true;
    document.getElementById('loadingOverlay').classList.add('show');

    await sendToTelegram();

    document.getElementById('loadingOverlay').classList.remove('show');
    btn.disabled = false;

    document.getElementById('sum-name').textContent = formData.name;
    document.getElementById('sum-type').textContent = formData.type;
    document.getElementById('sum-design').textContent = formData.designStyle;
    document.getElementById('sum-deadline').textContent = formData.deadline;
    document.getElementById('sum-phone').textContent = formData.phone;
    document.getElementById('sum-email').textContent = formData.email;
    showScreen('success');
}

// ===== TELEGRAM =====
async function sendToTelegram() {
    var now = new Date();
    var dateStr = now.toLocaleDateString('uz-UZ') + ' ' +
        now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

    var msg =
        '🌐 *Yangi Sayt Buyurtmasi!*\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '👤 *Ism Familya:* ' + escMd(formData.name) + '\n' +
        '📞 *Telefon:* ' + escMd(formData.phone) + '\n' +
        '📌 *Sayt turi:* ' + escMd(formData.type) + '\n' +
        '📝 *Tavsif:* ' + escMd(formData.description) + '\n' +
        '🎨 *Dizayn:* ' + escMd(formData.designStyle) + '\n' +
        '⏱ *Muddat:* ' + escMd(formData.deadline) + '\n' +
        '💬 *Eslatma:* ' + escMd(formData.notes || "Yo'q") + '\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '🕐 ' + dateStr;

    try {
        var res = await fetch(
            'https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: CHAT_ID, text: msg, parse_mode: 'Markdown' })
            }
        );
        var json = await res.json();
        if (!json.ok) console.error('TG xato:', json);
    } catch (e) {
        console.error('Xato:', e);
    }
}

function escMd(str) {
    if (!str) return '';
    return String(str).replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
}

// ===== RESET =====
function resetForm() {
    formData = { name: '', type: '', description: '', designStyle: '', deadline: '', notes: '', phone: '', email: '' };
    document.getElementById('fullName').value = '';
    document.getElementById('description').value = '';
    document.getElementById('designStyle').value = '';
    document.getElementById('deadline').value = '';
    document.getElementById('notes').value = '';
    document.getElementById('phoneNum').value = '';
    document.querySelectorAll('.type-option').forEach(function (o) { o.classList.remove('selected'); });
}