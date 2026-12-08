const BOT_TOKEN = "8812418657:AAGUcaCZT3pVeoC3mQUaGlgZcPo35Oyhyh8";
const ADMIN_ID = "5180158812";
const TG_API = "https://api.telegram.org/bot" + BOT_TOKEN;
const NL = String.fromCharCode(10);

const DEFAULT_CONFIG = {
  pin: "1234",
  name: "Hassan El-Tahan",
  avatar: "me.jpeg",
  isOnline: true,
  usdRate: 55.0,
  bannedIps: [],
  notifyVisitors: true,
  promoCodes: {},
  ticker: {
    enabled: false,
    text: "أهلاً بكم في متجر Tahan Store - شحن فوري ومضمون 100% 🔥"
  },
  contest: {
    enabled: false,
    title: "مسابقة المتجر الأسبوعية 🎁",
    desc: "اشحن بأكثر من 200 جنيه وادخل السحب على 325 شدة مجاناً!"
  },
  hotDeals: {
    enabled: false,
    ribbonEnabled: false,
    ribbonText: "",
    defaultBadge: "الأكثر مبيعاً 🔥",
    items: []
  },
  wheel: {
    enabled: false,
    cooldownHours: 24,
    prizes: []
  },
  gamesMeta: {},
  games: {}
};

function splitFields(str) {
  return String(str || "").split(/[,|،]/).map(s => s.trim()).filter(Boolean);
}

function buildWheelPrizeObj(parts) {
  const label = parts[0] || "جائزة";
  const chance = parseInt(parts[1]) || 10;
  const isLose = /حظ\s*[أا]وفر|luck|lose|empty/i.test(label);

  let discountPercent = 0;
  if (!isLose) {
    if (parts[2] !== undefined && parts[2] !== "" && !isNaN(parseFloat(parts[2]))) {
      discountPercent = Math.max(0, Math.min(100, parseFloat(parts[2])));
    } else {
      const m = label.match(/(\d+(?:\.\d+)?)\s*%/);
      if (m) discountPercent = Math.max(0, Math.min(100, parseFloat(m[1])));
    }
  }

  const customerMsg = parts.slice(3).join(", ").trim();
  return {
    label,
    chance,
    discountPercent,
    customerMsg,
    isWin: !isLose
  };
}

function getClientIp(request) {
  const h = request.headers;
  return (
    h.get("CF-Connecting-IP") ||
    h.get("True-Client-IP") ||
    (h.get("X-Forwarded-For") ? h.get("X-Forwarded-For").split(",")[0].trim() : "") ||
    "Unknown"
  );
}

function mergeConfigDefaults(parsed) {
  let changed = false;
  if (!parsed || typeof parsed !== "object") {
    return { cfg: JSON.parse(JSON.stringify(DEFAULT_CONFIG)), changed: true };
  }
  if (!Array.isArray(parsed.bannedIps)) { parsed.bannedIps = []; changed = true; }
  if (typeof parsed.notifyVisitors !== "boolean") { parsed.notifyVisitors = true; changed = true; }
  if (!parsed.promoCodes || typeof parsed.promoCodes !== "object") { parsed.promoCodes = {}; changed = true; }
  if (!parsed.ticker || typeof parsed.ticker !== "object") { parsed.ticker = JSON.parse(JSON.stringify(DEFAULT_CONFIG.ticker)); changed = true; }
  if (!parsed.contest || typeof parsed.contest !== "object") { parsed.contest = JSON.parse(JSON.stringify(DEFAULT_CONFIG.contest)); changed = true; }
  if (!parsed.wheel || typeof parsed.wheel !== "object") { parsed.wheel = JSON.parse(JSON.stringify(DEFAULT_CONFIG.wheel)); changed = true; }
  if (!Array.isArray(parsed.wheel.prizes)) {
    parsed.wheel.prizes = [];
    changed = true;
  }
  if (!parsed.gamesMeta || typeof parsed.gamesMeta !== "object") {
    parsed.gamesMeta = {};
    changed = true;
  }
  if (!parsed.games || typeof parsed.games !== "object") {
    parsed.games = {};
    changed = true;
  }
  if (!parsed.hotDeals || typeof parsed.hotDeals !== "object") { parsed.hotDeals = JSON.parse(JSON.stringify(DEFAULT_CONFIG.hotDeals)); changed = true; }
  if (!Array.isArray(parsed.hotDeals.items)) { parsed.hotDeals.items = []; changed = true; }
  if (typeof parsed.hotDeals.enabled !== "boolean") { parsed.hotDeals.enabled = parsed.hotDeals.items.length > 0; changed = true; }
  if (typeof parsed.hotDeals.ribbonEnabled !== "boolean") { parsed.hotDeals.ribbonEnabled = Boolean(parsed.hotDeals.ribbonText); changed = true; }
  if (typeof parsed.hotDeals.ribbonText !== "string") { parsed.hotDeals.ribbonText = ""; changed = true; }
  if (!parsed.hotDeals.defaultBadge) { parsed.hotDeals.defaultBadge = DEFAULT_CONFIG.hotDeals.defaultBadge; changed = true; }
  return { cfg: parsed, changed };
}

async function getConfig(env) {
  let raw = await env.STORE_KV.get("site_config");
  if (!raw) {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    await env.STORE_KV.put("site_config", JSON.stringify(fresh));
    return fresh;
  }
  const { cfg, changed } = mergeConfigDefaults(JSON.parse(raw));
  if (changed) {
    await env.STORE_KV.put("site_config", JSON.stringify(cfg));
  }
  return cfg;
}

async function saveConfig(env, cfg) {
  await env.STORE_KV.put("site_config", JSON.stringify(cfg));
}

async function tgFileToDataUrl(fileId) {
  try {
    const fileRes = await fetch(`${TG_API}/getFile?file_id=${fileId}`).then(r => r.json());
    if (!fileRes.ok || !fileRes.result?.file_path) return null;
    const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${fileRes.result.file_path}`;
    const imgRes = await fetch(fileUrl);
    if (!imgRes.ok) return fileUrl;
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const buf = await imgRes.arrayBuffer();
    if (buf.byteLength > 2 * 1024 * 1024) return fileUrl;
    const bytes = new Uint8Array(buf);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return `data:${contentType};base64,${btoa(binary)}`;
  } catch (e) {
    return null;
  }
}

async function sendTg(method, payload) {
  return fetch(`${TG_API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

function isPromoExpired(promo) {
  if (!promo) return false;
  if (promo.expiresAt && Date.now() > Number(promo.expiresAt)) return true;
  return false;
}

function isPromoUsedUp(promo) {
  if (!promo) return true;
  if (isPromoExpired(promo)) return true;
  const maxUses = parseInt(promo.maxUses) || 1;
  const usesCount = parseInt(promo.usesCount) || (promo.used ? maxUses : 0);
  return Boolean(promo.used) || usesCount >= maxUses;
}

function classifySupportInquiry(msgText) {
  const t = String(msgText || "").toLowerCase();
  if (/شحن|باقة|شدة|شدات|جوهرة|جواهر|كوين|روبوكس|uc|vp|pubg|free fire|tiktok|efootball|roblox/i.test(t)) {
    return {
      category: "🎮 طلب / استفسار شحن",
      greeting: "أهلاً بك في Tahan Store! بخصوص طلب الشحن الخاص بك، أرسل لنا الـ ID أو بيانات الحساب وطريقة الدفع المناسبة لك لنبدأ الشحن فوراً."
    };
  }
  if (/دفع|محفظة|انستاباي|فودافون|اورنج|أورنج|بينانس|تحويل|كاش|instapay|vodafone|binance/i.test(t)) {
    return {
      category: "💳 استفسار طرق الدفع والتحويل",
      greeting: "أهلاً بك في Tahan Store! يسعدنا مساعدتك في إتمام الدفع عبر إنستاباي أو فودافون كاش أو أورنج كاش أو بينانس."
    };
  }
  if (/برومو|خصم|كود|عجلة|مسابقة|جائزة|promo/i.test(t)) {
    return {
      category: "🎟️ عروض وأكواد الخصم",
      greeting: "أهلاً بك في Tahan Store! بخصوص كود الخصم أو العروض الحالية، أرسل الكود أو تفاصيل طلبك وسنطبق لك المزايا المتاحة."
    };
  }
  if (/مشكلة|تأخير|غلط|عطل|حساب|مرفوض|بان/i.test(t)) {
    return {
      category: "🛠️ بلاغ / متابعة طلب",
      greeting: "أهلاً بك في Tahan Store! نعتذر عن أي تأخير، أرسل لنا رقم الطلب أو تفاصيل المشكلة وسنتابعها معك فوراً."
    };
  }
  return {
    category: "💬 استفسار عام",
    greeting: "أهلاً بك في Tahan Store! تواصلنا معك بخصوص استفسارك، كيف يمكننا خدمتك اليوم؟"
  };
}

function parseDevice(ua) {
  if (!ua) return "غير معروف";
  let os = "جهاز غير معروف";
  if (/Android/i.test(ua)) {
    const modelMatch = ua.match(/Android[^;]+;\s*([^)]+)\)/i);
    os = modelMatch ? `Android (${modelMatch[1].split("Build")[0].trim()}) 📱` : "Android 📱";
  } else if (/iPhone/i.test(ua)) os = "iPhone 🍎";
  else if (/iPad/i.test(ua)) os = "iPad 🍎";
  else if (/Windows/i.test(ua)) os = "Windows PC 💻";
  else if (/Mac OS/i.test(ua)) os = "Mac 💻";
  else if (/Linux/i.test(ua)) os = "Linux 🐧";

  let browser = "";
  if (/Edg/i.test(ua)) browser = "Edge";
  else if (/Chrome/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua)) browser = "Safari";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  return browser ? `${os} - ${browser}` : os;
}

function banPageHtml() {
  return [
    '<html dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>',
    '<body style="background:#080a1f;color:#f87171;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;margin:0;">',
    '<div><h1>🚫 تم حظرك من دخول الموقع</h1><p style="color:#94a3b8;">تم تقييد وصول هذا الجهاز من قبل الإدارة.</p></div></body></html>'
  ].join("");
}

function mainAdminKeyboard(cfg) {
  const promoCount = Object.keys(cfg.promoCodes || {}).length;
  return {
    inline_keyboard: [
      [
        { text: cfg.isOnline ? "🟢 الحالة: أونلاين" : "🔴 الحالة: أوفلاين", callback_data: "toggle_online" },
        { text: `💵 الدولار: ${cfg.usdRate} ج`, callback_data: "ask_usd" }
      ],
      [
        { text: "📊 إحصائيات سريعة", callback_data: "show_stats" },
        { text: "📦 الطلبات", callback_data: "menu_orders" },
        { text: "🔥 الأكثر مبيعاً / العروض", callback_data: "menu_hotdeals" }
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
        { text: `🎟️ البروموكود (${promoCount})`, callback_data: "menu_promos" }
      ],
      [
        { text: cfg.contest.enabled ? "🏆 المسابقة: مفعلة" : "🏆 المسابقة: متوقفة", callback_data: "menu_contest" },
        { text: "🎮 الألعاب والأسعار", callback_data: "menu_games" }
      ],
      [
        { text: cfg.notifyVisitors ? "👁️ إشعار الزوار: مفعل" : "👁️ إشعار الزوار: متوقف", callback_data: "toggle_notify" },
        { text: `🚫 الحظر (${cfg.bannedIps.length})`, callback_data: "menu_bans" }
      ],
      [
        { text: "🔄 تحديث / مزامنة البيانات", callback_data: "sync_config" },
        { text: "🗑️ تصفير الألعاب والأسعار", callback_data: "confirm_reset_prices" }
      ]
    ]
  };
}

function hotDealsMenuKeyboard(cfg) {
  const hd = cfg.hotDeals || DEFAULT_CONFIG.hotDeals;
  const rows = [
    [
      { text: hd.enabled ? "🟢 تبويب العروض: مفعل" : "🔴 تبويب العروض: متوقف", callback_data: "toggle_hotdeals" },
      { text: hd.ribbonEnabled ? "📢 شريط العروض: مفعل" : "🔇 شريط العروض: متوقف", callback_data: "toggle_hot_ribbon" }
    ],
    [
      { text: "✏️ تعديل نص شريط العروض", callback_data: "ask_hot_ribbon_text" },
      { text: "🏷️ تعديل وسم الأكثر مبيعاً", callback_data: "ask_hot_badge" }
    ],
    [
      { text: "➕ إضافة باقة/عرض بالفاصلة", callback_data: "hot_add_custom" }
    ]
  ];

  (hd.items || []).slice(-12).forEach((item, idx) => {
    rows.push([
      { text: `${item.name} (${item.egp} ج) — ${item.tag || hd.defaultBadge}`, callback_data: `hot_edit_tag:${idx}` },
      { text: "🗑️", callback_data: `hot_del:${idx}` }
    ]);
  });

  rows.push([{ text: "🔙 رجوع للقائمة الرئيسية", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function gamesMenuKeyboard(cfg) {
  const keys = Object.keys(cfg.gamesMeta || {});
  const rows = [];
  for (let i = 0; i < keys.length; i += 2) {
    const row = [];
    const k1 = keys[i];
    row.push({ text: cfg.gamesMeta[k1]?.ar || k1, callback_data: `gview:${k1}` });
    if (keys[i + 1]) {
      const k2 = keys[i + 1];
      row.push({ text: cfg.gamesMeta[k2]?.ar || k2, callback_data: `gview:${k2}` });
    }
    rows.push(row);
  }
  rows.push([{ text: "🖼️ تعيين/تعديل صورة لعبة", callback_data: "ask_game_image" }]);
  rows.push([{ text: "🔥 إدارة الأكثر مبيعاً والعروض", callback_data: "menu_hotdeals" }]);
  rows.push([{ text: "➕ إضافة لعبة جديدة بالكامل", callback_data: "addnewgame" }]);
  rows.push([{ text: "🔙 رجوع للقائمة الرئيسية", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function singleGameKeyboard(cfg, gKey) {
  const list = cfg.games[gKey] || [];
  const rows = [];
  list.forEach((item, idx) => {
    if (item.type === "header") {
      rows.push([
        { text: `📂 قسم: ${item.title}`, callback_data: `editcat:${gKey}:${idx}` },
        { text: "حذف القسم 🗑️", callback_data: `delidx:${gKey}:${idx}` }
      ]);
      rows.push([
        { text: "⬆️ لأعلى", callback_data: `moveidx:${gKey}:${idx}:up` },
        { text: "⬇️ لأسفل", callback_data: `moveidx:${gKey}:${idx}:down` }
      ]);
    } else {
      const badgeMark = item.badge ? ` (${item.badge})` : "";
      rows.push([
        { text: `${item.name}${badgeMark} — ${item.egp} ج`, callback_data: `editidx:${gKey}:${idx}` }
      ]);
      rows.push([
        { text: "💰 السعر", callback_data: `editidx:${gKey}:${idx}` },
        { text: "✏️ الاسم", callback_data: `editname:${gKey}:${idx}` },
        { text: "🔥 مميز", callback_data: `markhot:${gKey}:${idx}` },
        { text: "🗑️ حذف", callback_data: `delidx:${gKey}:${idx}` }
      ]);
      rows.push([
        { text: "⬆️ لأعلى", callback_data: `moveidx:${gKey}:${idx}:up` },
        { text: "⬇️ لأسفل", callback_data: `moveidx:${gKey}:${idx}:down` }
      ]);
    }
  });
  rows.push([
    { text: "➕ إضافة باقة جديدة", callback_data: `additem:${gKey}` },
    { text: "📂 إضافة قسم جديد", callback_data: `addcat:${gKey}` }
  ]);
  rows.push([{ text: "🗑️ حذف اللعبة بالكامل", callback_data: `delgame:${gKey}` }]);
  rows.push([{ text: "🔙 رجوع لقائمة الألعاب", callback_data: "menu_games" }]);
  return { inline_keyboard: rows };
}

function wheelMenuKeyboard(cfg) {
  const rows = (cfg.wheel.prizes || []).map((p, idx) => ([
    { text: `${p.label} (${p.chance}%${p.discountPercent ? ` | خصم ${p.discountPercent}%` : ""})`, callback_data: `wedit:${idx}` },
    { text: "🗑️", callback_data: `wdel:${idx}` }
  ]));
  rows.push([{ text: "➕ إضافة جائزة للعجلة", callback_data: "wadd" }]);
  rows.push([{ text: cfg.wheel.enabled ? "🔴 إيقاف العجلة" : "🟢 تشغيل العجلة", callback_data: "toggle_wheel" }]);
  rows.push([{ text: "🔙 رجوع", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function promosMenuKeyboard(cfg) {
  const codes = Object.keys(cfg.promoCodes || {});
  const rows = codes.slice(-15).reverse().map(code => {
    const info = cfg.promoCodes[code];
    const expired = isPromoExpired(info);
    const usedUp = isPromoUsedUp(info);
    const maxUses = parseInt(info.maxUses) || 1;
    const usesCount = parseInt(info.usesCount) || (info.used ? maxUses : 0);
    const statusLabel = expired
      ? "⏳ منتهي"
      : (usedUp ? `🔴 مستخدم (${usesCount}/${maxUses})` : `🟢 متاح (${usesCount}/${maxUses})`);
    const pctText = info.discountPercent ? ` | خصم ${info.discountPercent}%` : "";
    return [
      { text: `${code} (${info.prize}${pctText}) — ${statusLabel}`, callback_data: `ptoggle:${code}` },
      { text: "🗑️", callback_data: `pdel:${code}` }
    ];
  });
  rows.push([
    { text: "➕ إنشاء بروموكود مخصص", callback_data: "padd" },
    { text: "🎲 توليد كود عشوائي", callback_data: "pgen_random" }
  ]);
  rows.push([{ text: "🔙 رجوع", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function bansKeyboard(cfg) {
  const rows = cfg.bannedIps.map(ip => ([{ text: `🔓 فك الحظر: ${ip}`, callback_data: `unbanip:${ip}` }]));
  rows.push([{ text: "➕ حظر IP يدوياً (Ban)", callback_data: "ask_manual_ban" }]);
  rows.push([{ text: "🔙 رجوع", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}


function orderStatusBadge(ord) {
  const k = ord.statusKey || "pending";
  if (k === "completed") return "✅ مكتمل";
  if (k === "cancelled") return "❌ متكنسل";
  return "⏳ قيد المراجعة";
}

function orderManageKeyboard(orderCode) {
  return {
    inline_keyboard: [
      [
        { text: "⏳ قيد المراجعة", callback_data: `ord_st:pending:${orderCode}` },
        { text: "✅ مكتمل", callback_data: `ord_st:completed:${orderCode}` },
        { text: "❌ متكنسل", callback_data: `ord_st:cancelled:${orderCode}` }
      ],
      [
        { text: "📋 كل الطلبات", callback_data: "menu_orders" },
        { text: "🏠 الرئيسية", callback_data: "back_main" }
      ]
    ]
  };
}

async function listRecentOrders(env, limit = 15) {
  let codes = [];
  try {
    const rawIdx = await env.STORE_KV.get("orders_index");
    if (rawIdx) codes = JSON.parse(rawIdx);
  } catch (e) {}
  if (!Array.isArray(codes) || codes.length === 0) {
    try {
      const listed = await env.STORE_KV.list({ prefix: "order_" });
      codes = (listed.keys || []).map(k => k.name.replace(/^order_/, ""));
    } catch (e) {}
  }
  const orders = [];
  for (const c of codes.slice(0, limit)) {
    const raw = await env.STORE_KV.get(`order_${c}`);
    if (raw) {
      try { orders.push(JSON.parse(raw)); } catch (e) {}
    }
  }
  return orders;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const clientIp = getClientIp(request);
    const cf = request.cf || {};
    const country = cf.country || "غير معروف";
    const city = cf.city || "غير معروفة";
    const isp = cf.asOrganization || "غير معروف";
    const ua = request.headers.get("User-Agent") || "";
    const deviceInfo = parseDevice(ua);

    const cfg = await getConfig(env);

    const isBanned = clientIp !== "Unknown" && cfg.bannedIps.includes(clientIp);
    if (isBanned && url.pathname !== "/api/webhook" && url.pathname !== "/api/setup") {
      return new Response(banPageHtml(), {
        status: 403,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }

    if (url.pathname === "/api/setup") {
      const webhookUrl = `${url.origin}/api/webhook`;
      const res = await sendTg("setWebhook", { url: webhookUrl });
      const data = await res.json();
      return new Response(JSON.stringify({ webhookUrl, telegramResponse: data }, null, 2), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/config") {
      if (cfg.notifyVisitors && clientIp !== "Unknown") {
        const deviceHash = btoa(unescape(encodeURIComponent(clientIp + "_" + deviceInfo))).slice(0, 32);
        const visitKey = `seen_${deviceHash}`;
        const alreadySeen = await env.STORE_KV.get(visitKey);
        if (!alreadySeen) {
          await env.STORE_KV.put(visitKey, "1", { expirationTtl: 120 });
          const visitMsg = [
            "👁️ **زائر جديد فتح الموقع**",
            "",
            `🌐 **IP:** \`${clientIp}\``,
            `📍 **المكان:** ${city} - ${country}`,
            `📡 **الشبكة:** ${isp}`,
            `📱 **الجهاز:** ${deviceInfo}`
          ].join(NL);
          await sendTg("sendMessage", {
            chat_id: ADMIN_ID,
            text: visitMsg,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [[{ text: "🚫 حظر هذا الشخص (Ban)", callback_data: `banip:${clientIp}` }]]
            }
          });
        }
      }

      const publicCfg = { ...cfg };
      delete publicCfg.pin;
      delete publicCfg.bannedIps;
      delete publicCfg.promoCodes;
      return new Response(JSON.stringify(publicCfg), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // استقبال إثبات التحويل (الرقم + السكرين) وتوليد بروموكود وإرسال الكل لبوت التليجرام
    if (url.pathname === "/api/submit-order" && request.method === "POST") {
      try {
        const formData = await request.formData();
        const paymentMethod = String(formData.get("paymentMethod") || "فودافون كاش").trim();
        const senderPhone = String(formData.get("senderPhone") || "").trim();
        const cartSummary = String(formData.get("cartSummary") || "").trim();
        const totalEgp = String(formData.get("totalEgp") || "0").trim();
        const rate = parseFloat(cfg.usdRate) || 55.0;
        const rawUsd = String(formData.get("totalUsd") || "").trim();
        const totalUsd = rawUsd || (Number(totalEgp || 0) / rate).toFixed(2);
        const appliedPromo = String(formData.get("appliedPromo") || "").trim();
        const screenshot = formData.get("screenshot");

        if (!senderPhone) {
          return new Response(JSON.stringify({ ok: false, error: "يرجى إدخال رقم المحوّل منه." }), {
            status: 400,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        if (!screenshot || typeof screenshot.arrayBuffer !== "function" || screenshot.size === 0) {
          return new Response(JSON.stringify({ ok: false, error: "يرجى إرفاق صورة سكرين التحويل." }), {
            status: 400,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        const orderCode = "ORD-" + Math.floor(1000 + Math.random() * 9000);
        const orderRecord = {
          orderCode,
          paymentMethod,
          senderPhone,
          totalEgp,
          totalUsd,
          appliedPromo,
          cartSummary,
          ip: clientIp,
          location: `${city} - ${country}`,
          device: deviceInfo,
          statusKey: "pending",
          status: "قيد المراجعة",
          cancelReason: "",
          createdAt: Date.now()
        };
        await env.STORE_KV.put(`order_${orderCode}`, JSON.stringify(orderRecord));
        try {
          const rawIdx = await env.STORE_KV.get("orders_index");
          const idxArr = rawIdx ? JSON.parse(rawIdx) : [];
          const nextIdx = [orderCode, ...idxArr.filter(c => c !== orderCode)].slice(0, 50);
          await env.STORE_KV.put("orders_index", JSON.stringify(nextIdx));
        } catch (e) {}

        const amountSummaryLine = paymentMethod === "بينانس"
          ? `💰 **المطلوب تحويله:** $${totalUsd} (${totalEgp} ج)`
          : `💰 **الإجمالي المطلوب:** ${totalEgp} ج ($${totalUsd})`;

        const captionLines = [
          "💸 **إشعار تحويل جديد — Tahan Store**",
          "",
          `🔎 **كود تتبع الطلب:** \`${orderCode}\``,
          `💳 **وسيلة الدفع:** ${paymentMethod}`,
          `📱 **رقم المحوّل منه:** \`${senderPhone}\``,
          amountSummaryLine,
          appliedPromo ? `🏷️ **بروموكود خصم مستخدم:** \`${appliedPromo}\`` : "",
          cartSummary ? `🛒 **تفاصيل السلة:**${NL}${cartSummary}` : "",
          `🌐 **IP:** \`${clientIp}\` (${city} - ${country})`
        ].filter(Boolean);

        const orderReplyMarkup = JSON.stringify({
          inline_keyboard: [
            [
              { text: "⏳ قيد المراجعة", callback_data: `ord_st:pending:${orderCode}` },
              { text: "✅ مكتمل", callback_data: `ord_st:completed:${orderCode}` },
              { text: "❌ متكنسل", callback_data: `ord_st:cancelled:${orderCode}` }
            ]
          ]
        });

        const tgForm = new FormData();
        tgForm.append("chat_id", ADMIN_ID);
        tgForm.append("caption", captionLines.join(NL));
        tgForm.append("parse_mode", "Markdown");
        tgForm.append("reply_markup", orderReplyMarkup);

        const fileName = screenshot.name || "transfer-proof.jpg";
        const fileBlob = new Blob([await screenshot.arrayBuffer()], {
          type: screenshot.type || "image/jpeg"
        });
        tgForm.append("photo", fileBlob, fileName);

        const tgRes = await fetch(`${TG_API}/sendPhoto`, {
          method: "POST",
          body: tgForm
        });
        const tgData = await tgRes.json();

        if (!tgRes.ok || !tgData.ok) {
          return new Response(JSON.stringify({ ok: false, error: "تعذر إرسال السكرين إلى بوت التليجرام." }), {
            status: 502,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        return new Response(JSON.stringify({
          ok: true,
          orderCode,
          paymentMethod,
          senderPhone
        }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "حدث خطأ أثناء معالجة التحويل." }), {
          status: 500,
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      }
    }

    if (url.pathname === "/api/order/lookup" && request.method === "POST") {
      try {
        const body = await request.json();
        const code = String(body.orderCode || "").trim().toUpperCase();
        if (!code) {
          return new Response(JSON.stringify({ ok: false, error: "أدخل كود الطلب أولاً" }), {
            status: 400,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }
        const rawOrder = await env.STORE_KV.get(`order_${code}`);
        if (!rawOrder) {
          return new Response(JSON.stringify({ ok: false, error: "لم يتم العثور على طلب بهذا الكود" }), {
            status: 404,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }
        const ord = JSON.parse(rawOrder);
        return new Response(JSON.stringify({ ok: true, order: ord }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "حدث خطأ أثناء البحث عن الطلب" }), {
          status: 500,
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      }
    }

    if (url.pathname === "/api/wheel-win" && request.method === "POST") {
      try {
        const body = await request.json();
        const prize = (body.prize || "").trim();
        if (!prize || /حظ\s*[أا]وفر|luck|lose|empty/i.test(prize)) {
          return new Response(JSON.stringify({ ok: false, reason: "no_prize" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        let discountPercent = parseFloat(body.discountPercent) || 0;
        if (!discountPercent) {
          const pctMatch = prize.match(/(\d+(?:\.\d+)?)\s*%/);
          if (pctMatch) discountPercent = parseFloat(pctMatch[1]) || 0;
        }
        const customerMsg = (body.customerMsg || "").trim();
        const code = "TAHAN-" + Math.floor(1000 + Math.random() * 9000);

        cfg.promoCodes[code] = {
          prize,
          discountPercent,
          customerMsg,
          maxUses: 1,
          usesCount: 0,
          used: false,
          ip: clientIp,
          createdAt: Date.now()
        };
        await saveConfig(env, cfg);

        const winMsg = [
          "🎡 **فائز جديد في عجلة الحظ!**",
          `🎁 **الجائزة:** ${prize}`,
          `🎟️ **البروموكود:** \`${code}\``,
          `🌐 **IP:** \`${clientIp}\` (${city})`
        ].join(NL);

        await sendTg("sendMessage", {
          chat_id: ADMIN_ID,
          text: winMsg,
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[{ text: "🔴 تحديد الكود كمستخدم الآن", callback_data: `ptoggle:${code}` }]]
          }
        });

        return new Response(JSON.stringify({ ok: true, code, prize, discountPercent, customerMsg }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false }), { status: 500 });
      }
    }

    if (url.pathname === "/api/promo/redeem" && request.method === "POST") {
      try {
        const body = await request.json();
        const code = (body.code || "").trim().toUpperCase();
        const promo = cfg.promoCodes[code];

        if (!promo) {
          return new Response(JSON.stringify({ ok: false, status: "invalid", message: "كود الخصم غير صحيح!" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }
        if (isPromoExpired(promo)) {
          promo.used = true;
          await saveConfig(env, cfg);
          return new Response(JSON.stringify({ ok: false, status: "expired", message: "انتهت صلاحية هذا البروموكود!" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }
        if (isPromoUsedUp(promo)) {
          return new Response(JSON.stringify({ ok: false, status: "used", message: "هذا البروموكود مستخدم من قبل!" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        const maxUses = parseInt(promo.maxUses) || 1;
        const nextUses = (parseInt(promo.usesCount) || 0) + 1;
        promo.usesCount = nextUses;
        promo.used = nextUses >= maxUses;
        promo.usedAt = Date.now();
        promo.usedByIp = clientIp;
        await saveConfig(env, cfg);

        let pct = parseInt(promo.discountPercent) || 0;
        if (!pct && promo.prize) {
          const m = String(promo.prize).match(/(\d+)\s*%/);
          if (m) pct = parseInt(m[1]) || 0;
        }

        await sendTg("sendMessage", {
          chat_id: ADMIN_ID,
          text: [
            "🎟️ **تم تفعيل واستخدام بروموكود تلقائياً**",
            `الكود: \`${code}\``,
            `الجائزة: ${promo.prize} (خصم ${pct}%)`,
            `الاستخدام: ${nextUses}/${maxUses} — ${promo.used ? "🔴 مستخدم" : "🟢 متاح"}`,
            `IP: \`${clientIp}\``
          ].join(NL),
          parse_mode: "Markdown"
        });

        return new Response(JSON.stringify({
          ok: true,
          status: "redeemed",
          code,
          prize: promo.prize,
          discountPercent: pct
        }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false }), { status: 500 });
      }
    }

    if (url.pathname === "/api/promo/check" && request.method === "POST") {
      try {
        const body = await request.json();
        const code = (body.code || "").trim().toUpperCase();
        const promo = cfg.promoCodes[code];

        if (!promo) {
          return new Response(JSON.stringify({ ok: false, status: "invalid", message: "كود الخصم غير صحيح!" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        return new Response(JSON.stringify({
          ok: true,
          status: isPromoUsedUp(promo) ? "used" : "valid",
          code,
          prize: promo.prize,
          discountPercent: promo.discountPercent || 0
        }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false }), { status: 500 });
      }
    }

    if (url.pathname === "/api/support" && request.method === "POST") {
      try {
        const body = await request.json();
        const senderName = (body.name || "").trim().slice(0, 60);
        const senderPhone = (body.phone || "").trim().slice(0, 30);
        const message = (body.message || "").trim().slice(0, 1000);

        const phoneDigits = senderPhone.replace(/[^0-9]/g, "");
        if (!senderName || phoneDigits.length < 10 || !message) {
          return new Response(JSON.stringify({ ok: false, error: "يرجى إدخال رقم هاتف صحيح وجميع البيانات" }), { status: 400 });
        }

        const smartInfo = classifySupportInquiry(message);
        const waPhone = phoneDigits.startsWith("01") ? `2${phoneDigits}` : phoneDigits;
        const waReplyText = `مرحباً ${senderName}، ${smartInfo.greeting}`;
        const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(waReplyText)}`;

        const supMsg = [
          "📩 **استفسار جديد من داخل الموقع**",
          `🏷️ **التصنيف الذكي:** ${smartInfo.category}`,
          "",
          `👤 **الاسم:** ${senderName}`,
          `📞 **رقم الهاتف:** \`${senderPhone}\``,
          "💬 **الاستفسار:**",
          message,
          "",
          `🌐 **IP:** \`${clientIp}\``,
          `📍 **المكان:** ${city} - ${country}`,
          `📱 **الجهاز:** ${deviceInfo}`
        ].join(NL);

        await sendTg("sendMessage", {
          chat_id: ADMIN_ID,
          text: supMsg,
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [
              [{ text: "💬 رد جاهز عبر واتساب", url: waLink }],
              [{ text: "🚫 حظر هذا الشخص (Ban IP)", callback_data: `banip:${clientIp}` }]
            ]
          }
        });

        return new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false }), { status: 500 });
      }
    }

    if (url.pathname === "/api/webhook" && request.method === "POST") {
      const update = await request.json();

      if (update.callback_query) {
        const cb = update.callback_query;
        const chatId = String(cb.message.chat.id);
        if (chatId !== ADMIN_ID) return new Response("OK");

        const msgId = cb.message.message_id;
        const data = cb.data || "";

        if (data === "noop") {
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id });
          return new Response("OK");
        }

        if (data === "sync_config") {
          const { cfg: synced } = mergeConfigDefaults(cfg);
          await saveConfig(env, synced);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "✅ تمت مزامنة وتحديث هيكل البيانات بنجاح!", show_alert: true });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["✅ **تمت مزامنة وتحديث بيانات المتجر بنجاح!**", "تم استكمال أي حقول أو صور أو ألعاب ناقصة مع الحفاظ على تعديلاتك."].join(NL),
            parse_mode: "Markdown",
            reply_markup: mainAdminKeyboard(synced)
          });
          return new Response("OK");
        }

        if (data === "confirm_reset_prices") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: "⚠️ **هل تريد تصفير وحذف كل الألعاب والأقسام والأسعار الحالية لتبدأ على نظيف؟**\n(سيتم الحفاظ على البروموكود والمحظورين وإعداداتك الأخرى)",
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: "✅ نعم، صفّر الألعاب والأسعار الآن", callback_data: "do_reset_prices" }],
                [{ text: "❌ إلغاء ورجوع", callback_data: "back_main" }]
              ]
            }
          });
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id });
          return new Response("OK");
        }

        if (data === "do_reset_prices") {
          cfg.gamesMeta = JSON.parse(JSON.stringify(DEFAULT_CONFIG.gamesMeta));
          cfg.games = JSON.parse(JSON.stringify(DEFAULT_CONFIG.games));
          cfg.hotDeals = JSON.parse(JSON.stringify(DEFAULT_CONFIG.hotDeals));
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "✅ تم تصفير الألعاب والأسعار بالكامل!", show_alert: true });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["✅ **تم تصفير الألعاب والأسعار بالكامل!**", "تقدر دلوقتي تضيف ألعابك وأقسامك وأسعارك بنفسك من قائمة الألعاب."].join(NL),
            parse_mode: "Markdown",
            reply_markup: mainAdminKeyboard(cfg)
          });
          return new Response("OK");
        }

        if (data === "back_main") {
          await env.STORE_KV.delete(`state_${chatId}`);
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["⚙️ **لوحة تحكم متجر Tahan Store**", "اختر ما تريد تعديله في الموقع مباشرة:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: mainAdminKeyboard(cfg)
          });
        } else if (data === "menu_orders") {
          await env.STORE_KV.delete(`state_${chatId}`);
          const orders = await listRecentOrders(env, 15);
          if (!orders.length) {
            await sendTg("editMessageText", {
              chat_id: chatId,
              message_id: msgId,
              text: "📦 **لا توجد طلبات مسجلة في KV حالياً.**",
              parse_mode: "Markdown",
              reply_markup: {
                inline_keyboard: [[{ text: "🏠 رجوع للرئيسية", callback_data: "back_main" }]]
              }
            });
          } else {
            const lines = ["📦 **قائمة الطلبات المحفوظة في KV (أحدث الطلبات):**", ""];
            const kbRows = [];
            orders.forEach((o, i) => {
              const st = orderStatusBadge(o);
              const reasonPart = (o.statusKey === "cancelled" && o.cancelReason) ? ` — السبب: ${o.cancelReason}` : "";
              lines.push(`${i + 1}. \`${o.orderCode}\` | ${st} | ${o.totalEgp} ج | \`${o.senderPhone}\`${reasonPart}`);
              kbRows.push([{ text: `📦 ${o.orderCode} (${st})`, callback_data: `ord_view:${o.orderCode}` }]);
            });
            kbRows.push([{ text: "🏠 رجوع للرئيسية", callback_data: "back_main" }]);
            await sendTg("editMessageText", {
              chat_id: chatId,
              message_id: msgId,
              text: lines.join(NL),
              parse_mode: "Markdown",
              reply_markup: { inline_keyboard: kbRows }
            });
          }
        } else if (data.startsWith("ord_view:")) {
          const code = data.split(":")[1];
          const rawOrd = await env.STORE_KV.get(`order_${code}`);
          if (!rawOrd) {
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "❌ الطلب غير موجود", show_alert: true });
          } else {
            const o = JSON.parse(rawOrd);
            const detailLines = [
              `📦 **تفاصيل الطلب — \`${o.orderCode}\`**`,
              "",
              `📌 **الحالة:** ${orderStatusBadge(o)}`,
              (o.statusKey === "cancelled" && o.cancelReason) ? `📝 **سبب الإلغاء:** ${o.cancelReason}` : "",
              `💳 **وسيلة الدفع:** ${o.paymentMethod}`,
              `📱 **رقم المحوّل منه:** \`${o.senderPhone}\``,
              `💰 **الإجمالي:** ${o.totalEgp} ج ($${o.totalUsd})`,
              o.appliedPromo ? `🏷️ **بروموكود خصم:** \`${o.appliedPromo}\`` : "",
              o.cartSummary ? `🛒 **الباقات:**${NL}${o.cartSummary}` : "",
              `🌐 **IP:** \`${o.ip || "غير معروف"}\` (${o.location || ""})`
            ].filter(Boolean);
            await sendTg("editMessageText", {
              chat_id: chatId,
              message_id: msgId,
              text: detailLines.join(NL),
              parse_mode: "Markdown",
              reply_markup: orderManageKeyboard(o.orderCode)
            });
          }
        } else if (data.startsWith("ord_st:")) {
          const [, targetStatus, code] = data.split(":");
          const rawOrd = await env.STORE_KV.get(`order_${code}`);
          if (!rawOrd) {
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "❌ لم يتم العثور على الطلب", show_alert: true });
            return new Response("OK");
          }
          const ord = JSON.parse(rawOrd);
          if (targetStatus === "pending") {
            ord.statusKey = "pending";
            ord.status = "قيد المراجعة";
            ord.cancelReason = "";
            await env.STORE_KV.put(`order_${code}`, JSON.stringify(ord));
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `⏳ تم ضبط ${code} على: قيد المراجعة`, show_alert: true });
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: `⏳ تم تحديث حالة الطلب \`${code}\` إلى **قيد المراجعة** وحفظها في KV.`,
              parse_mode: "Markdown",
              reply_markup: orderManageKeyboard(code)
            });
          } else if (targetStatus === "completed") {
            ord.statusKey = "completed";
            ord.status = "مكتمل";
            ord.cancelReason = "";
            await env.STORE_KV.put(`order_${code}`, JSON.stringify(ord));
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `✅ تم ضبط ${code} على: مكتمل`, show_alert: true });
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: `✅ تم تحديث حالة الطلب \`${code}\` إلى **مكتمل** وحفظها في KV.`,
              parse_mode: "Markdown",
              reply_markup: orderManageKeyboard(code)
            });
          } else if (targetStatus === "cancelled") {
            await env.STORE_KV.put(`state_${chatId}`, `wait_cancel_reason:${code}`);
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `❌ اكتب سبب إلغاء الطلب ${code}` });
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: `❌ **إلغاء الطلب \`${code}\`**${NL}أرسل الآن سبب إلغاء الطلب ليتم حفظه فوراً في KV وظهوره للعميل عند الاستعلام:`,
              parse_mode: "Markdown"
            });
          }
        } else if (data === "show_stats") {
          const allCodes = Object.values(cfg.promoCodes || {});
          const usedCodesCount = allCodes.filter(p => isPromoUsedUp(p)).length;
          const activeCodesCount = allCodes.length - usedCodesCount;
          const gamesCount = Object.keys(cfg.gamesMeta || {}).length;
          let packagesCount = 0;
          Object.values(cfg.games || {}).forEach(arr => {
            if (Array.isArray(arr)) {
              packagesCount += arr.filter(x => x.type !== "header").length;
            }
          });
          const hotCount = (cfg.hotDeals && Array.isArray(cfg.hotDeals.items)) ? cfg.hotDeals.items.length : 0;

          const statsText = [
            "📊 **إحصائيات متجر Tahan Store السريعة**",
            "",
            `🟢 **حالة المتجر:** ${cfg.isOnline ? "أونلاين" : "أوفلاين"}`,
            `💵 **سعر الدولار:** ${cfg.usdRate} ج`,
            `🎮 **عدد الألعاب:** ${gamesCount} | **الباقات:** ${packagesCount}`,
            `🔥 **عروض/أكثر مبيعاً:** ${hotCount}`,
            `🎟️ **البروموكود:** إجمالي ${allCodes.length} (🟢 متاح: ${activeCodesCount} | 🔴 مستخدم/منتهي: ${usedCodesCount})`,
            `🚫 **عدد المحظورين:** ${cfg.bannedIps.length}`
          ].join(NL);

          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: statsText,
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [
                [{ text: "🔄 تحديث الإحصائيات", callback_data: "show_stats" }],
                [{ text: "🔙 رجوع للقائمة الرئيسية", callback_data: "back_main" }]
              ]
            }
          });
        } else if (data === "menu_hotdeals") {
          const hd = cfg.hotDeals;
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: [
              "🔥 **إدارة الأكثر مبيعاً وأحدث العروض**",
              `التبويب: ${hd.enabled ? "مفعل ✅" : "متوقف ❌"} | الشريط: ${hd.ribbonEnabled ? "مفعل ✅" : "متوقف ❌"}`,
              `الوسم الافتراضي: **${hd.defaultBadge}**`,
              `نص الشريط: _${hd.ribbonText}_`
            ].join(NL),
            parse_mode: "Markdown",
            reply_markup: hotDealsMenuKeyboard(cfg)
          });
        } else if (data === "toggle_hotdeals") {
          cfg.hotDeals.enabled = !cfg.hotDeals.enabled;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: hotDealsMenuKeyboard(cfg) });
        } else if (data === "toggle_hot_ribbon") {
          cfg.hotDeals.ribbonEnabled = !cfg.hotDeals.ribbonEnabled;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: hotDealsMenuKeyboard(cfg) });
        } else if (data === "ask_hot_ribbon_text") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_hot_ribbon_text");
          await sendTg("sendMessage", { chat_id: chatId, text: "✏️ أرسل النص الجديد لشريط الأكثر مبيعاً / العروض:" });
        } else if (data === "ask_hot_badge") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_hot_badge");
          await sendTg("sendMessage", { chat_id: chatId, text: "🏷️ أرسل وسم الأكثر مبيعاً/العروض الجديد (مثال: الأكثر مبيعاً 🔥 أو عرض خاص ⚡):" });
        } else if (data === "hot_add_custom") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_hot_custom");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["➕ أرسل العرض أو الباقة بالفاصلة:", "`الاسم عربي, الاسم انجليزي, السعر, الوسم (اختياري)`", "مثال:", "`660 شدة, 660 UC, 490, الأكثر مبيعاً 🔥`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("hot_edit_tag:")) {
          const idx = parseInt(data.split(":")[1]);
          await env.STORE_KV.put(`state_${chatId}`, `wait_hot_tag:${idx}`);
          await sendTg("sendMessage", { chat_id: chatId, text: "🏷️ أرسل الوسم الجديد لهذا العرض (مثال: الأكثر مبيعاً 🔥 أو أحدث عرض ✨):" });
        } else if (data.startsWith("hot_del:")) {
          const idx = parseInt(data.split(":")[1]);
          if (cfg.hotDeals.items[idx]) {
            cfg.hotDeals.items.splice(idx, 1);
            await saveConfig(env, cfg);
          }
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم حذف العرض ✅" });
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: hotDealsMenuKeyboard(cfg) });
        } else if (data === "toggle_online") {
          cfg.isOnline = !cfg.isOnline;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: mainAdminKeyboard(cfg) });
        } else if (data === "toggle_notify") {
          cfg.notifyVisitors = !cfg.notifyVisitors;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: mainAdminKeyboard(cfg) });
        } else if (data.startsWith("banip:") || data.startsWith("banip_")) {
          const ipToBan = data.replace(/^banip[:_]/, "").trim();
          if (ipToBan && ipToBan !== "Unknown" && !cfg.bannedIps.includes(ipToBan)) {
            cfg.bannedIps.push(ipToBan);
            await saveConfig(env, cfg);
          }
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `تم حظر ${ipToBan} نهائياً 🚫`, show_alert: true });
        } else if (data === "menu_bans") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: cfg.bannedIps.length ? ["🚫 **إدارة الحظر (IP Ban):**", "اضغط على أي IP لفك الحظر، أو أضف IP جديد:"].join(NL) : ["🚫 **إدارة الحظر (IP Ban):**", "لا يوجد محظورين حالياً."].join(NL),
            parse_mode: "Markdown",
            reply_markup: bansKeyboard(cfg)
          });
        } else if (data === "ask_manual_ban") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_manual_ban");
          await sendTg("sendMessage", { chat_id: chatId, text: "🚫 أرسل عنوان الـ IP الذي تريد حظره من الموقع:" });
        } else if (data.startsWith("unbanip:") || data.startsWith("unbanip_")) {
          const ipToUnban = data.replace(/^unbanip[:_]/, "").trim();
          cfg.bannedIps = cfg.bannedIps.filter(ip => ip !== ipToUnban);
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `تم فك الحظر عن ${ipToUnban} ✅` });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: cfg.bannedIps.length ? "🚫 **إدارة الحظر (IP Ban):**" : "✅ لا يوجد محظورين حالياً.",
            parse_mode: "Markdown",
            reply_markup: bansKeyboard(cfg)
          });
        } else if (data === "ask_usd") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_usd");
          await sendTg("sendMessage", { chat_id: chatId, text: [`💵 سعر الدولار الحالي: **${cfg.usdRate}**`, "أرسل السعر الجديد الآن:"].join(NL), parse_mode: "Markdown" });
        } else if (data === "ask_name") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_name");
          await sendTg("sendMessage", { chat_id: chatId, text: [`✏️ الاسم الحالي: **${cfg.name}**`, "أرسل الاسم الجديد:"].join(NL), parse_mode: "Markdown" });
        } else if (data === "ask_pin") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_pin");
          await sendTg("sendMessage", { chat_id: chatId, text: "🔐 أرسل رمز الحماية (PIN) الجديد:" });
        } else if (data === "ask_avatar") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_avatar");
          await sendTg("sendMessage", { chat_id: chatId, text: "🖼️ أرسل الصورة الجديدة الآن (أو رابط صورة مباشر):" });
        } else if (data === "menu_ticker") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["📢 **الشريط الإخباري المتحرك**", `الحالة: ${cfg.ticker.enabled ? "مفعل ✅" : "متوقف ❌"}`, "النص الحالي:", `_${cfg.ticker.text}_`].join(NL),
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
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["📢 **الشريط الإخباري المتحرك**", `الحالة: ${cfg.ticker.enabled ? "مفعل ✅" : "متوقف ❌"}`, "النص الحالي:", `_${cfg.ticker.text}_`].join(NL),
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
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🎡 **إدارة عجلة الحظ**", `الحالة: ${cfg.wheel.enabled ? "مفعلة ✅" : "متوقفة ❌"}`, "اضغط على أي جائزة لتعديلها أو احذفها:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: wheelMenuKeyboard(cfg)
          });
        } else if (data === "toggle_wheel") {
          cfg.wheel.enabled = !cfg.wheel.enabled;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: wheelMenuKeyboard(cfg) });
        } else if (data.startsWith("wdel:")) {
          const idx = parseInt(data.split(":")[1]);
          if (cfg.wheel.prizes.length <= 2) {
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "لازم يكون في جائزتين على الأقل!", show_alert: true });
            return new Response("OK");
          }
          cfg.wheel.prizes.splice(idx, 1);
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم حذف الجائزة ✅" });
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: wheelMenuKeyboard(cfg) });
        } else if (data.startsWith("wedit:")) {
          const idx = parseInt(data.split(":")[1]);
          await env.STORE_KV.put(`state_${chatId}`, `wait_wedit:${idx}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: [
              "✏️ أرسل تعديل الجائزة بالفاصلة:",
              "`الاسم على العجلة, نسبة الظهور, نسبة الخصم % (اختياري), رسالة للزبون (اختياري)`",
              "أمثلة:",
              "`خصم 50%, 15, 50, مبروك! كسبت خصم 50% على طلبك`",
              "`35 شدة هدية, 10, 0, مبروك! تواصل معنا لاستلام 35 شدة هدية`"
            ].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "wadd") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_wadd");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: [
              "➕ أرسل الجائزة الجديدة بالفاصلة:",
              "`الاسم على العجلة, نسبة الظهور, نسبة الخصم % (اختياري), رسالة للزبون (اختياري)`",
              "أمثلة:",
              "`خصم 50%, 15, 50, مبروك! كسبت خصم 50% على طلبك`",
              "`باقة مميزة, 10, 0, مبروك! لك هدية مميزة عند الشحن`"
            ].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "menu_promos") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🎟️ **إدارة أكواد الخصم (Promo Codes)**", "اضغط على أي كود لتغيير حالته، أو أنشئ كوداً / ولّد كوداً عشوائياً:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: promosMenuKeyboard(cfg)
          });
        } else if (data.startsWith("ptoggle:")) {
          const code = data.split(":")[1];
          if (cfg.promoCodes[code]) {
            const p = cfg.promoCodes[code];
            const maxUses = parseInt(p.maxUses) || 1;
            const nextUsed = !isPromoUsedUp(p);
            p.used = nextUsed;
            p.usesCount = nextUsed ? maxUses : 0;
            if (!nextUsed && isPromoExpired(p)) {
              p.expiresAt = Date.now() + 24 * 3600 * 1000;
            }
            await saveConfig(env, cfg);
            await sendTg("answerCallbackQuery", {
              callback_query_id: cb.id,
              text: nextUsed ? `تم تحديد ${code} كمستخدم 🔴` : `تم إعادة تفعيل ${code} 🟢`
            });
            await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: promosMenuKeyboard(cfg) });
          }
        } else if (data.startsWith("pdel:")) {
          const code = data.split(":")[1];
          delete cfg.promoCodes[code];
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `تم حذف الكود ${code} 🗑️` });
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: promosMenuKeyboard(cfg) });
        } else if (data === "padd") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_padd");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: [
              "➕ أرسل البروموكود الجديد بالفاصلة:",
              "`الكود, نسبة الخصم %, عدد مرات الاستخدام (اختياري), مدة الصلاحية بالساعات (اختياري)`",
              "مثال:",
              "`VIP20, 20, 1, 48`"
            ].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "pgen_random") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_pgen_random");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: [
              "🎲 أرسل نسبة الخصم وعدد الاستخدامات/الساعات بالفاصلة:",
              "`نسبة الخصم %, عدد مرات الاستخدام (اختياري), مدة الصلاحية بالساعات (اختياري)`",
              "مثال:",
              "`15, 1, 24`"
            ].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "menu_contest") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🏆 **المسابقة**", `الحالة: ${cfg.contest.enabled ? "مفعلة ✅" : "متوقفة ❌"}`, `العنوان: ${cfg.contest.title}`, `التفاصيل: ${cfg.contest.desc}`].join(NL),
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
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🏆 **المسابقة**", `الحالة: ${cfg.contest.enabled ? "مفعلة ✅" : "متوقفة ❌"}`].join(NL),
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
          await sendTg("sendMessage", { chat_id: chatId, text: ["🏆 أرسل عنوان المسابقة وتفاصيلها مفصولين بفاصلة ,", "مثال:", "مسابقة الجمعة, اشحن 660 شدة واكسب 60 مجاناً"].join(NL) });
        } else if (data === "menu_games") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🎮 **إدارة الألعاب والأسعار**", "اختر اللعبة لتعديلها أو أضف لعبة جديدة بالكامل:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: gamesMenuKeyboard(cfg)
          });
        } else if (data === "ask_game_image") {
          const gRows = Object.keys(cfg.gamesMeta || {}).map(gk => ([
            { text: `🖼️ صورة: ${cfg.gamesMeta[gk]?.ar || gk}`, callback_data: `setgimg:${gk}` }
          ]));
          gRows.push([{ text: "🔙 رجوع للألعاب", callback_data: "menu_games" }]);
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: "🖼️ **اختر اللعبة التي تريد تعيين أو تغيير صورتها في الموقع:**",
            parse_mode: "Markdown",
            reply_markup: { inline_keyboard: gRows }
          });
        } else if (data.startsWith("setgimg:")) {
          const gKey = data.split(":")[1];
          const gAr = cfg.gamesMeta[gKey]?.ar || gKey;
          await env.STORE_KV.put(`state_${chatId}`, `wait_game_img:${gKey}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: `🖼️ أرسل الآن صورة غلاف لعبة **${gAr}** (أرسل صورة مباشرة أو رابط صورة HTTPS):`,
            parse_mode: "Markdown"
          });
        } else if (data === "addnewgame") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_newgame");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["🎮 أرسل اسم اللعبة الجديدة بالعربي والإنجليزي مفصولين بفاصلة ,", "مثال:", "`فالورانت, valorant`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("gview:")) {
          const gKey = data.split(":")[1];
          const gTitle = cfg.gamesMeta[gKey]?.ar || gKey;
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: [`📦 **إدارة ${gTitle}**`, "يمكنك تعديل السعر أو الاسم أو الترتيب أو إضافة قسم/باقة:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: singleGameKeyboard(cfg, gKey)
          });
        } else if (data.startsWith("moveidx:")) {
          const [, gKey, idxStr, dir] = data.split(":");
          const idx = parseInt(idxStr);
          const arr = cfg.games[gKey] || [];
          const targetIdx = dir === "up" ? idx - 1 : idx + 1;
          if (arr[idx] && arr[targetIdx]) {
            const temp = arr[idx];
            arr[idx] = arr[targetIdx];
            arr[targetIdx] = temp;
            await saveConfig(env, cfg);
            await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: singleGameKeyboard(cfg, gKey) });
          }
        } else if (data.startsWith("markhot:")) {
          const [, gKey, idxStr] = data.split(":");
          const idx = parseInt(idxStr);
          const item = (cfg.games[gKey] || [])[idx];
          if (item && item.type !== "header") {
            const tag = cfg.hotDeals.defaultBadge || "الأكثر مبيعاً 🔥";
            item.badge = tag;
            const exists = cfg.hotDeals.items.some(h => h.name === item.name && h.gameKey === gKey);
            if (!exists) {
              cfg.hotDeals.items.push({
                id: "hot_" + Date.now(),
                gameKey: gKey,
                name: item.name,
                name_en: item.name_en || item.name,
                egp: item.egp,
                tag
              });
            }
            cfg.hotDeals.enabled = true;
            await saveConfig(env, cfg);
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `تمت إضافة (${item.name}) إلى الأكثر مبيعاً 🔥` });
            await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: singleGameKeyboard(cfg, gKey) });
          }
        } else if (data.startsWith("editname:")) {
          const [, gKey, idxStr] = data.split(":");
          await env.STORE_KV.put(`state_${chatId}`, `wait_nameidx:${gKey}:${idxStr}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["✏️ أرسل الاسم الجديد بالفاصلة:", "`الاسم بالعربي, الاسم بالإنجليزي`", "مثال:", "`325 شدة VIP, 325 UC VIP`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("editcat:")) {
          const [, gKey, idxStr] = data.split(":");
          await env.STORE_KV.put(`state_${chatId}`, `wait_catidx:${gKey}:${idxStr}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["✏️ أرسل اسم القسم الجديد بالفاصلة:", "`العنوان بالعربي, العنوان بالإنجليزي`", "مثال:", "`عروض الشحن السريع, Fast Offers`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("delidx:")) {
          const [, gKey, idxStr] = data.split(":");
          const idx = parseInt(idxStr);
          if (cfg.games[gKey] && cfg.games[gKey][idx]) {
            const removed = cfg.games[gKey].splice(idx, 1)[0];
            await saveConfig(env, cfg);
            await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: `تم حذف: ${removed.name || removed.title} ✅` });
            await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: singleGameKeyboard(cfg, gKey) });
          }
        } else if (data.startsWith("editidx:")) {
          const [, gKey, idxStr] = data.split(":");
          await env.STORE_KV.put(`state_${chatId}`, `wait_priceidx:${gKey}:${idxStr}`);
          await sendTg("sendMessage", { chat_id: chatId, text: "💰 أرسل السعر الجديد بالجنيه (رقم فقط):" });
        } else if (data.startsWith("additem:")) {
          const gKey = data.split(":")[1];
          await env.STORE_KV.put(`state_${chatId}`, `wait_newitem:${gKey}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["➕ أرسل الباقة الجديدة بالفاصلة:", "`الاسم بالعربي, الاسم بالإنجليزي, السعر بالجنيه`", "مثال:", "`120 نقطة, 120 VP, 115`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("addcat:")) {
          const gKey = data.split(":")[1];
          await env.STORE_KV.put(`state_${chatId}`, `wait_newcat:${gKey}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["📂 أرسل اسم الكاتيجوري (القسم) الجديد بالفاصلة:", "`عروض الشحن, Top-up Offers`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("delgame:")) {
          const gKey = data.split(":")[1];
          delete cfg.games[gKey];
          delete cfg.gamesMeta[gKey];
          await saveConfig(env, cfg);
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id, text: "تم حذف اللعبة بالكامل 🗑️" });
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: "🎮 **إدارة الألعاب والأسعار**",
            parse_mode: "Markdown",
            reply_markup: gamesMenuKeyboard(cfg)
          });
        }

        await sendTg("answerCallbackQuery", { callback_query_id: cb.id });
        return new Response("OK");
      }

      if (update.message) {
        const msg = update.message;
        const chatId = String(msg.chat.id);

        if (chatId !== ADMIN_ID) {
          const intruderName = msg.from?.first_name || "مجهول";
          const intruderUser = msg.from?.username ? `@${msg.from.username}` : "بدون يوزر";
          await sendTg("sendMessage", {
            chat_id: ADMIN_ID,
            text: ["⚠️ **تنبيه: شخص غريب حاول فتح البوت**", `👤 الاسم: ${intruderName} (${intruderUser})`, `🆔 ID: \`${chatId}\``, `💬 كتب: ${msg.text || "ميديا"}`].join(NL),
            parse_mode: "Markdown"
          });
          return new Response("OK");
        }

        const text = (msg.text || "").trim();
        const orderMatch = text.match(/^(?:\/order\s+)?(ORD-\d{4,})$/i);
        if (orderMatch) {
          const lookupCode = orderMatch[1].toUpperCase();
          const rawOrd = await env.STORE_KV.get(`order_${lookupCode}`);
          if (!rawOrd) {
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: `❌ لا يوجد طلب مسجل بالكود \`${lookupCode}\``,
              parse_mode: "Markdown"
            });
          } else {
            const ord = JSON.parse(rawOrd);
            const infoLines = [
              `📦 **بيانات الطلب — \`${ord.orderCode}\`**`,
              "",
              `📌 **الحالة:** ${ord.status || "قيد المراجعة"}`,
              `💳 **وسيلة الدفع:** ${ord.paymentMethod}`,
              `📱 **رقم المحوّل منه:** \`${ord.senderPhone}\``,
              `💰 **الإجمالي:** ${ord.totalEgp} ج ($${ord.totalUsd})`,
              ord.appliedPromo ? `🏷️ **بروموكود خصم:** \`${ord.appliedPromo}\`` : "",
              ord.cartSummary ? `🛒 **الباقات:**${NL}${ord.cartSummary}` : "",
              `🌐 **IP:** \`${ord.ip || "غير معروف"}\` (${ord.location || ""})`,
              `📱 **الجهاز:** ${ord.device || ""}`
            ].filter(Boolean);
            await sendTg("sendMessage", {
              chat_id: chatId,
              text: infoLines.join(NL),
              parse_mode: "Markdown"
            });
          }
          return new Response("OK");
        }
        if (text === "/start" || text === "/panel") {
          await env.STORE_KV.delete(`state_${chatId}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["⚙️ **لوحة تحكم متجر Tahan Store**", "اختر ما تريد تعديله:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: mainAdminKeyboard(cfg)
          });
          return new Response("OK");
        }

        const state = await env.STORE_KV.get(`state_${chatId}`);
        if (state) {
          if (state.startsWith("wait_cancel_reason:") && text) {
            const code = state.split(":")[1];
            const rawOrd = await env.STORE_KV.get(`order_${code}`);
            if (rawOrd) {
              const ord = JSON.parse(rawOrd);
              ord.statusKey = "cancelled";
              ord.status = "متكنسل";
              ord.cancelReason = text;
              await env.STORE_KV.put(`order_${code}`, JSON.stringify(ord));
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", {
                chat_id: chatId,
                text: [`❌ تم تحديث الطلب \`${code}\` إلى **متكنسل**`, `📝 السبب: ${text}`, "تم الحفظ في KV بنجاح."].join(NL),
                parse_mode: "Markdown",
                reply_markup: orderManageKeyboard(code)
              });
            } else {
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `❌ لم يتم العثور على الطلب \`${code}\``, parse_mode: "Markdown" });
            }
          } else 
          if (state === "wait_hot_ribbon_text" && text) {
            cfg.hotDeals.ribbonText = text;
            cfg.hotDeals.ribbonEnabled = true;
            await saveConfig(env, cfg);
            await env.STORE_KV.delete(`state_${chatId}`);
            await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تحديث شريط الأكثر مبيعاً / العروض!", reply_markup: hotDealsMenuKeyboard(cfg) });
          } else if (state === "wait_hot_badge" && text) {
            cfg.hotDeals.defaultBadge = text;
            await saveConfig(env, cfg);
            await env.STORE_KV.delete(`state_${chatId}`);
            await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تحديث الوسم إلى: ${text}`, reply_markup: hotDealsMenuKeyboard(cfg) });
          } else if (state === "wait_hot_custom") {
            const parts = splitFields(text);
            if (parts.length >= 3 && !isNaN(parseFloat(parts[2]))) {
              const tag = parts[3] || cfg.hotDeals.defaultBadge || "الأكثر مبيعاً 🔥";
              cfg.hotDeals.items.push({
                id: "hot_" + Date.now(),
                gameKey: "pubg",
                name: parts[0],
                name_en: parts[1],
                egp: parseFloat(parts[2]),
                tag
              });
              cfg.hotDeals.enabled = true;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة العرض: ${parts[0]} (${tag})`, reply_markup: hotDealsMenuKeyboard(cfg) });
            }
          } else if (state.startsWith("wait_hot_tag:")) {
            const idx = parseInt(state.split(":")[1]);
            if (text && cfg.hotDeals.items[idx]) {
              cfg.hotDeals.items[idx].tag = text;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تحديث وسم العرض إلى: ${text}`, reply_markup: hotDealsMenuKeyboard(cfg) });
            }
          } else if (state === "wait_manual_ban" && text) {
            if (!cfg.bannedIps.includes(text)) {
              cfg.bannedIps.push(text);
              await saveConfig(env, cfg);
            }
            await env.STORE_KV.delete(`state_${chatId}`);
            await sendTg("sendMessage", { chat_id: chatId, text: `🚫 تم حظر الـ IP بنجاح: \`${text}\``, parse_mode: "Markdown", reply_markup: mainAdminKeyboard(cfg) });
          } else if (state === "wait_usd" && !isNaN(parseFloat(text))) {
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
              const dataUrl = await tgFileToDataUrl(fileId);
              if (dataUrl) {
                cfg.avatar = dataUrl;
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم حفظ الصورة الشخصية وتحديثها في الموقع نهائياً!", reply_markup: mainAdminKeyboard(cfg) });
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
          } else if (state === "wait_contest_text") {
            const parts = splitFields(text);
            if (parts.length >= 2) {
              cfg.contest.title = parts[0];
              cfg.contest.desc = parts.slice(1).join(", ");
              cfg.contest.enabled = true;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم نشر المسابقة في الموقع!", reply_markup: mainAdminKeyboard(cfg) });
            }
          } else if (state.startsWith("wait_wedit:")) {
            const idx = parseInt(state.split(":")[1]);
            const parts = splitFields(text);
            if (parts.length >= 2 && cfg.wheel.prizes[idx]) {
              cfg.wheel.prizes[idx] = buildWheelPrizeObj(parts);
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تعديل جائزة العجلة والخصم/الرسالة!", reply_markup: wheelMenuKeyboard(cfg) });
            }
          } else if (state === "wait_wadd") {
            const parts = splitFields(text);
            if (parts.length >= 2) {
              cfg.wheel.prizes.push(buildWheelPrizeObj(parts));
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تمت إضافة الجائزة للعجلة!", reply_markup: wheelMenuKeyboard(cfg) });
            }
          } else if (state === "wait_padd") {
            const parts = splitFields(text);
            if (parts.length >= 2) {
              const code = parts[0].toUpperCase();
              const pct = parseInt(parts[1]) || 0;
              const maxUses = parseInt(parts[2]) || 1;
              const hours = parseFloat(parts[3]) || 0;
              cfg.promoCodes[code] = {
                prize: `خصم ${pct}%`,
                discountPercent: pct,
                maxUses,
                usesCount: 0,
                expiresAt: hours > 0 ? Date.now() + hours * 3600 * 1000 : null,
                used: false,
                createdAt: Date.now()
              };
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم إنشاء البروموكود: \`${code}\` (خصم ${pct}%)`, parse_mode: "Markdown", reply_markup: promosMenuKeyboard(cfg) });
            }
          } else if (state === "wait_pgen_random") {
            const parts = splitFields(text);
            if (parts.length >= 1 && !isNaN(parseInt(parts[0]))) {
              const pct = parseInt(parts[0]) || 0;
              const maxUses = parseInt(parts[1]) || 1;
              const hours = parseFloat(parts[2]) || 0;
              const code = "TAHAN-" + Math.floor(1000 + Math.random() * 9000);
              cfg.promoCodes[code] = {
                prize: `خصم ${pct}%`,
                discountPercent: pct,
                maxUses,
                usesCount: 0,
                expiresAt: hours > 0 ? Date.now() + hours * 3600 * 1000 : null,
                used: false,
                createdAt: Date.now()
              };
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `🎲 تم توليد الكود العشوائي: \`${code}\` (خصم ${pct}%)`, parse_mode: "Markdown", reply_markup: promosMenuKeyboard(cfg) });
            }
          } else if (state.startsWith("wait_game_img:")) {
            const gKey = state.split(":")[1];
            if (cfg.gamesMeta[gKey]) {
              if (msg.photo) {
                const fileId = msg.photo[msg.photo.length - 1].file_id;
                const dataUrl = await tgFileToDataUrl(fileId);
                if (dataUrl) {
                  cfg.gamesMeta[gKey].image = dataUrl;
                  await saveConfig(env, cfg);
                  await env.STORE_KV.delete(`state_${chatId}`);
                  await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم حفظ صورة لعبة **${cfg.gamesMeta[gKey].ar}** وتحديثها في الموقع نهائياً!`, parse_mode: "Markdown", reply_markup: gamesMenuKeyboard(cfg) });
                }
              } else if (text.startsWith("http")) {
                cfg.gamesMeta[gKey].image = text;
                await saveConfig(env, cfg);
                await env.STORE_KV.delete(`state_${chatId}`);
                await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تحديث رابط صورة لعبة **${cfg.gamesMeta[gKey].ar}** بنجاح!`, parse_mode: "Markdown", reply_markup: gamesMenuKeyboard(cfg) });
              }
            }
          } else if (state === "wait_newgame") {
            const parts = splitFields(text);
            if (parts.length >= 2) {
              const arName = parts[0];
              const enName = parts[1];
              const gKey = "game" + Date.now();
              cfg.gamesMeta[gKey] = { ar: arName, en: enName };
              cfg.games[gKey] = [
                { id: "h_" + Date.now(), type: "header", title: `أسعار ${arName}`, title_en: `${enName} Prices` }
              ];
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة لعبة **${arName}** بنجاح!`, parse_mode: "Markdown", reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          } else if (state.startsWith("wait_priceidx:")) {
            const [, gKey, idxStr] = state.split(":");
            const idx = parseInt(idxStr);
            const newPrice = parseFloat(text);
            if (!isNaN(newPrice) && cfg.games[gKey] && cfg.games[gKey][idx]) {
              cfg.games[gKey][idx].egp = newPrice;
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تعديل السعر إلى ${newPrice} ج`, reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          } else if (state.startsWith("wait_nameidx:")) {
            const [, gKey, idxStr] = state.split(":");
            const idx = parseInt(idxStr);
            const parts = splitFields(text);
            if (parts.length >= 1 && cfg.games[gKey] && cfg.games[gKey][idx]) {
              cfg.games[gKey][idx].name = parts[0];
              if (parts[1]) cfg.games[gKey][idx].name_en = parts[1];
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تعديل الاسم إلى: ${parts[0]}`, reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          } else if (state.startsWith("wait_catidx:")) {
            const [, gKey, idxStr] = state.split(":");
            const idx = parseInt(idxStr);
            const parts = splitFields(text);
            if (parts.length >= 1 && cfg.games[gKey] && cfg.games[gKey][idx]) {
              cfg.games[gKey][idx].title = parts[0];
              if (parts[1]) cfg.games[gKey][idx].title_en = parts[1];
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم تعديل اسم القسم إلى: ${parts[0]}`, reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          } else if (state.startsWith("wait_newitem:")) {
            const gKey = state.split(":")[1];
            const parts = splitFields(text);
            if (parts.length >= 3 && !isNaN(parseFloat(parts[2]))) {
              cfg.games[gKey].push({
                id: "item" + Date.now(),
                name: parts[0],
                name_en: parts[1],
                egp: parseFloat(parts[2])
              });
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة الباقة: ${parts[0]}`, reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          } else if (state.startsWith("wait_newcat:")) {
            const gKey = state.split(":")[1];
            const parts = splitFields(text);
            if (parts.length >= 2) {
              cfg.games[gKey].push({
                id: "cat" + Date.now(),
                type: "header",
                title: parts[0],
                title_en: parts[1]
              });
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة القسم: ${parts[0]}`, reply_markup: singleGameKeyboard(cfg, gKey) });
            }
          }
        }
      }

      return new Response("OK");
    }

    return env.ASSETS.fetch(request);
  }
};
