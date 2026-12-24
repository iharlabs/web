// Capturas de Turnos para la web, con la empresa de ejemplo (herramientas/turnos-semilla.ts) y en negro.
// Turnos no tiene todavía color de marca: el negro se pone aquí, solo para la foto, cambiando sus variables de color.
// Requiere Turnos sin claves en marcha: API en 8787 y Vite en 5174. Uso: node herramientas/capturar-turnos.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const APP = 'http://localhost:5174';
const API = 'http://127.0.0.1:8787/api';
const OUT = 'img/turnos';
fs.mkdirSync(OUT, { recursive: true });

const lista = await (await fetch(`${API}/admin/pharmacies`)).json();
const emp = lista.find((m) => m.name.startsWith('Vértice'));
if (!emp) throw new Error('Falta la empresa de ejemplo: ejecute antes la semilla');

const CSS = `
  :root { --brand: #0a0a0a !important; --brand-2: #1f1f1f !important; --brand-soft: #eeede9 !important; --brand-ink: #0a0a0a !important;
    --active: #0a0a0a !important; --sel: #e4e3de !important; --bg: #f5f4f0 !important; --border: #e4e2db !important; --border-2: #cfcdc5 !important; }
  .mv { background: #f5f4f0 !important; } .mv-cab, .mv-btn.primario { background: #0a0a0a !important; }
  .app.no-produccion { box-shadow: none !important; }
  .entorno, .dev-role, select.dev-role, .toast, .toasts { display: none !important; }
  .sidebar select:has(option[value="admin"]), *:has(> .mv-franja-txt) { display: none !important; }
`;
const INIT = `(() => {
  try { localStorage.setItem('cl:devUser', ${JSON.stringify(emp.id)}); } catch {}
  const st = document.createElement('style'); st.textContent = ${JSON.stringify(CSS)};
  const put = () => { const h = document.head || document.documentElement; if (h) h.appendChild(st); };
  put(); document.addEventListener('DOMContentLoaded', put); addEventListener('load', put); setTimeout(put, 1500);
})();`;

async function abrir({ width, height, scale, movil = false }) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: scale, locale: 'es-ES', timezoneId: 'Europe/Madrid', isMobile: movil, hasTouch: movil,
    userAgent: movil ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined,
  });
  await context.addInitScript(INIT);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.goto(APP);
  await page.waitForTimeout(3000);
  // datos inventados: se aceptan las condiciones en su nombre y se cierran los avisos de bienvenida
  for (const t of [/Acepto/, /Entendido/, /Ahora no|Más tarde|Cerrar/]) { const b = page.getByRole('button', { name: t }).first(); if (await b.count()) { await b.click().catch(() => undefined); await page.waitForTimeout(1500); } }
  return { browser, page };
}

{
  const { browser, page } = await abrir({ width: 1440, height: 900, scale: 2 });
  const shot = async (n) => { await page.mouse.move(700, 5); await page.waitForTimeout(1800); await page.screenshot({ path: `${OUT}/${n}.png` }); console.log(n); };
  const ir = async (t) => { await page.locator('.sidebar', { hasText: 'Resumen' }).getByText(t, { exact: true }).first().click(); };
  await ir('Calendario mensual'); await page.getByText('Un mes', { exact: true }).click(); await page.waitForTimeout(600);
  await page.locator('select').filter({ hasText: 'Diciembre' }).first().selectOption({ label: 'Diciembre' }); await shot('calendario');
  await browser.close();
}
{
  const { browser, page } = await abrir({ width: 390, height: 844, scale: 3, movil: true });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/movil-hoy.png` }); console.log('movil-hoy');
  await browser.close();
}
console.log('listo');
