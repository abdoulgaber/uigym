const TYPES = { all: 'All', element: 'Elements', card: 'Cards', dashboard: 'Dashboards', interaction: 'Interactions' };
const experiments = window.EXPERIMENTS || [];
const main = document.querySelector('main');
const bar = document.querySelector('.bar');

// Small element builder. Text is always set as text, never parsed as HTML.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== false) node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

// Opened from disk, a fully sandboxed frame may not read the other files of its own folder, so those demos keep their origin there.
const sandbox = (x) => (x.files.length && location.protocol === 'file:' ? 'allow-scripts allow-same-origin' : 'allow-scripts');

const demo = (x, lazy) => el('iframe', {
  src: `experiments/${x.slug}/index.html`, title: `${x.title}, live demo`,
  sandbox: sandbox(x), loading: lazy ? 'lazy' : undefined,
});

// A heavy demo shows a still in the grid and only runs on its own page.
const preview = (x) => (x.poster
  ? el('a', { class: 'poster', href: `#/${x.slug}`, tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: `experiments/${x.slug}/${x.poster}`, alt: '', loading: 'lazy' }))
  : demo(x, true));

function renderBar(current) {
  bar.replaceChildren(...Object.entries(TYPES).map(([type, label]) =>
    el('a', { class: 'plate', href: type === 'all' ? '#/' : `#/type/${type}`, 'data-type': type, 'aria-current': type === current ? 'page' : undefined }, label)));
}

function renderGrid(type) {
  const shown = experiments.filter((x) => type === 'all' || x.type === type);
  document.title = type === 'all' ? 'UI GYM' : `${TYPES[type]} · UI GYM`;
  if (!shown.length) {
    const what = type === 'all' ? 'experiments' : TYPES[type].toLowerCase();
    main.replaceChildren(el('p', { class: 'empty' }, `No ${what} yet. Add a folder to experiments/ and run node scripts/build.mjs to put the first one here.`));
    return;
  }
  main.replaceChildren(el('div', { class: 'grid' }, ...shown.map((x) =>
    el('article', { class: x.type === 'dashboard' || shown.length === 1 ? 'tile wide' : 'tile', 'data-type': x.type },
      preview(x),
      el('div', { class: 'caption' },
        el('span', { class: 'disc', 'aria-hidden': 'true' }),
        el('h2', {}, el('a', { href: `#/${x.slug}` }, x.title)),
        el('p', {}, x.summary))))));
}

function renderDetail(x) {
  document.title = `${x.title} · UI GYM`;
  const sources = { ...(x.prompt && { Prompt: x.prompt }), [x.files.length ? 'index.html' : 'Code']: x.code };
  for (const { name, code } of x.files) sources[name] = code;
  const label = (name) => `Copy ${/^(Prompt|Code)$/.test(name) ? name.toLowerCase() : name}`;
  let current = Object.keys(sources)[0];
  const code = el('code');
  const pre = el('pre', { tabindex: '0' }, code);
  const copy = el('button', { class: 'copy', type: 'button', onclick: copySource });
  const tabs = Object.keys(sources).map((name) => el('button', { type: 'button', onclick: () => select(name) }, name));

  function select(name) {
    current = name;
    code.textContent = sources[name];
    pre.className = name === 'Prompt' ? 'prose' : '';
    pre.setAttribute('aria-label', name);
    pre.scrollTop = 0;
    copy.textContent = label(name);
    for (const tab of tabs) tab.setAttribute('aria-pressed', tab.textContent === name);
  }

  async function copySource() {
    const name = current;
    let message = 'Copied';
    try { await navigator.clipboard.writeText(sources[name]); } catch {
      getSelection().selectAllChildren(code);
      message = 'Selected, now press copy';
    }
    if (current !== name) return;
    copy.textContent = message;
    setTimeout(() => { if (current === name) copy.textContent = label(name); }, 1800);
  }

  select(current);
  main.replaceChildren(el('article', { class: 'detail', 'data-type': x.type },
    el('div', { class: 'intro' },
      el('div', {}, el('h2', {}, x.title), el('p', {}, x.summary)),
      el('a', { href: `experiments/${x.slug}/index.html`, target: '_blank', rel: 'noopener' }, 'Open demo full screen')),
    demo(x),
    el('section', { class: 'source', 'aria-label': 'Prompt and code' }, el('div', { class: 'tools' }, ...tabs, copy), pre)));
}

function route(event) {
  const path = location.hash.replace(/^#\/?/, '');
  const type = path.startsWith('type/') ? path.slice(5) : 'all';
  const experiment = experiments.find((x) => x.slug === path);
  const filter = Object.hasOwn(TYPES, type) ? type : 'all';
  renderBar(experiment ? experiment.type : filter);
  if (experiment) renderDetail(experiment); else renderGrid(filter);
  if (event) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}

addEventListener('hashchange', route);
route();
