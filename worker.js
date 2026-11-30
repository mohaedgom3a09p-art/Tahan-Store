const BOT_TOKEN = "8812418657:AAGUcaCZT3pVeoC3mQUaGlgZcPo35Oyhyh8";
const ADMIN_ID = "5180158812";
const TG_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
const NL = String.fromCharCode(10);

const DEFAULT_CONFIG = {
  pin: "1234",
  name: "Hassan El-Tahan",
  avatar: "me.jpeg",
  isOnline: true,
  usdRate: 50.0,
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
  wheel: {
    enabled: false,
    cooldownHours: 24,
    prizes: [
      { label: "خصم 5%", chance: 25, discountPercent: 5, isWin: true },
      { label: "حظ أوفر", chance: 40, discountPercent: 0, isWin: false },
      { label: "خصم 10%", chance: 15, discountPercent: 10, isWin: true },
      { label: "10 شدات هدية", chance: 5, discountPercent: 0, isWin: true },
      { label: "خصم 15%", chance: 10, discountPercent: 15, isWin: true },
      { label: "جائزة كبرى", chance: 5, discountPercent: 20, isWin: true }
    ]
  },
  gamesMeta: {
    pubg: { ar: "ببجي (PUBG)", en: "PUBG Mobile" },
    freefire: { ar: "فري فاير (Free Fire)", en: "Free Fire" },
    tiktok: { ar: "تيك توك (TikTok)", en: "TikTok" },
    efootball: { ar: "بيس (eFootball)", en: "eFootball" },
    roblox: { ar: "روبوكس (Roblox)", en: "Roblox" }
  },
  games: {
    pubg: [
      { id: 'h_p1', type: 'header', title: 'أسعار PUBG ID', title_en: 'PUBG Mobile ID Prices' },
      { id: 'p35', name: '35 شدة', name_en: '35 UC', egp: 35 },
      { id: 'p60', name: '60 شدة', name_en: '60 UC', egp: 60 },
      { id: 'p325', name: '325 شدة', name_en: '325 UC', egp: 250 },
      { id: 'p385', name: '385 شدة', name_en: '385 UC', egp: 310 },
      { id: 'p660', name: '660 شدة', name_en: '660 UC', egp: 490 },
      { id: 'p720', name: '720 شدة', name_en: '720 UC', egp: 540 },
      { id: 'p1800', name: '1800 شدة', name_en: '1800 UC', egp: 1200 },
      { id: 'p3850', name: '3850 شدة', name_en: '3850 UC', egp: 2400 },
      { id: 'p8100', name: '8100 شدة', name_en: '8100 UC', egp: 4500 },
      { id: 'p16200', name: '16200 شدة', name_en: '16200 UC', egp: 9000 },
      { id: 'h_p2', type: 'header', title: 'أسعار PUBG QR', title_en: 'PUBG Mobile QR Prices' },
      { id: 'pq60', name: '60 شدة (QR)', name_en: '60 UC (QR)', egp: 60 },
      { id: 'pq230', name: '230 شدة (QR)', name_en: '230 UC (QR)', egp: 230 },
      { id: 'pq385', name: '385 شدة (QR)', name_en: '385 UC (QR)', egp: 290 },
      { id: 'pq650', name: '650 شدة (QR)', name_en: '650 UC (QR)', egp: 450 },
      { id: 'pq710', name: '710 شدة (QR)', name_en: '710 UC (QR)', egp: 500 },
      { id: 'pq1100', name: '1100 شدة (QR)', name_en: '1100 UC (QR)', egp: 1100 },
      { id: 'pq2150', name: '2150 شدة (QR)', name_en: '2150 UC (QR)', egp: 2150 },
      { id: 'pq4300', name: '4300 شدة (QR)', name_en: '4300 UC (QR)', egp: 4300 },
      { id: 'pq16200', name: '16200 شدة (QR)', name_en: '16200 UC (QR)', egp: 8500 },
      { id: 'h_p3', type: 'header', title: 'عروض الازدهار والاشتراكات', title_en: 'Subscriptions & Passes' },
      { id: 'psub1', name: 'الانضمام الأول', name_en: 'First Join', egp: 60 },
      { id: 'psub2', name: 'الانضمام الثاني', name_en: 'Second Join', egp: 160 },
      { id: 'psub3', name: 'الانضمام الثالث', name_en: 'Third Join', egp: 255 },
      { id: 'pprm', name: 'برايم عادي', name_en: 'Prime', egp: 70 },
      { id: 'pprmplus', name: 'برايم بلس', name_en: 'Prime Plus', egp: 480 }
    ],
    freefire: [
      { id: 'h_ff1', type: 'header', title: 'أسعار شحن Free Fire بالأيدي (ID)', title_en: 'Free Fire ID Top-up' },
      { id: 'ff110', name: '110 جوهرة', name_en: '110 Diamonds', egp: 60 },
      { id: 'ff231', name: '231 جوهرة', name_en: '231 Diamonds', egp: 120 },
      { id: 'ff341', name: '341 جوهرة', name_en: '341 Diamonds', egp: 165 },
      { id: 'ff462', name: '462 جوهرة', name_en: '462 Diamonds', egp: 220 },
      { id: 'ff583', name: '583 جوهرة', name_en: '583 Diamonds', egp: 275 },
      { id: 'ff1045', name: '1045 جوهرة', name_en: '1045 Diamonds', egp: 470 },
      { id: 'ff1188', name: '1188 جوهرة', name_en: '1188 Diamonds', egp: 530 },
      { id: 'ff2002', name: '2002 جوهرة', name_en: '2002 Diamonds', egp: 900 },
      { id: 'ff3003', name: '3003 جوهرة', name_en: '3003 Diamonds', egp: 1300 },
      { id: 'ff4070', name: '4070 جوهرة', name_en: '4070 Diamonds', egp: 1800 },
      { id: 'ff5071', name: '5071 جوهرة', name_en: '5071 Diamonds', egp: 2450 },
      { id: 'ff10021', name: '10021 جوهرة', name_en: '10021 Diamonds', egp: 4300 },
      { id: 'h_ff2', type: 'header', title: 'أسعار فري فاير (حساب)', title_en: 'Free Fire Account Login' },
      { id: 'ffacc110', name: '110 جوهرة (حساب)', name_en: '110 Diamonds (Login)', egp: 60 },
      { id: 'ffacc310', name: '310 جوهرة (حساب)', name_en: '310 Diamonds (Login)', egp: 145 },
      { id: 'ffacc520', name: '520 جوهرة (حساب)', name_en: '520 Diamonds (Login)', egp: 210 },
      { id: 'ffacc1060', name: '1060 جوهرة (حساب)', name_en: '1060 Diamonds (Login)', egp: 380 },
      { id: 'ffacc2180', name: '2180 جوهرة (حساب)', name_en: '2180 Diamonds (Login)', egp: 750 },
      { id: 'ffacc3240', name: '3240 جوهرة (حساب)', name_en: '3240 Diamonds (Login)', egp: 1130 },
      { id: 'ffacc5600', name: '5600 جوهرة (حساب)', name_en: '5600 Diamonds (Login)', egp: 1800 },
      { id: 'ffacc11200', name: '11200 جوهرة (حساب)', name_en: '11200 Diamonds (Login)', egp: 3550 },
      { id: 'h_ff3', type: 'header', title: 'العضويات والعروض الخاصة', title_en: 'Memberships & Special Drops' },
      { id: 'ffw', name: 'العضوية الأسبوعية +100', name_en: 'Weekly Membership +100', egp: 125 },
      { id: 'ffm', name: 'العضوية الشهرية +500', name_en: 'Monthly Membership +500', egp: 530 },
      { id: 'ffwacc', name: 'أسبوعي (حساب) +100', name_en: 'Weekly (Login) +100', egp: 85 },
      { id: 'ffmacc', name: 'شهري (حساب) +500', name_en: 'Monthly (Login) +500', egp: 380 },
      { id: 'ffdr1', name: 'دروب 1', name_en: 'Airdrop Tier 1', egp: 50 },
      { id: 'ffdr2', name: 'دروب 2', name_en: 'Airdrop Tier 2', egp: 100 },
      { id: 'fflvl', name: 'باقة المستوى (ID)', name_en: 'Level Up Pass (ID)', egp: 200 }
    ],
    tiktok: [
      { id: 'h_tt1', type: 'header', title: 'أسعار عملات TikTok', title_en: 'TikTok Coins Rates' },
      { id: 'tt70', name: '70 عملة', name_en: '70 Coins', egp: 60 },
      { id: 'tt200', name: '200 عملة', name_en: '200 Coins', egp: 140 },
      { id: 'tt350', name: '350 عملة', name_en: '350 Coins', egp: 230 },
      { id: 'tt500', name: '500 عملة', name_en: '500 Coins', egp: 300 },
      { id: 'tt700', name: '700 عملة', name_en: '700 Coins', egp: 440 },
      { id: 'tt1000', name: '1000 عملة', name_en: '1000 Coins', egp: 580 },
      { id: 'tt2000', name: '2000 عملة', name_en: '2000 Coins', egp: 1150 },
      { id: 'tt3000', name: '3000 عملة', name_en: '3000 Coins', egp: 1730 },
      { id: 'tt5000', name: '5000 عملة', name_en: '5000 Coins', egp: 2900 }
    ],
    efootball: [
      { id: 'h_ef1', type: 'header', title: 'أسعار كوينز eFootball', title_en: 'eFootball Coins Rates' },
      { id: 'ef130', name: '130 كوين', name_en: '130 Coins', egp: 70 },
      { id: 'ef300', name: '300 كوين', name_en: '300 Coins', egp: 150 },
      { id: 'ef550', name: '550 كوين', name_en: '550 Coins', egp: 250 },
      { id: 'ef750', name: '750 كوين', name_en: '750 Coins', egp: 340 },
      { id: 'ef1040', name: '1040 كوين', name_en: '1040 Coins', egp: 450 },
      { id: 'ef2130', name: '2130 كوين', name_en: '2130 Coins', egp: 890 },
      { id: 'ef3250', name: '3250 كوين', name_en: '3250 Coins', egp: 1300 },
      { id: 'ef5700', name: '5700 كوين', name_en: '5700 Coins', egp: 2150 },
      { id: 'ef12800', name: '12800 كوين', name_en: '12800 Coins', egp: 4300 }
    ],
    roblox: [
      { id: 'h_rb1', type: 'header', title: 'أسعار روبوكس Roblox', title_en: 'Roblox Robux Rates' },
      { id: 'rb80', name: '80 روبوكس', name_en: '80 Robux', egp: 60 },
      { id: 'rb160', name: '160 روبوكس', name_en: '160 Robux', egp: 120 },
      { id: 'rb400', name: '400 روبوكس', name_en: '400 Robux', egp: 240 },
      { id: 'rb800', name: '800 روبوكس', name_en: '800 Robux', egp: 480 },
      { id: 'rb1600', name: '1600 روبوكس', name_en: '1600 Robux', egp: 940 },
      { id: 'rb2400', name: '2400 روبوكس', name_en: '2400 Robux', egp: 1420 },
      { id: 'rb3200', name: '3200 روبوكس', name_en: '3200 Robux', egp: 1850 }
    ]
  }
};

async function getConfig(env) {
  let raw = await env.STORE_KV.get("site_config");
  if (!raw) {
    await env.STORE_KV.put("site_config", JSON.stringify(DEFAULT_CONFIG));
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.bannedIps)) parsed.bannedIps = [];
  if (typeof parsed.notifyVisitors !== "boolean") parsed.notifyVisitors = true;
  if (!parsed.promoCodes || typeof parsed.promoCodes !== "object") parsed.promoCodes = {};
  if (!parsed.gamesMeta || typeof parsed.gamesMeta !== "object") parsed.gamesMeta = DEFAULT_CONFIG.gamesMeta;
  if (!parsed.games || Object.keys(parsed.games).length === 0) {
    parsed.games = DEFAULT_CONFIG.games;
  }
  return parsed;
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

function parseDevice(ua) {
  if (!ua) return "غير معروف";
  let os = "جهاز غير معروف";
  if (/Android/i.test(ua)) {
    const modelMatch = ua.match(/Android[^;]+;\s*([^)]+)\)/i);
    os = modelMatch ? `Android (${modelMatch[1].split('Build')[0].trim()}) 📱` : "Android 📱";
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

function mainAdminKeyboard(cfg) {
  const promoCount = Object.keys(cfg.promoCodes || {}).length;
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
        { text: `🎟️ البروموكود (${promoCount})`, callback_data: "menu_promos" }
      ],
      [
        { text: cfg.contest.enabled ? "🏆 المسابقة: مفعلة" : "🏆 المسابقة: متوقفة", callback_data: "menu_contest" },
        { text: "🎮 الألعاب والأسعار", callback_data: "menu_games" }
      ],
      [
        { text: cfg.notifyVisitors ? "👁️ إشعار الزوار: مفعل" : "👁️ إشعار الزوار: متوقف", callback_data: "toggle_notify" },
        { text: `🚫 الحظر (${cfg.bannedIps.length})`, callback_data: "menu_bans" }
      ]
    ]
  };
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
  rows.push([{ text: "➕ إضافة لعبة جديدة بالكامل", callback_data: "addnewgame" }]);
  rows.push([{ text: "🔙 رجوع للقائمة الرئيسية", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function singleGameKeyboard(cfg, gKey) {
  const list = cfg.games[gKey] || [];
  const rows = [];
  list.forEach((item, idx) => {
    if (item.type === 'header') {
      rows.push([
        { text: `📂 [قسم] ${item.title}`, callback_data: `noop` },
        { text: "🗑️ حذف القسم", callback_data: `delidx:${gKey}:${idx}` }
      ]);
    } else {
      rows.push([
        { text: `${item.name} — ${item.egp} ج`, callback_data: `editidx:${gKey}:${idx}` },
        { text: "🗑️", callback_data: `delidx:${gKey}:${idx}` }
      ]);
    }
  });
  rows.push([
    { text: "➕ إضافة باقة/سعر", callback_data: `additem:${gKey}` },
    { text: "📂 إضافة كاتيجوري (قسم)", callback_data: `addcat:${gKey}` }
  ]);
  rows.push([{ text: "🗑️ حذف اللعبة بالكامل", callback_data: `delgame:${gKey}` }]);
  rows.push([{ text: "🔙 رجوع للألعاب", callback_data: "menu_games" }]);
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
    const statusLabel = info.used ? "🔴 مستخدم (اضغط لإتاحته)" : "🟢 متاح (اضغط لجعله مستخدماً)";
    const pctText = info.discountPercent ? ` | خصم ${info.discountPercent}%` : "";
    return [
      { text: `${code} (${info.prize}${pctText}) — ${statusLabel}`, callback_data: `ptoggle:${code}` },
      { text: "🗑️", callback_data: `pdel:${code}` }
    ];
  });
  rows.push([{ text: "➕ إنشاء بروموكود جديد", callback_data: "padd" }]);
  rows.push([{ text: "🔙 رجوع", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

function bansKeyboard(cfg) {
  const rows = cfg.bannedIps.map(ip => ([{ text: `🔓 فك الحظر: ${ip}`, callback_data: `unbanip:${ip}` }]));
  rows.push([{ text: "➕ حظر IP يدوياً (Ban)", callback_data: "ask_manual_ban" }]);
  rows.push([{ text: "🔙 رجوع", callback_data: "back_main" }]);
  return { inline_keyboard: rows };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const clientIp = request.headers.get("CF-Connecting-IP") || "Unknown";
    const cf = request.cf || {};
    const country = cf.country || "غير معروف";
    const city = cf.city || "غير معروفة";
    const isp = cf.asOrganization || "غير معروف";
    const ua = request.headers.get("User-Agent") || "";
    const deviceInfo = parseDevice(ua);

    const cfg = await getConfig(env);

    if (cfg.bannedIps.includes(clientIp) && url.pathname !== "/api/webhook" && url.pathname !== "/api/setup") {
      return new Response(
        `<html dir="rtl"><body style="background:#080a1f;color:#f87171;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;"><div><h1>🚫 تم حظرك من دخول الموقع</h1><p style="color:#94a3b8;">تم تقييد وصول هذا الجهاز من قبل الإدارة.</p></div></body></html>`,
        { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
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
          await env.STORE_KV.put(visitKey, "1", { expirationTtl: 180 });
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

    if (url.pathname === "/api/wheel-win" && request.method === "POST") {
      try {
        const body = await request.json();
        const prize = (body.prize || "").trim();
        if (!prize || /حظ\s*[أا]وفر|luck|lose|empty/i.test(prize)) {
          return new Response(JSON.stringify({ ok: false, reason: "no_prize" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        let discountPercent = parseInt(body.discountPercent) || 0;
        if (!discountPercent) {
          const pctMatch = prize.match(/(\d+)\s*%/);
          if (pctMatch) discountPercent = parseInt(pctMatch[1]) || 0;
        }
        const code = "TAHAN-" + Math.floor(1000 + Math.random() * 9000);

        cfg.promoCodes[code] = {
          prize,
          discountPercent,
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

        return new Response(JSON.stringify({ ok: true, code, prize, discountPercent }), {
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
        if (promo.used) {
          return new Response(JSON.stringify({ ok: false, status: "used", message: "هذا البروموكود مستخدم من قبل!" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        }

        return new Response(JSON.stringify({
          ok: true,
          status: "valid",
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

        const waLink = phoneDigits.startsWith("01") ? `https://wa.me/2${phoneDigits}` : `https://wa.me/${phoneDigits}`;
        const supMsg = [
          "📩 **استفسار جديد من داخل الموقع**",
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
              [{ text: "💬 مراسلته واتساب فوراً", url: waLink }],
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
        const data = cb.data;

        if (data === "noop") {
          await sendTg("answerCallbackQuery", { callback_query_id: cb.id });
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
        } else if (data === "toggle_online") {
          cfg.isOnline = !cfg.isOnline;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: mainAdminKeyboard(cfg) });
        } else if (data === "toggle_notify") {
          cfg.notifyVisitors = !cfg.notifyVisitors;
          await saveConfig(env, cfg);
          await sendTg("editMessageReplyMarkup", { chat_id: chatId, message_id: msgId, reply_markup: mainAdminKeyboard(cfg) });
        } else if (data.startsWith("banip:")) {
          const ipToBan = data.replace("banip:", "");
          if (!cfg.bannedIps.includes(ipToBan)) {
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
        } else if (data.startsWith("unbanip:")) {
          const ipToUnban = data.replace("unbanip:", "");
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
            text: ["✏️ أرسل تعديل الجائزة بالصيغة:", "`الاسم | نسبة الظهور | نسبة الخصم %`", "مثال:", "`خصم 10% | 20 | 10`", "*(لو كتبت حظ أوفر مش هيطلع بروموكود)*"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "wadd") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_wadd");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["➕ أرسل الجائزة الجديدة بالصيغة:", "`الاسم | نسبة الظهور | نسبة الخصم %`", "مثال:", "`خصم 15% | 15 | 15`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data === "menu_promos") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🎟️ **إدارة أكواد الخصم (Promo Codes)**", "اضغط على أي كود لتغيير حالته بين (🟢 متاح) و (🔴 مستخدم):"].join(NL),
            parse_mode: "Markdown",
            reply_markup: promosMenuKeyboard(cfg)
          });
        } else if (data.startsWith("ptoggle:")) {
          const code = data.split(":")[1];
          if (cfg.promoCodes[code]) {
            cfg.promoCodes[code].used = !cfg.promoCodes[code].used;
            await saveConfig(env, cfg);
            await sendTg("answerCallbackQuery", {
              callback_query_id: cb.id,
              text: cfg.promoCodes[code].used ? `تم تحديد ${code} كمستخدم 🔴` : `تم إعادة تفعيل ${code} 🟢`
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
            text: ["➕ أرسل البروموكود الجديد بالصيغة:", "`الكود | وصف الجائزة | نسبة الخصم %`", "مثال:", "`VIP20 | خصم 20% خاص | 20`"].join(NL),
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
          await sendTg("sendMessage", { chat_id: chatId, text: ["🏆 أرسل عنوان المسابقة وتفاصيلها مفصولين بعلامة |", "مثال:", "مسابقة الجمعة | اشحن 660 شدة واكسب 60 مجاناً"].join(NL) });
        } else if (data === "menu_games") {
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: ["🎮 **إدارة الألعاب والأسعار**", "اختر اللعبة لتعديلها أو أضف لعبة جديدة بالكامل:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: gamesMenuKeyboard(cfg)
          });
        } else if (data === "addnewgame") {
          await env.STORE_KV.put(`state_${chatId}`, "wait_newgame");
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["🎮 أرسل اسم اللعبة الجديدة بالعربي والإنجليزي مفصولين بـ `|`", "مثال:", "`فالورانت | Valorant`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("gview:")) {
          const gKey = data.split(":")[1];
          const gTitle = cfg.gamesMeta[gKey]?.ar || gKey;
          await sendTg("editMessageText", {
            chat_id: chatId,
            message_id: msgId,
            text: [`📦 **إدارة ${gTitle}**`, "اضغط على أي باقة لتعديل سعرها، أو احذفها، أو أضف قسم/باقة جديدة:"].join(NL),
            parse_mode: "Markdown",
            reply_markup: singleGameKeyboard(cfg, gKey)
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
            text: ["➕ أرسل الباقة الجديدة بالصيغة:", "`الاسم بالعربي | الاسم بالإنجليزي | السعر بالجنيه`", "مثال:", "`120 شدة | 120 UC | 115`"].join(NL),
            parse_mode: "Markdown"
          });
        } else if (data.startsWith("addcat:")) {
          const gKey = data.split(":")[1];
          await env.STORE_KV.put(`state_${chatId}`, `wait_newcat:${gKey}`);
          await sendTg("sendMessage", {
            chat_id: chatId,
            text: ["📂 أرسل اسم الكاتيجوري (القسم) الجديد بالعربي والإنجليزي:", "مثال:", "`عروض الشحن السريع | Fast Top-Up Offers`"].join(NL),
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
          if (state === "wait_manual_ban" && text) {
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
          } else if (state.startsWith("wait_wedit:")) {
            const idx = parseInt(state.split(":")[1]);
            const parts = text.split("|").map(s => s.trim());
            if (parts.length >= 2 && cfg.wheel.prizes[idx]) {
              const isLose = /حظ\s*[أا]وفر|luck|lose|empty/i.test(parts[0]);
              cfg.wheel.prizes[idx] = {
                label: parts[0],
                chance: parseInt(parts[1]) || 10,
                discountPercent: isLose ? 0 : (parseInt(parts[2]) || 0),
                isWin: !isLose
              };
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تم تعديل جائزة العجلة!", reply_markup: wheelMenuKeyboard(cfg) });
            }
          } else if (state === "wait_wadd") {
            const parts = text.split("|").map(s => s.trim());
            if (parts.length >= 2) {
              const isLose = /حظ\s*[أا]وفر|luck|lose|empty/i.test(parts[0]);
              cfg.wheel.prizes.push({
                label: parts[0],
                chance: parseInt(parts[1]) || 10,
                discountPercent: isLose ? 0 : (parseInt(parts[2]) || 0),
                isWin: !isLose
              });
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: "✅ تمت إضافة الجائزة للعجلة!", reply_markup: wheelMenuKeyboard(cfg) });
            }
          } else if (state === "wait_padd") {
            const parts = text.split("|").map(s => s.trim());
            if (parts.length >= 2) {
              const code = parts[0].toUpperCase();
              cfg.promoCodes[code] = {
                prize: parts[1],
                discountPercent: parseInt(parts[2]) || 0,
                used: false,
                createdAt: Date.now()
              };
              await saveConfig(env, cfg);
              await env.STORE_KV.delete(`state_${chatId}`);
              await sendTg("sendMessage", { chat_id: chatId, text: `✅ تم إنشاء البروموكود: \`${code}\``, parse_mode: "Markdown", reply_markup: promosMenuKeyboard(cfg) });
            }
          } else if (state === "wait_newgame" && text.includes("|")) {
            const [arName, enName] = text.split("|").map(s => s.trim());
            const gKey = "game" + Date.now();
            cfg.gamesMeta[gKey] = { ar: arName, en: enName };
            cfg.games[gKey] = [
              { id: "h_" + Date.now(), type: "header", title: `أسعار ${arName}`, title_en: `${enName} Prices` }
            ];
            await saveConfig(env, cfg);
            await env.STORE_KV.delete(`state_${chatId}`);
            await sendTg("sendMessage", { chat_id: chatId, text: `✅ تمت إضافة لعبة **${arName}** بنجاح!`, parse_mode: "Markdown", reply_markup: singleGameKeyboard(cfg, gKey) });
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
          } else if (state.startsWith("wait_newitem:")) {
            const gKey = state.split(":")[1];
            const parts = text.split("|").map(s => s.trim());
            if (parts.length === 3 && !isNaN(parseFloat(parts[2]))) {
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
            const parts = text.split("|").map(s => s.trim());
            if (parts.length === 2) {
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
