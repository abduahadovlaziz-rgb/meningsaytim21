// ===== server.js =====
// npm install express node-fetch cors
// node server.js

const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// ===== CONFIG =====
const BOT_TOKEN = '8657749265:AAFheDpQT04tp2tT0LXatI4uCvYrsVNo-jU';
const CHAT_ID = '-1003666110665';

// ===== Markdown escape =====
function escMd(str) {
    if (!str) return '';
    return String(str).replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
}

// ===== Telegram ga yuborish =====
async function sendToTelegram(data) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('uz-UZ') + ' ' +
        now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

    const msg =
        '🌐 *Yangi Sayt Buyurtmasi!*\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '📌 *Tur:* ' + escMd(data.type) + '\n' +
        '📝 *Tavsif:* ' + escMd(data.description) + '\n' +
        '🎨 *Dizayn:* ' + escMd(data.designStyle) + '\n' +
        '⏱ *Muddat:* ' + escMd(data.deadline) + '\n' +
        '📞 *Telefon:* ' + escMd(data.phone) + '\n' +
        '📧 *Google:* ' + escMd(data.email) + '\n' +
        '💬 *Eslatma:* ' + escMd(data.notes || "Yo'q") + '\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '🕐 ' + dateStr;

    const res = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: msg,
                parse_mode: 'Markdown'
            })
        }
    );

    return res.json();
}

// ===== API endpoint =====
app.post('/api/order', async (req, res) => {
    const { type, description, designStyle, deadline, notes, phone, email } = req.body;

    // Validatsiya
    if (!type || !description || !phone) {
        return res.status(400).json({ ok: false, error: "Majburiy maydonlar to'ldirilmagan" });
    }

    try {
        const tgResult = await sendToTelegram({ type, description, designStyle, deadline, notes, phone, email });

        if (!tgResult.ok) {
            console.error('Telegram xato:', tgResult);
            return res.status(500).json({ ok: false, error: 'Telegram xato' });
        }

        res.json({ ok: true, message: 'Buyurtma muvaffaqiyatli yuborildi' });
    } catch (err) {
        console.error('Server xato:', err);
        res.status(500).json({ ok: false, error: 'Server xatosi' });
    }
});

// ===== Serverni ishga tushirish =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server ishga tushdi: http://localhost:${PORT}`);
});