const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Tema
const root = document.documentElement;
const saved = localStorage.getItem('theme');
if (saved) root.dataset.theme = saved;
$('#theme').onclick = () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t; localStorage.setItem('theme', t);
};

// Menú móvil
const menu = $('#nav nav') || $('.nav nav');
$('#burger').onclick = () => menu.classList.toggle('open');
$$('#menu a').forEach(a => a.onclick = () => menu.classList.remove('open'));

// Scroll: progreso, nav, botón subir, sección activa
const links = $$('#menu a');
const sections = links.map(a => $(a.getAttribute('href')));
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  $('#nav').classList.toggle('scrolled', scrollY > 20);
  $('#top').classList.toggle('show', scrollY > 600);
  let cur = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < 140) cur = i; });
  links.forEach((a, i) => a.classList.toggle('active', i === cur && scrollY > 300));
}, { passive: true });
$('#top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

// Efecto de escritura
const words = ['logística y cadena de suministro', 'gestión de proyectos', 'mejora de procesos', 'gestión pública', 'impacto social'];
let w = 0, c = 0, del = false;
(function type() {
  const el = $('#typed'), word = words[w];
  el.textContent = word.slice(0, c);
  if (!del && c === word.length) { del = true; return setTimeout(type, 1500); }
  if (del && c === 0) { del = false; w = (w + 1) % words.length; }
  c += del ? -1 : 1;
  setTimeout(type, del ? 35 : 70);
})();

// Revelar al hacer scroll + contadores + barras
const countUp = el => {
  const t = +el.dataset.count, s = el.dataset.suffix || '';
  let n = 0; const step = Math.max(1, Math.ceil(t / 40));
  const id = setInterval(() => { n = Math.min(t, n + step); el.textContent = n + s; if (n >= t) clearInterval(id); }, 40);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('[data-count]', e.target).forEach(countUp);
  $$('.bar i', e.target).forEach(b => b.style.width = b.dataset.w + '%');
  io.unobserve(e.target);
}), { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));

// Acordeón de experiencia
$$('.job-head').forEach(btn => btn.onclick = () => {
  const job = btn.parentElement, body = $('.job-body', job);
  const open = job.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  body.style.maxHeight = open ? body.scrollHeight + 'px' : 0;
});

// Botones flotantes: abren el cargo correspondiente
$$('.fchip[data-job]').forEach(ch => ch.addEventListener('click', () => {
  const job = $$('.job')[+ch.dataset.job];
  if (job && !job.classList.contains('open')) setTimeout(() => $('.job-head', job).click(), 700);
}));

// Parallax con el mouse
const vis = $('#visual');
if (vis && matchMedia('(hover:hover)').matches) {
  vis.addEventListener('mousemove', e => {
    const r = vis.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    $$('.fchip', vis).forEach(c => {
      const d = +c.dataset.depth || 20;
      c.style.transform = `translate(${x * d}px,${y * d}px)`;
    });
    $('.cutout', vis).style.translate = `${x * -14}px ${y * -8}px`;
    $('.orb', vis).style.translate = `${x * 18}px ${y * 12}px`;
  });
  vis.addEventListener('mouseleave', () => {
    $$('.fchip', vis).forEach(c => c.style.transform = '');
    $('.cutout', vis).style.translate = ''; $('.orb', vis).style.translate = '';
  });
}

// Filtros de experiencia
$$('.filter').forEach(f => f.onclick = () => {
  $$('.filter').forEach(x => x.classList.remove('active'));
  f.classList.add('active');
  $$('.job').forEach(j => j.classList.toggle('hide', f.dataset.f !== 'all' && j.dataset.s !== f.dataset.f));
});

// Buscador de certificaciones
$('#search').oninput = e => {
  const q = e.target.value.toLowerCase().trim();
  let n = 0;
  $$('#certs li').forEach(li => {
    const ok = li.textContent.toLowerCase().includes(q);
    li.style.display = ok ? '' : 'none'; if (ok) n++;
  });
  $('#empty').hidden = n > 0;
};

// Formulario -> mailto
$('#form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get('m')}\n\n— ${f.get('n')} (${f.get('e')})`;
  location.href = `mailto:joalfaros@unac.edu.pe?subject=${encodeURIComponent('Contacto desde tu portafolio')}&body=${encodeURIComponent(body)}`;
};

$('#year').textContent = new Date().getFullYear();
