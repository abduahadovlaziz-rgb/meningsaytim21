// ===== TELEGRAM BOT =====
// npm install node-telegram-bot-api
// node bot.js

const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = '8657749265:AAFheDpQT04tp2tT0LXatI4uCvYrsVNo-jU';
const GROUP_ID = '-1003666110665';

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Har bir foydalanuvchi holati
const users = {};

function getUser(chatId) {
    if (!users[chatId]) {
        users[chatId] = {
            step: null,
            name: '', phone: '', siteType: '',
            design: '', deadline: '', notes: ''
        };
    }
    return users[chatId];
}

// ===== /start =====
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    users[chatId] = { step: null, name: '', phone: '', siteType: '', design: '', deadline: '', notes: '' };

    bot.sendMessage(chatId,
        '👋 Assalomu alaykum!\n\n' +
        '🌐 *Sayt Xizmati Botiga* xush kelibsiz!\n\n' +
        'Professional sayt buyurtma berish uchun quyidagi tugmani bosing 👇',
        {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [[
                    { text: '🚀 Sayt Yaratish', callback_data: 'start_order' }
                ]]
            }
        }
    );
});

// ===== CALLBACK HANDLER =====
bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const msgId = query.message.message_id;
    const data = query.data;
    const user = getUser(chatId);

    bot.answerCallbackQuery(query.id);

    // --- Buyurtma boshlash ---
    if (data === 'start_order') {
        user.step = 'name';
        bot.editMessageText(
            '👤 *1-qadam: Ism va Familya*\n\nIsmingiz va familyangizni yozing:',
            { chat_id: chatId, message_id: msgId, parse_mode: 'Markdown' }
        );
        return;
    }

    // --- Sayt turi ---
    if (data.startsWith('type_')) {
        const types = {
            type_biznes: '🏢 Biznes Sayt',
            type_dokon: '🛒 Online Do\'kon',
            type_portfolio: '🎨 Portfolio',
            type_landing: '🚀 Landing Page'
        };
        user.siteType = types[data] || data;
        user.step = 'design';

        bot.editMessageText(
            '🎨 *3-qadam: Dizayn uslubi*\n\nQaysi dizayn uslubini xohlaysiz?',
            {
                chat_id: chatId, message_id: msgId, parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '✨ Zamonaviy (Modern)', callback_data: 'design_modern' }],
                        [{ text: '🤍 Minimal va toza', callback_data: 'design_minimal' }],
                        [{ text: '🌈 Rang-barang', callback_data: 'design_colorful' }],
                        [{ text: '🏛 Korporativ / Rasmiy', callback_data: 'design_corporate' }],
                        [{ text: '🎭 Ijodiy va noodatiy', callback_data: 'design_creative' }]
                    ]
                }
            }
        );
        return;
    }

    // --- Dizayn ---
    if (data.startsWith('design_')) {
        const designs = {
            design_modern: '✨ Zamonaviy (Modern)',
            design_minimal: '🤍 Minimal va toza',
            design_colorful: '🌈 Rang-barang',
            design_corporate: '🏛 Korporativ / Rasmiy',
            design_creative: '🎭 Ijodiy va noodatiy'
        };
        user.design = designs[data] || data;
        user.step = 'deadline';

        bot.editMessageText(
            '⏱ *4-qadam: Muddat*\n\nQancha vaqt ichida tayyor bo\'lishi kerak?',
            {
                chat_id: chatId, message_id: msgId, parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '⚡ 1-3 kun (shoshilinch)', callback_data: 'deadline_1' }],
                        [{ text: '📅 3-7 kun (standart)', callback_data: 'deadline_2' }],
                        [{ text: '🗓 7-14 kun', callback_data: 'deadline_3' }],
                        [{ text: '📆 14+ kun (murakkab loyiha)', callback_data: 'deadline_4' }]
                    ]
                }
            }
        );
        return;
    }

    // --- Muddat ---
    if (data.startsWith('deadline_')) {
        const deadlines = {
            deadline_1: '⚡ 1-3 kun (shoshilinch)',
            deadline_2: '📅 3-7 kun (standart)',
            deadline_3: '🗓 7-14 kun',
            deadline_4: '📆 14+ kun (murakkab loyiha)'
        };
        user.deadline = deadlines[data] || data;
        user.step = 'notes';

        bot.editMessageText(
            '💬 *5-qadam: Qo\'shimcha eslatmalar*\n\nMaxsus xohishlaringiz bo\'lsa yozing.\nYo\'q bo\'lsa — *yo\'q* deb yozing:',
            { chat_id: chatId, message_id: msgId, parse_mode: 'Markdown' }
        );
        return;
    }

    // --- Tasdiqlash ---
    if (data === 'confirm') {
        await sendToGroup(user);

        bot.editMessageText(
            '✅ *Buyurtma qabul qilindi!*\n\n' +
            'Rahmat! Tez orada siz bilan bog\'lanamiz 🙏\n\n' +
            '📱 Telegram: @Laziz\\_2015\\_67',
            { chat_id: chatId, message_id: msgId, parse_mode: 'Markdown' }
        );

        users[chatId] = null;
        return;
    }

    // --- Bekor qilish ---
    if (data === 'cancel') {
        users[chatId] = null;
        bot.editMessageText(
            '❌ Buyurtma bekor qilindi.\n\n/start — qayta boshlash',
            { chat_id: chatId, message_id: msgId }
        );
        return;
    }
});

// ===== MATN XABARLARI (qadam bo'yicha) =====
bot.on('message', (msg) => {
    if (msg.text && msg.text.startsWith('/')) return;

    const chatId = msg.chat.id;
    const text = msg.text ? msg.text.trim() : '';
    const user = getUser(chatId);

    if (!user.step) return;

    // 1: Ism
    if (user.step === 'name') {
        if (text.length < 3) {
            bot.sendMessage(chatId, '⚠️ Iltimos to\'liq ism familyangizni kiriting!');
            return;
        }
        user.name = text;
        user.step = 'phone';
        bot.sendMessage(chatId,
            '📞 *2-qadam: Telefon raqam*\n\nTelefon raqamingizni kiriting:\n_(+998 90 123 45 67 formatida)_',
            { parse_mode: 'Markdown' }
        );
        return;
    }

    // 2: Telefon
    if (user.step === 'phone') {
        if (text.length < 9) {
            bot.sendMessage(chatId, '⚠️ Iltimos to\'g\'ri telefon raqam kiriting!');
            return;
        }
        user.phone = text;
        user.step = 'siteType';

        bot.sendMessage(chatId,
            '🌐 *3-qadam: Sayt turi*\n\nQaysi turdagi sayt kerak?',
            {
                parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '🏢 Biznes Sayt', callback_data: 'type_biznes' }],
                        [{ text: '🛒 Online Do\'kon', callback_data: 'type_dokon' }],
                        [{ text: '🎨 Portfolio', callback_data: 'type_portfolio' }],
                        [{ text: '🚀 Landing Page', callback_data: 'type_landing' }]
                    ]
                }
            }
        );
        return;
    }

    // 5: Eslatmalar
    if (user.step === 'notes') {
        user.notes = text === 'yo\'q' || text === 'Yo\'q' || text === 'yoq' ? "Yo'q" : text;
        user.step = 'confirm';

        const summary =
            '📋 *Buyurtma tafsilotlari:*\n' +
            '━━━━━━━━━━━━━━━━\n' +
            '👤 *Ism:* ' + escMd(user.name) + '\n' +
            '📞 *Telefon:* ' + escMd(user.phone) + '\n' +
            '🌐 *Sayt turi:* ' + escMd(user.siteType) + '\n' +
            '🎨 *Dizayn:* ' + escMd(user.design) + '\n' +
            '⏱ *Muddat:* ' + escMd(user.deadline) + '\n' +
            '💬 *Eslatma:* ' + escMd(user.notes) + '\n' +
            '━━━━━━━━━━━━━━━━\n' +
            'Tasdiqlaysizmi?';

        bot.sendMessage(chatId, summary, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [[
                    { text: '✅ Tasdiqlash', callback_data: 'confirm' },
                    { text: '❌ Bekor qilish', callback_data: 'cancel' }
                ]]
            }
        });
        return;
    }
});

// ===== GURUHGA YUBORISH =====
async function sendToGroup(user) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('uz-UZ') + ' ' +
        now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

    const msg =
        '🌐 *Yangi Sayt Buyurtmasi!*\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '👤 *Ism Familya:* ' + escMd(user.name) + '\n' +
        '📞 *Telefon:* ' + escMd(user.phone) + '\n' +
        '🌐 *Sayt turi:* ' + escMd(user.siteType) + '\n' +
        '🎨 *Dizayn:* ' + escMd(user.design) + '\n' +
        '⏱ *Muddat:* ' + escMd(user.deadline) + '\n' +
        '💬 *Eslatma:* ' + escMd(user.notes) + '\n' +
        '━━━━━━━━━━━━━━━━\n' +
        '🕐 ' + dateStr;

    await bot.sendMessage(GROUP_ID, msg, { parse_mode: 'Markdown' });
}

function escMd(str) {
    if (!str) return '';
    return String(str).replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
}

console.log('🤖 Bot ishga tushdi...');