// Local design QA using installed Chrome and the DevTools protocol. No npm packages.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { runInNewContext } from 'node:vm';

const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const fileMode = process.argv.includes('--file');
const origin = fileMode ? new URL('../index.html', import.meta.url).href : 'http://127.0.0.1:8000';
const config = await readFile(new URL('../src/config.js', import.meta.url), 'utf8');
const context = { window: {} };
runInNewContext(config, context);
const { bookingUrl, playUrl, appleUrl } = context.window.Maresias.business;
const expectedLinks = { appbarber: bookingUrl, play: playUrl, apple: appleUrl };
const profile = await mkdtemp(join(tmpdir(), 'maresias-visual-check-'));
const browser = spawn(chrome, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', `--user-data-dir=${profile}`, '--remote-debugging-port=0',
  'about:blank',
], { windowsHide: true, stdio: 'ignore' });

async function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function port() {
  for (let i = 0; i < 80; i++) {
    try { return Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); }
    catch { await sleep(100); }
  }
  throw new Error('Chrome did not start a debugging port');
}

let socket;
let pending = new Map();
let nextId = 1;

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`DevTools timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

try {
  const debugPort = await port();
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  const target = targets.find(item => item.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const task = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) task.reject(new Error(message.error.message));
    else task.resolve(message.result);
  });
  await send('Page.enable');
  await send('Runtime.enable');

  for (const [width, height] of [[320,568],[360,800],[390,844],[700,900],[701,900],[768,1024],[1024,768],[1100,800],[1101,800],[1440,900],[1920,1080]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 700 });
    await send('Page.navigate', { url: origin });
    for (let i = 0; i < 120; i++) {
      const ready = await evaluate(`document.readyState === 'complete'`);
      if (ready) break;
      await sleep(100);
    }
    await evaluate(`(async () => { document.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager'); await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode().catch(() => {}))); })()`);
    const metrics = await evaluate(`({viewport:innerWidth, scrollWidth:document.documentElement.scrollWidth, contentHeight:Math.ceil(document.querySelector('footer').getBoundingClientRect().bottom+scrollY), enhanced:!!window.MaresiasLinks, services:document.querySelectorAll('.service-card').length, team:document.querySelectorAll('.team-card').length, gallery:document.querySelectorAll('.gallery-card').length, teamImage:{width:Math.round(document.querySelector('.team-card img').getBoundingClientRect().width),height:Math.round(document.querySelector('.team-card img').getBoundingClientRect().height)}, galleryImage:{width:Math.round(document.querySelector('.gallery-card img').getBoundingClientRect().width),height:Math.round(document.querySelector('.gallery-card img').getBoundingClientRect().height)}, images:[...document.images].filter(image=>!image.complete||image.naturalWidth===0).map(image=>image.src||image.dataset.src), links:[...document.querySelectorAll('a[data-link]')].every(a=>a.target==='_blank'&&a.rel.includes('noopener')&&a.rel.includes('noreferrer')&&a.href.startsWith('https://'))})`);
    const destinations = await evaluate(`[...document.querySelectorAll('a[data-link]')].map(a=>({channel:a.dataset.link,href:a.href}))`);
    for (const destination of destinations) {
      if (expectedLinks[destination.channel] && destination.href !== expectedLinks[destination.channel]) {
        throw new Error(`Incorrect ${destination.channel} URL: ${destination.href}`);
      }
    }
    metrics.linksMatchFiles = true;
    console.log(JSON.stringify({ requestedWidth: width, ...metrics }));
    if (metrics.scrollWidth > metrics.viewport) throw new Error(`Overflow horizontal em ${width}px`);
    if (metrics.images.length) throw new Error(`Imagens não carregadas em ${width}px: ${metrics.images.join(', ')}`);
    if (width === 390 || width === 1440) {
      const layout = await send('Page.getLayoutMetrics');
      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x:0, y:0, width, height:Math.ceil(layout.cssContentSize.height), scale:1 } });
      await writeFile(`preview-${width}.png`, Buffer.from(screenshot.data, 'base64'));
    }
  }
  const map = await evaluate(`(() => {
    const panel = document.querySelector('.map-panel');
    const search = new URL(panel.querySelector('[data-link="map"]').href);
    const route = new URL(panel.querySelector('[data-link="route"]').href);
    const frame = panel.querySelector('.map-frame');
    const embed = new URL(frame.src);
    return {
      embed: embed.origin === 'https://www.google.com' && embed.pathname === '/maps' &&
        embed.searchParams.get('output') === 'embed' && embed.searchParams.get('q') === search.searchParams.get('query') &&
        frame.loading === 'lazy' && !!frame.title && frame.getBoundingClientRect().height >= 280,
      search: search.origin === 'https://www.google.com' && search.pathname === '/maps/search/' && search.searchParams.get('api') === '1' && !!search.searchParams.get('query'),
      route: route.origin === 'https://www.google.com' && route.pathname === '/maps/dir/' && route.searchParams.get('api') === '1' && !!route.searchParams.get('destination'),
    };
  })()`);
  if (!Object.values(map).every(Boolean)) {
    throw new Error(`Incorporação ou links do mapa inválidos: ${JSON.stringify(map)}`);
  }
  console.log(JSON.stringify({ map }));
} finally {
  socket?.close();
  browser.kill();
  const tempRoot = resolve(tmpdir()) + sep;
  const resolved = resolve(profile);
  if (!resolved.startsWith(tempRoot) || !resolved.split(sep).at(-1).startsWith('maresias-visual-check-')) {
    throw new Error('Refusing to remove an unexpected Chrome profile');
  }
  await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
