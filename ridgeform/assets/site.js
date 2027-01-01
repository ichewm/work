'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const menu = $('#menu');
function togglemenu(show) {
  $('header').classList.toggle('open', show);
  menu.setAttribute('aria-expanded', String(show));
}
menu.onclick = () => togglemenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) togglemenu(false) });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('header').classList.contains('open')) {
    togglemenu(false); menu.focus();
  }
});
const pop = $('#popup');
function dialog(content) {
  $('#content').replaceChildren(content);
  pop.showModal();
  pop.scrollTop = 0;
}
$('.close').onclick = () => pop.close();
pop.addEventListener('click', e => {
  if (e.target !== pop) return;
  const r = pop.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
});
function message(heading, lines) {
  const box = document.createElement('div');
  box.className = 'pad msg';
  const title = document.createElement('h2'); title.id = 'detailTitle'; title.textContent = heading;
  box.append(title);
  for (const line of lines) {
    const p = document.createElement('p'); p.textContent = line; box.append(p);
  }
  const back = document.createElement('button'); back.className = 'btn'; back.textContent = 'Back';
  back.onclick = () => pop.close(); box.append(back);
  dialog(box);
}
for (const b of $$('[data-info]')) b.onclick = () => message(b.dataset.info + ' preview',
  [b.textContent, 'This fictional business has no active contact number or inbox. Try the quote form to preview an enquiry.']);
for (const b of $$('[data-project]')) b.onclick = () => dialog($('#item-' + b.dataset.project).content.cloneNode(true));
const photos = $$('.scene');
if (photos.length) {
  let now = 0;
  const slide = delta => {
    now = (now + delta + photos.length) % photos.length;
    photos.forEach((pic, i) => pic.hidden = i !== now);
    $('.progress b').textContent = String(now + 1).padStart(2,'0');
    $('.progress').style.setProperty('--progress',(now + 1) / photos.length * 100 + '%');
  };
  if (photos.length === 1) $('.controls').hidden = true;
  slide(0);
  $('.prev').onclick = () => slide(-1);
  $('.next').onclick = () => slide(1);
}
const filters = $$('[data-filter]');
function apply(filter) {
  for (const el of filters) el.setAttribute('aria-pressed', String(el.dataset.filter === filter));
  let count = 0;
  for (const card of $$('article')) {
    const match = !filter || card.dataset.tag.split('|').includes(filter);
    card.hidden = !match || (document.body.classList.contains('index') && !filter && count >= 3);
    if (!card.hidden) count++;
  }
  $('#count').textContent = count + ' projects shown';
}
if (filters.length) {
  apply('');
  filters.forEach(b => b.onclick = () => apply(b.dataset.filter));
}
const form = $('#request');
if (form) {
  const chosen = form.elements.service;
  const ref = $('#reference');
  const project = new URLSearchParams(location.search).get('project');
  const option = [...chosen.options].find(o => o.dataset.name && o.value === project);
  if (option) {
    chosen.value = option.value;
    ref.hidden = false;
    $('img',ref).src = 'assets/' + option.value + '.webp';
    $('span',ref).textContent = 'Reference · ' + option.dataset.name;
  }
  chosen.onchange = () => {ref.hidden = true};
  $('button',ref).onclick = () => {ref.hidden = true; chosen.focus()};
  const brief = form.elements.brief;
  brief.oninput = () => brief.setCustomValidity(brief.value.trim() ? '' : 'Please describe your project.');
  form.onsubmit = event => {
    event.preventDefault();
    const f = new FormData(form);
    const value = k => f.get(k).trim();
    message('Request preview',[
      'Demo only. No message has been sent.',
      chosen.selectedOptions[0].textContent + ' · ' + value('city'),
      ...(ref.hidden ? [] : [$('span',ref).textContent]),
      value('brief'), value('name') + ' · ' + value('email')
    ]);
  };
  $('button.btn',form).disabled = false;
}
