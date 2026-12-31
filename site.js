const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clock = document.querySelector('time');
const shanghaiTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', timeStyle: 'medium'
});
function showTime() {
  clock.textContent = shanghaiTime.format(new Date());
}
showTime();
setInterval(showTime, 1000);

const language = document.querySelector('#language');
const labels = document.querySelectorAll('[data-zh], [data-label]');
const copy = document.querySelector('#copy');
const statusText = document.querySelector('[role=status]');
const views = document.querySelector('.views');

for (const label of labels) {
  label.dataset.en = label.title || label.textContent;
}
function setLanguage(zh) {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.title = zh ? 'Yueheng Ruan · 上海大学' : 'Yueheng Ruan · Shanghai University';
  language.lang = zh ? 'en' : 'zh-CN';
  statusText.textContent = '';
  for (const label of labels) {
    if (label.dataset.label) label.title = zh ? label.dataset.label : label.dataset.en;
    else label.textContent = zh ? label.dataset.zh : label.dataset.en;
  }
}
language.hidden = false;
setLanguage(new URLSearchParams(location.search).get('lang') === 'zh');
language.addEventListener('click', () => {
  const zh = document.documentElement.lang === 'en';
  setLanguage(zh);
  if (!reduced.matches) document.querySelector('.intro p').animate({ opacity: [.25, 1] }, 280);
  const url = new URL(location.href);
  if (zh) url.searchParams.set('lang', 'zh');
  else url.searchParams.delete('lang');
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
});

views.hidden = false;
const workList = document.querySelector('#work-list');
for (const button of views.children) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    for (const option of views.children) option.setAttribute('aria-pressed', option === button);
    const update = () => workList.classList.toggle('list', button.dataset.view === 'list');
    if (!reduced.matches && document.startViewTransition) document.startViewTransition(update);
    else update();
  });
}

const microscope = document.querySelector('.microscope');
microscope.addEventListener('pointermove', event => {
  if (reduced.matches || event.pointerType === 'touch') return;
  const rect = microscope.getBoundingClientRect();
  microscope.style.setProperty('--x', (event.clientX - rect.left) / rect.width * 100 + '%');
  microscope.style.setProperty('--y', (event.clientY - rect.top) / rect.height * 100 + '%');
});

const arrivals = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    arrivals.unobserve(target);
    if (!reduced.matches) target.classList.add('arrived');
  }
});
document.querySelectorAll('#work-list li, #contact, #work').forEach(el => arrivals.observe(el));

copy.hidden = !navigator.clipboard;
let noticeTimer;
copy.addEventListener('click', async () => {
  const zh = document.documentElement.lang === 'zh-CN';
  try {
    await navigator.clipboard.writeText(document.querySelector('.address a').textContent);
    statusText.textContent = zh ? '已复制邮箱地址' : 'Email address copied';
  } catch {
    statusText.textContent = zh ? '请选中邮箱地址手动复制' : 'Select the address to copy it manually';
  }
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { statusText.textContent = ''; }, 2200);
});
