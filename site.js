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
  const url = new URL(location.href);
  if (zh) url.searchParams.set('lang', 'zh');
  else url.searchParams.delete('lang');
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
});

views.hidden = false;
for (const button of views.children) {
  button.addEventListener('click', () => {
    document.querySelector('#work-list').classList.toggle('list', button.dataset.view === 'list');
    for (const option of views.children) option.setAttribute('aria-pressed', option === button);
  });
}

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
