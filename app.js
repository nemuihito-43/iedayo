// Mini Browser PWA logic (no iframe browsing, open in new tab/windows)
const q = (sel) => document.querySelector(sel);
const engineEl = q('#engine');
const queryEl = q('#query');
const openBtn = q('#open');
const installBtn = q('#installBtn');
const scTitle = q('#sc-title');
const scUrl = q('#sc-url');
const addBtn = q('#addShortcut');
const clearBtn = q('#clearShortcuts');
const listEl = q('#shortcuts');

// Search/Open logic
function buildUrl(input, engine) {
  const val = input.trim();
  const looksLikeUrl = /^(https?:\/\/)|(^[a-zA-Z0-9-]+\.[a-z]{2,})(\/|$)/.test(val);
  if (looksLikeUrl) {
    return val.startsWith('http') ? val : 'https://' + val;
  }
  const enc = encodeURIComponent(val);
  switch (engine) {
    case 'google': return `https://www.google.com/search?q=${enc}`;
    case 'bing': return `https://www.bing.com/search?q=${enc}`;
    case 'brave': return `https://search.brave.com/search?q=${enc}`;
    case 'duck': return `https://duckduckgo.com/?q=${enc}`;
    case 'youtube': return `https://www.youtube.com/results?search_query=${enc}`;
    default: return `https://www.google.com/search?q=${enc}`;
  }
}

function openNow() {
  const url = buildUrl(queryEl.value, engineEl.value);
  window.open(url, '_blank', 'noopener,noreferrer');
  queryEl.select();
}

openBtn.addEventListener('click', openNow);
queryEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') openNow();
});

// Shortcuts (localStorage)
function getShortcuts() {
  try {
    return JSON.parse(localStorage.getItem('shortcuts') || '[]');
  } catch {
    return [];
  }
}

function setShortcuts(arr) {
  localStorage.setItem('shortcuts', JSON.stringify(arr));
}

function renderShortcuts() {
  const items = getShortcuts();
  listEl.innerHTML = '';
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'card';
    empty.innerHTML = '<div class="hint">ショートカットはまだありません。上のフォームから追加してください。</div>';
    listEl.appendChild(empty);
    return;
  }
  for (const it of items) {
    const card = document.createElement('div');
    card.className = 'card';
    const title = document.createElement('h3');
    title.textContent = it.title || '(無題)';
    const url = document.createElement('div');
    url.className = 'url';
    url.textContent = it.url;
    const actions = document.createElement('div');
    actions.className = 'actions';

    const open = document.createElement('button');
    open.textContent = '開く';
    open.addEventListener('click', () => window.open(it.url, '_blank', 'noopener,noreferrer'));
    const remove = document.createElement('button');
    remove.textContent = '削除';
    remove.addEventListener('click', () => {
      const next = getShortcuts().filter(s => !(s.title === it.title && s.url === it.url));
      setShortcuts(next);
      renderShortcuts();
    });

    actions.appendChild(open);
    actions.appendChild(remove);
    card.appendChild(title);
    card.appendChild(url);
    card.appendChild(actions);
    listEl.appendChild(card);
  }
}

addBtn.addEventListener('click', () => {
  const title = scTitle.value.trim();
  const url = scUrl.value.trim();
  if (!title || !url) return alert('名前とURLを入力してください。');
  const normalized = url.startsWith('http') ? url : 'https://' + url;
  const items = getShortcuts();
  items.push({ title, url: normalized });
  setShortcuts(items);
  scTitle.value = '';
  scUrl.value = '';
  renderShortcuts();
});

clearBtn.addEventListener('click', () => {
  if (confirm('本当にすべてのショートカットを削除しますか？')) {
    setShortcuts([]);
    renderShortcuts();
  }
});

// PWA install prompt
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.disabled = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) {
    alert('このサイトはすでにインストール可能です。アドレスバーのインストールボタンも試してください。');
    return;
  }
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.disabled = true;
});

// Remember engine choice
engineEl.value = localStorage.getItem('engine') || 'google';
engineEl.addEventListener('change', () => {
  localStorage.setItem('engine', engineEl.value);
});

// Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(console.error);
  });
}

// initial render
renderShortcuts();
