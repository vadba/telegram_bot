import 'dotenv/config';
import { Telegraf, Context } from 'telegraf';

// ── Env-змінні з типами ────────────────────────────
const BOT_TOKEN = process.env.BOT_TOKEN;
const SITE_URL = process.env.SITE_URL;
const API_URL = process.env.API_URL;

if (!BOT_TOKEN) throw new Error('BOT_TOKEN не задано у .env');
if (!SITE_URL) throw new Error('SITE_URL не задано у .env');
if (!API_URL) throw new Error('API_URL не задано у .env');

// ── Бот ───────────────────────────────────────────
const bot = new Telegraf<Context>(BOT_TOKEN);

bot.start((ctx) => ctx.reply('Привіт! Я слідкую за сайтом vga.onrender.com 🟢'));

bot.command('ping', async (ctx) => {
  try {
    const start = Date.now();
    await fetch(SITE_URL);
    await ctx.reply(`☘ Сайт живий! (${Date.now() - start}ms)`);
  } catch {
    await ctx.reply('❗ Сайт не відповідає');
  }
});

bot.command('status', async (ctx) => {
  try {
    const res = await fetch(`${SITE_URL}health`);
    const json = (await res.json()) as { time?: string };
    await ctx.reply(`☘ Статус: OK\n🕐 ${json.time ?? '—'}`);
  } catch {
    await ctx.reply('⚠️ /health не відповів');
  }
});

// ── Keep-alive ────────────────────────────────────
const PING_INTERVAL_MS = 10 * 60 * 1000;

async function keepAlive(): Promise<void> {
  try {
    const start = Date.now();

    const [siteRes, apiRes] = await Promise.all([
      fetch(`${SITE_URL}?_=${Date.now()}`),
      fetch(`${API_URL}?_=${Date.now()}`),
    ]);

    console.log(
      `[${new Date().toLocaleTimeString()}]`,
      `Site: ${siteRes.status}`,
      `| API: ${apiRes.status}`,
      `| ${Date.now() - start}ms`
    );
  } catch (err) {
    console.warn('Keep-alive failed:', (err as Error).message);
  }
}

keepAlive(); // ← одразу при запуску
setInterval(keepAlive, PING_INTERVAL_MS); // ← далі кожні 14 хвилин

// ── Запуск ────────────────────────────────────────
bot.launch();
console.log('Bot started ☘');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
