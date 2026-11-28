document.documentElement.classList.add('js');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Hero headline: split into words so they can rise in one by one -----
const h1 = document.querySelector('.hero h1');
const markFrom = h1.textContent.trim().split(/\s+/).length - 2; // highlight the last two words
h1.setAttribute('aria-label', h1.textContent.trim());
h1.innerHTML = h1.textContent.trim().split(/\s+/)
  .map((w, i) => `<span class="w${i >= markFrom ? ' mark' : ''}" style="--i:${i}" aria-hidden="true">${w}</span>`)
  .join(' ');

// ----- Scroll reveals: tag elements, stagger siblings, reveal on enter -----
const revealGroups = [
  '.section-head', '.art', '.skyline figcaption', '.quote-band blockquote', '.sub', '.cycle', '.officials',
  '.alt-list li', '.three article', '.timeline', '.timeline li',
  '.two > div', '.orgs li', '.checklist li', '.act h2', '.act-intro', '.steps li', '.sources li', '.footer-grid > *',
];
revealGroups.forEach((sel) => {
  document.querySelectorAll(sel).forEach((el) => {
    el.dataset.reveal = '';
    const siblings = [...el.parentElement.children].filter((c) => c.matches(sel));
    el.style.setProperty('--d', Math.min(siblings.indexOf(el), 6));
  });
});
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); revealer.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => {
  if (reduceMotion) el.classList.add('is-in'); else revealer.observe(el);
});

// ----- Sample ballot: fill an oval to see what the office does -----
const contests = document.querySelectorAll('.contest');
const result = document.querySelector('.ballot-result');
contests.forEach((btn) => {
  btn.addEventListener('click', () => {
    contests.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const tpl = document.getElementById('office-' + btn.dataset.office);
    result.replaceChildren(tpl.content.cloneNode(true));
  });
});
// Demo: once the ballot has animated in, mark the first oval so visitors see how it works.
setTimeout(() => {
  if (![...contests].some((b) => b.getAttribute('aria-pressed') === 'true')) contests[0].click();
}, reduceMotion ? 0 : 1800);

// ----- Tabs (cycle stepper + DA/judge toggle) with arrow-key support -----
document.querySelectorAll('[data-tabs]').forEach((group) => {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
});

// ----- Checklists that remember progress on this device -----
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
document.querySelectorAll('[data-checklist]').forEach((list) => {
  const key = 'checklist-' + list.dataset.checklist;
  const boxes = [...list.querySelectorAll('input[type="checkbox"]')];
  const saved = store.get(key);
  boxes.forEach((b, i) => (b.checked = !!saved[i]));
  boxes.forEach((b) => b.addEventListener('change', () => store.set(key, boxes.map((x) => x.checked))));
});

// ----- Highlight the current section in the nav -----
const links = [...document.querySelectorAll('.nav ul a')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const link = links.find((a) => a.hash === '#' + entry.target.id);
    if (!entry.isIntersecting) { link.classList.remove('is-active'); return; }
    links.forEach((a) => a.classList.toggle('is-active', a === link));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => { const s = document.querySelector(a.hash); if (s) observer.observe(s); });
