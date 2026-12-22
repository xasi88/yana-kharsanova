// Движение привязано к прокрутке: каждому блоку с data-p пишется --p от 0 до 1. Без скрипта всё видно сразу.
const tiho = matchMedia('(prefers-reduced-motion:reduce)');
const $ = (s, k = document) => [...k.querySelectorAll(s)];
const pervyj = document.querySelector('.pervyj');
const okna = document.querySelector('.okna');
if (okna) for (let i = 0; i < 43; i++) okna.append(document.createElement('i'));
const ogr = v => Math.min(1, Math.max(0, v));

const vid = {
  strike(e, p) {
    e.style.setProperty('--d', 1 - ogr(p * 2));
    const r = e.parentElement.querySelector('.ruka');
    if (r) r.style.clipPath = p >= 1 ? 'none' : `inset(-30% ${(1 - ogr(p * 2 - 1)) * 104}% -30% -4%)`;
  },
  num(e, p) { e.textContent = Math.round(4500 * (1 - (1 - p) ** 3)) + (p >= 1 ? '+' : ''); },
  okna(e, p) { const n = Math.round(43 * p); [...e.children].forEach((k, i) => k.classList.toggle('on', i < n)); },
};
const bloki = $('[data-p]').map(e => ({ e, p: 0, y: e.classList.contains('up') ? 48 : 0, tip: vid[e.dataset.p], do: +(e.dataset.do || .62), sc: e.closest('.scena') }));

function stupeni() {
  // Сцена выше экрана прилипает нижним краем, чтобы её можно было дочитать
  $('.scena').forEach(s => s.style.setProperty('--top', Math.min(0, innerHeight - s.offsetHeight) + 'px'));
}
let zhdu = false, bylo = 0;
function kadr(t) {
  zhdu = false;
  // Плавность не зависит от частоты кадров
  const shag = 1 - Math.exp(-Math.min(120, t - bylo || 16) / 55);
  bylo = t;
  const H = innerHeight, konec = scrollY + H > document.documentElement.scrollHeight - 4;
  let zhivo = false;
  const s = ogr(scrollY / H);
  if (!tiho.matches) pervyj.style.setProperty('--s', s);
  for (const b of bloki) {
    const top = b.e.getBoundingClientRect().top - (1 - b.p) * b.y;
    // Сцена прилипает: блок должен доиграть к моменту, когда она встала на место
    let fin = b.do, nach = .97;
    if (b.sc) {
      fin = Math.max(fin, (top - b.sc.getBoundingClientRect().top + parseFloat(b.sc.style.getPropertyValue('--top') || 0)) / H + .02);
      nach = Math.max(nach, fin + .3);
    }
    const cel = tiho.matches || konec ? 1 : ogr((H * nach - top) / (H * (nach - fin)));
    let p = b.p + (cel - b.p) * shag;
    if (Math.abs(cel - p) < .004) p = cel; else zhivo = true;
    if (p === b.p && b.bylo) continue;
    b.p = p; b.bylo = true;
    if (b.tip) b.tip(b.e, p); else b.e.style.setProperty('--p', p);
  }
  if (zhivo) zapros();
}
function zapros() { if (!zhdu) { zhdu = true; requestAnimationFrame(kadr); } }
addEventListener('scroll', zapros, { passive: true });
addEventListener('resize', () => { stupeni(); zapros(); });
addEventListener('load', () => { stupeni(); zapros(); });
document.fonts?.ready.then(() => { stupeni(); zapros(); });
tiho.addEventListener('change', zapros);
stupeni(); zapros();

// Вопрос для Direct: Instagram не принимает готовый текст в ссылке, поэтому копируем его
const pismo = document.querySelector('#pismo'), status = document.querySelector('.status');
$('.vybor input').forEach(i => i.addEventListener('change', () => { pismo.textContent = i.value; status.textContent = ''; }));
document.querySelector('#kopiya').addEventListener('click', () => {
  const t = pismo.textContent;
  const zapas = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; };
  const itog = ok => { status.textContent = ok ? 'Вопрос скопирован. Вставьте его в переписку с Яной.' : 'Текст не скопировался. Напишите его в переписке сами.'; };
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => itog(true), () => itog(zapas())); else itog(zapas());
});
