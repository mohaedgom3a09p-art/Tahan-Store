const BOT_TOKEN = "8812418657:AAGUcaCZT3pVeoC3mQUaGlgZcPo35Oyhyh8";
const TG_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

const DEFAULT_CONFIG = {
  adminId: null,
  pin: "1234",
  name: "Hassan El-Tahan",
  avatar: "me.jpeg",
  isOnline: true,
  usdRate: 50.0,
  ticker: {
    enabled: false,
    text: "أهلاً بكم في متجر Tahan Store - شحن فوري ومضمون 100% 🔥"
  },
  contest: {
    enabled: false,
    title: "مسابقة المتجر الأسبوعية 🎁",
    desc: "اشحن بأكثر من 200 جنيه وادخل السحب على 325 شدة مجاناً!"
  },
  wheel: {
    enabled: false,
    cooldownHours: 24,
    prizes: [
      { label: "خصم 5%", chance: 25 },
      { label: "حظ أوفر", chance: 40 },
      { label: "خصم 10%", chance: 15 },
      { label: "10 شدات هدية", chance: 5 },
      { label: "شحن مجاني", chance: 10 },
      { label: "جائزة كبرى", chance: 5 }
    ]
  },
  games: {
    pubg: [
      { type: 'header', title: 'أسعار PUBG ID', title_en: 'PUBG Mobile ID Prices' },
      { id: 'p_35', name: '35 شدة', name_en: '35 UC', egp: 35 },
      { id: 'p_60', name: '60 شدة', name_en: '60 UC', egp: 60 },
      { id: 'p_325', name: '325 شدة', name_en: '325 UC', egp: 250 },
      { id: 'p_385', name: '385 شدة', name_en: '385 UC', egp: 310 },
      { id: 'p_660', name: '660 شدة', name_en: '660 UC', egp: 490 },
      { id: 'p_720', name: '720 شدة', name_en: '720 UC', egp: 540 },
      { id: 'p_1800', name: '1800 شدة', name_en: '1800 UC', egp: 1200 },
      { id: 'p_3850', name: '3850 شدة', name_en: '3850 UC', egp: 2400 },
      { id: 'p_8100', name: '8100 شدة', name_en: '8100 UC', egp: 4500 },
      { id: 'p_16200', name: '16200 شدة', name_en: '16200 UC', egp: 9000 }
    ],
    freefire: [
      { type: 'header', title: 'أسعار شحن Free Fire بالأيدي (ID)', title_en: 'Free Fire ID Top-up' },
      { id: 'ff_110', name: '110 جوهرة', name_en: '110 Diamonds', egp: 60 },
      { id: 'ff_231', name: '231 جوهرة', name_en: '231 Diamonds', egp: 120 },
      { id: 'ff_341', name: '341 جوهرة', name_en: '341 Diamonds', egp: 165 },
      { id: 'ff_462', name: '462 جوهرة', name_en: '462 Diamonds', egp: 220 },
      { id: 'ff_583', name: '583 جوهرة', name_en: '583 Diamonds', egp: 275 },
      { id: 'ff_1045', name: '1045 جوهرة', name_en: '1045 Diamonds', egp: 470 }
    ],
    tiktok: [
      { type: 'header', title: 'أسعار عملات TikTok', title_en: 'TikTok Coins Rates' },
      { id: 'tt_70', name: '70 عملة', name_en: '70 Coins', egp: 60 },
      { id: 'tt_200', name: '200 عملة', name_en: '200 Coins', egp: 140 },
      { id: 'tt_350', name: '350 عملة', name_en: '350 Coins', egp: 230 },
      { id: 'tt_500', name: '500 عملة', name_en: '500 Coins', egp: 300 },
      { id: 'tt_1000', name: '1000 عملة', name_en: '1000 Coins', egp: 580 }
    ],
    efootball: [
      { type: 'header', title: 'أسعار كوينز eFootball', title_en: 'eFootball Coins Rates' },
      { id: 'ef_130', name: '130 كوين', name_en: '130 Coins', egp: 70 },
      { id: 'ef_300', name: '300 كوين', name_en: '300 Coins', egp: 150 },
      { id: 'ef_550', name: '550 كوين', name_en: '550 Coins', egp: 250 },
      { id: 'ef_1040', name: '1040 كوين', name_en: '1040 Coins', egp: 450 }
    ],
    roblox: [
      { type: 'header', title: 'أسعار روبوكس Roblox', title_en: 'Roblox Robux Rates' },
      { id: 'rb_80', name: '80 روبوكس', name_en: '80 Robux', egp: 60 },
      { id: 'rb_160', name: '160 روبوكس', name_en: '160 Robux', egp: 120 },
      { id: 'rb_400', name: '400 روبوكس', name_en: '400 Robux', egp: 240 },
      { id: 'rb_800', name: '800 روبوكس', name_en: '800 Robux', egp: 480 }
    ]
  }
};

async function getConfig(env) {
  let raw = await env.STORE_KV.get("site_config");
  if (!raw) {
    await env.STORE_KV.put("site_config", JSON.stringify(DEFAULT_CONFIG));
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }
  return JSON.parse(raw);
}

async function saveConfig(env, cfg) {
  await env.STORE_KV.put("site_config", JSON.stringify(cfg));
}

async function sendTg(method, payload) {
  return fetch(`${TG_API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

function mainAdminKeyboard(cfg) {
  return {
    inline_keyboard: [
      [
        { text: cfg.isOnline ? "🟢 الحالة: أونلاين" : "🔴 الحالة: أوفلاين", callback_data: "toggle_online" },
        { text: `💵 الدولار: ${cfg.usdRate} ج`, callback_data: "ask_usd" }
      ],
      [
        { text: "✏️ الاسم", callback_data: "ask_name" },
        { text: "🖼️ الصورة", callback_data: "ask_avatar" },
        { text: "🔐 الباسورد", callback_data: "ask_pin" }
      ],
      [
        { text: cfg.ticker.enabled ? "📢 الشريط المتحرك: مفعل" : "🔇 الشريط المتحرك: متوقف", callback_data: "menu_ticker" }
      ],
      [
        { text: cfg.wheel.enabled ? "🎡 عجلة الحظ: مفعلة" : "🎡 عجلة الحظ: متوقفة", callback_data: "menu_wheel" },
        { text: cfg.contest.enabled ? "🏆 المسابقة: مفعلة" : "🏆 المسابقة: متوقفة", callback_data: "menu_contest" }
      ],
      [
        { text: "🎮 تعديل / إضافة أسعار الألعاب", callback_data: "menu_games" }
      ]
    ]
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. تفعيل الويب هوك تلقائياً عند زيارة /api/setup
    if (url.pathname === "/api/setup") {
      const webhookUrl = `${url.origin}/api/webhook`;
      const res = await sendTg("setWebhook", { url: webhookUrl });
      const data = await res.json();
      return new Response(JSON.stringify({ webhookUrl, telegramResponse: data }, null, 2), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // 2. جلب بيانات الموقع (يستدعيه الموقع عند الفتح)
    if (url.pathname === "/api/config") {
      const cfg = await getConfig(env);
      const publicCfg = { ...cfg };
      delete publicCfg.adminId;
      delete publicCfg.pin;
      return new Response(JSON.stringify(publicCfg), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // 3. استقبال رسائل وأوامر بوت التليجرام
    if (url.pathname === "/api/webhook" && request.method === "POST") {
      const update = await request.json();
      const cfg = await getConfig(env);

      // التعامل مع ضغطات الأزرار (Callback Query)
      if (update.callback_query) {
        const cb = update.callback_query;
        const chatId = cb.message.chat.id;
        const msgId = cb.message.message_id;
        const data = cb.data;

        if (String(chatId) !== String(cfg.adminId)) {
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "غير مصرح لك" });
          return new Response("OK");
        }

        if (data === "back_main") {
          await env.STORE_KV.delete(`state_${chatId}`);
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: "⚙️ **لوحة تحكم متجر Tahan Store**\nاختر ما تريد تعديله في الموقع مباشرة:",
            parse_mode: "Markdown",
            reply_markup: mainAdminKeyboard(cfg)
          });
        } else if (data === "toggle_online") {
          cfg.isOnline = !cfg.isOnline;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", {
            chat_id: chatId,
            message_id: msgId,
            reply_markup: mainAdminKeyboard(cfg)
          });
        } else if (data === "ask_usd") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_usd");
          await sendTg("sendMessage", { chat_id: chatId, text: `💵 سعر الدولار الحالي: **${cfg.usdRate}**\nأرسل السعر الجديد الآن (مثال: 51.5):`, parse_mode: "Markdown" });
        } else if (data === "ask_name") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_name");
          await sendTg("sendMessage", { chat_id: chatId, text: `✏️ الاسم الحالي: **${cfg.name}**\nأرسل الاسم الجديد:` , parse_mode: "Markdown" });
        } else if (data === "ask_pin") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_pin");
          await sendTg("sendMessage", { chat_id: chatId, text: `🔐 أرسل رمز الحماية (PIN) الجديد المكون من أرقام:` });
        } else if (data === "ask_avatar") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_avatar");
          await sendTg("sendMessage", { chat_id: chatId, text: `🖼️ أرسل الصورة الجديدة الآن (أو رابط صورة مباشر):` });
        } else if (data === "menu_ticker") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `📢 **إعدادات الشريط الإخباري المتحرك**\nالحالة: ${cfg.ticker.enabled ? "مفعل ✅" : "متوقف ❌"}\nالنص الحالي:\n_${cfg.ticker.text}_`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.ticker.enabled ? "🔴 إيقاف الشريط" : "🟢 تشغيل الشريط", callback_data: "toggle_ticker" }],
                [{ text: "✏️ تعديل نص الشريط", callback_data: "ask_ticker_text" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "toggle_ticker") {
          cfg.ticker.enabled = !cfg.ticker.enabled;
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم تحديث حالة الشريط!" });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `📢 **إعدادات الشريط الإخباري المتحرك**\nالحالة: ${cfg.ticker.enabled ? "مفعل ✅" : "متوقف ❌"}\nالنص الحالي:\n_${cfg.ticker.text}_`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.ticker.enabled ? "🔴 إيقاف الشريط" : "🟢 تشغيل الشريط", callback_data: "toggle_ticker" }],
                [{ text: "✏️ تعديل نص الشريط", callback_data: "ask_ticker_text" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "ask_ticker_text") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_ticker_text");
          await sendTg("sendMessage", { chat_id: chatId, text: "📢 أرسل النص الجديد للشريط المتحرك:" });
        } else if (data === "menu_wheel") {
          const prizesList = cfg.wheel.prizes.map((p, i) => `${i + 1}. ${p.label} (${p.chance}%)`).join("\n");
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `🎡 **إعدادات عجلة الحظ**\nالحالة: ${cfg.wheel.enabled ? "مفعلة ✅" : "متوقفة ❌"}\n\n**الجوائز الحالية:**\n${prizesList}`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.wheel.enabled ? "🔴 إيقاف العجلة" : "🟢 تشغيل العجلة", callback_data: "toggle_wheel" }],
                [{ text: "🎁 تعديل الجوائز والنسب", callback_data: "ask_wheel_prizes" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "toggle_wheel") {
          cfg.wheel.enabled = !cfg.wheel.enabled;
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم تحديث عجلة الحظ!" });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `🎡 **إعدادات عجلة الحظ**\nالحالة: ${cfg.wheel.enabled ? "مفعلة ✅" : "متوقفة ❌"}`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.wheel.enabled ? "🔴 إيقاف العجلة" : "🟢 تشغيل العجلة", callback_data: "toggle_wheel" }],
                [{ text: "🎁 تعديل الجوائز والنسب", callback_data: "ask_wheel_prizes" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "ask_wheel_prizes") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_wheel_prizes");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: "🎁 أرسل الجوائز بالصيغة التالية (كل جائزة في سطر: الاسم - النسبة):\nمثال:\nخصم 5% - 30\nحظ أوفر - 50\n10 شدات مجاناً - 20"
          });
        } else if (data === "menu_contest") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `🏆 **إعدادات المسابقة**\nالحالة: ${cfg.contest.enabled ? "مفعلة ✅" : "متوقفة ❌"}\nالعنوان: ${cfg.contest.title}\nالتفاصيل: ${cfg.contest.desc}`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.contest.enabled ? "🔴 إيقاف المسابقة" : "🟢 تشغيل المسابقة", callback_data: "toggle_contest" }],
                [{ text: "✏️ تعديل نص المسابقة", callback_data: "ask_contest_text" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "toggle_contest") {
          cfg.contest.enabled = !cfg.contest.enabled;
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم تحديث المسابقة!" });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `🏆 **إعدادات المسابقة**\nالحالة: ${cfg.contest.enabled ? "مفعلة ✅" : "متوقفة ❌"}`,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: cfg.contest.enabled ? "🔴 إيقاف المسابقة" : "🟢 تشغيل المسابقة", callback_data: "toggle_contest" }],
                [{ text: "✏️ تعديل نص المسابقة", callback_data: "ask_contest_text" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "ask_contest_text") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_contest_text");
          await sendTg("sendMessage", { chat_id: chatId, text: "🏆 أرسل عنوان المسابقة وتفاصيلها مفصولين بعلامة | \nمثال:\nمسابقة الجمعة | اشحن 660 شدة واكسب 60 مجاناً" });
        } else if (data === "menu_games") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: "🎮 اختر اللعبة لتعديل أسعارها أو إضافة باقة جديدة:",
            reply_markup: {
              inline_keyboard: [
                [{ text: "ببجي (PUBG)", callback_data: "game_pubg" }, { text: "فري فاير", callback_data: "game_freefire" }],
                [{ text: "تيك توك", callback_data: "game_tiktok" }, { text: "بيس (eFootball)", callback_data: "game_efootball" }],
                [{ text: "روبوكس (Roblox)", callback_data: "game_roblox" }],
                [{ text: "🔙 رجوع", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data.startsWith("game_")) {
          const gKey = data.replace("game_", "");
          const list = cfg.games[gKey] || [];
          const rows = list.filter(i => i.type !== 'header').map(item => ([
            { text: `${item.name} — ${item.egp} ج`, callback_data: `edititem_${gKey}_${item.id}` },
            { text: "🗑️", callback_data: `delitem_${gKey}_${item.id}` }
          ]));
          rows.push([{ text: "➕ إضافة باقة جديدة", callback_data: `additem_${gKey}` }]);
          rows.push([{ text: "🔙 رجوع للألعاب", callback_data: "menu_games" }]);
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: `📦 **باقات ${gKey.toUpperCase()}**\nاضغط على أي باقة لتعديل سعرها أو احذفها:`,
            parse_mode: "Markdown",
            reply_markup: { inline_keyboard: rows }
          });
        } else if (data.startsWith("edititem_")) {
          const [, gKey, itemId] = data.split("_");
          await env.STORE_KV.put(`state_${chatId}`, `wait_price:${gKey}:${itemId}`);
          await sendTg("sendMessage", { chat_id: chatId, text: "💰 أرسل السعر الجديد بالجنيه (رقم فقط):" });
        } else if (data.startsWith("delitem_")) {
          const [, gKey, itemId] = data.split("_");
          cfg.games[gKey] = cfg.games[gKey].filter(i => i.id !== itemId);
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم حذف الباقة ✅" });
        } else if (data.startsWith("additem_")) {
          const gKey = data.replace("additem_", "");
          await env.STORE_KV.put(`state_${chatId}`, `wait_newitem:${gKey}`);
          await sendTg("sendMessage", { chat_id: chatId, text: "➕ أرسل اسم الباقة بالعربي | بالإنجليزي | السعر بالجنيه\nمثال:\n120 شدة | 120 UC | 115" });
        }

        await sendTg("answerCallbackQuery", { callback_query_id: cb.id });
        return new Response("OK");
      }

      // التعامل مع الرسائل النصية والصور
      if (update.message) {
        const msg = update.message;
        const chatId = msg.chat.id;
        const text = (msg.text || "").trim();

        // تفعيل حساب الأدمن لأول مرة باستخدام /admin 1234
        if (text.startsWith("/admin ")) {
          const pass = text.replace("/admin ", "").trim();
          if (pass === cfg.pin) {
            cfg.adminId = chatId;
            await saveConfig(env, cfg);
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: "✅ تم تفعيل حسابك كمدير للموقع بنجاح!\n\n⚙️ **لوحة تحكم Tahan Store**:",
              parse_mode: "Markdown",
              reply_markup: mainAdminKeyboard(cfg)
            });
            return new Response("OK");
          }
        }

        // إذا كان المرسل هو الأدمن
        if (String(chatId) === String(cfg.adminId)) {
          // الرد على رسالة عميل (Reply)
          if (msg.reply_to_message && msg.reply_to_message.text) {
            const match = msg.reply_to_message.text.match(/#ID(\d+)/);
            if (match) {
              const targetUserId = match[1];
              if (msg.text) {
                await sendTg("sendMessage", { chat_id: targetUserId, text: `💬 **رد الدعم الفني:**\n${msg.text}`, parse_mode: "Markdown" });
              } else if (msg.photo) {
                const fileId = msg.photo[msg.photo.length - 1].file_id;
                await sendTg("sendPhoto", { chat_id: targetUserId, photo: fileId, caption: msg.caption || "رد الدعم الفني" });
              }
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم إرسال ردك للعميل." });
              return new Response("OK");
            }
          }

          if (text === "/start" || text === "/panel") {
            await env.STORE_KV.delete(`state_${chatId}`);
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: "⚙️ **لوحة تحكم متجر Tahan Store**\nاختر ما تريد تعديله:",
              parse_mode: "Markdown",
              reply_markup: mainAdminKeyboard(cfg)
            });
            return new Response("OK");
          }

          const state = await env.STORE_KV.get(`state_${chatId}`);
          if (state) {
            if (state === "wait_usd" && !isNaN(parseFloat(text))) {
              cfg.usdRate = parseFloat(text);
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تحديث سعر الدولار إلى ${cfg.usdRate} ج`, reply_markup: mainAdminKeyboard(cfg) });
            } else if (state === "wait_name" && text) {
              cfg.name = text;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تغيير الاسم إلى: ${cfg.name}`, reply_markup: mainAdminKeyboard(cfg) });
            } else if (state === "wait_pin" && text) {
              cfg.pin = text;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تغيير رمز PIN إلى: ${cfg.pin}`, reply_markup: mainAdminKeyboard(cfg) });
            } else if (state === "wait_avatar") {
              if (msg.photo) {
                const fileId = msg.photo[msg.photo.length - 1].file_id;
                const fileRes = await fetch(`${TG_API}/getFile?file_id=${fileId}`).then(r => r.json());
                if (fileRes.ok) {
                  cfg.avatar = `https://api.telegram.org/file/bot${BOT_TOKEN}/${fileRes.result.file_path}`;
                  await saveConfig(env, cfg);
                  await env.STORE_KV.delete(`state_${chatId}`);
                  await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تحديث الصورة الشخصية في الموقع!", reply_markup: mainAdminKeyboard(cfg) });
                }
              } else if (text.startsWith("http")) {
                cfg.avatar = text;
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تحديث رابط الصورة!", reply_markup: mainAdminKeyboard(cfg) });
              }
            } else if (state === "wait_ticker_text" && text) {
              cfg.ticker.text = text;
              cfg.ticker.enabled = true;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تحديث وتشغيل الشريط المتحرك!", reply_markup: mainAdminKeyboard(cfg) });
            } else if (state === "wait_contest_text" && text.includes("|")) {
              const [cTitle, cDesc] = text.split("|").map(s => s.trim());
              cfg.contest.title = cTitle;
              cfg.contest.desc = cDesc;
              cfg.contest.enabled = true;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم نشر المسابقة في الموقع!", reply_markup: mainAdminKeyboard(cfg) });
            } else if (state === "wait_wheel_prizes" && text) {
              const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
              const prizes = lines.map(l => {
                const [label, chance] = l.split("-").map(s => s.trim());
                return { label, chance: parseInt(chance) || 10 };
              });
              if (prizes.length >= 2) {
                cfg.wheel.prizes = prizes;
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تحديث جوائز عجلة الحظ!", reply_markup: mainAdminKeyboard(cfg) });
              }
            } else if (state.startsWith("wait_price:")) {
              const [, gKey, itemId] = state.split(":");
              const newPrice = parseFloat(text);
              if (!isNaN(newPrice)) {
                const item = cfg.games[gKey].find(i => i.id === itemId);
                if (item) item.egp = newPrice;
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تعديل السعر إلى ${newPrice} ج`, reply_markup: mainAdminKeyboard(cfg) });
              }
            } else if (state.startsWith("wait_newitem:")) {
              const gKey = state.split(":")[1];
              const parts = text.split("|").map(s => s.trim());
              if (parts.length === 3 && !isNaN(parseFloat(parts[2]))) {
                cfg.games[gKey].push({
                  id: `${gKey}_${Date.now()}`,
                  name: parts[0],
                  name_en: parts[1],
                  egp: parseFloat(parts[2])
                });
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة الباقة: ${parts[0]}`, reply_markup: mainAdminKeyboard(cfg) });
              }
            }
            return new Response("OK");
          }
        }

        // إذا كان المرسل عميل (نظام الدعم الفني المباشر)
        if (text === "/start") {
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: "👋 أهلاً بك في الدعم الفني لمتجر **Hassan El-Tahan**!\n\nاكتب رسالتك أو استفسارك أو ابعت صورة إيصال التحويل هنا مباشرة، وهنرد عليك في أسرع وقت.",
            parse_mode: "Markdown"
          });
          return new Response("OK");
        }

        if (cfg.adminId) {
          const senderName = msg.from.first_name || "عميل";
          const username = msg.from.username ? `@${msg.from.username}` : "بدون يوزر";
          if (msg.text) {
            await sendTg("sendMessage", {
              chat_id: cfg.adminId,
              text: `📩 **رسالة دعم جديدة** من ${senderName} (${username})\n#ID${chatId}\n\n${msg.text}\n\n_(اعمل Reply على الرسالة دي للرد عليه)_`,
              parse_mode: "Markdown"
            });
          } else if (msg.photo) {
            const fileId = msg.photo[msg.photo.length - 1].file_id;
            await sendTg("sendPhoto", {
              chat_id: cfg.adminId,
              photo: fileId,
              caption: `📸 صورة من ${senderName} (${username})\n#ID${chatId}\n${msg.caption || ""}`
            });
          }
          await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم استلام رسالتك وتحويلها للدعم الفني، انتظر الرد هنا." });
        }
      }

      return new Response("OK");
    }

    // 4. تقديم ملفات الموقع العادية (index.html والصور)
    return env.ASSETS.fetch(request);
  }
};
