// Apply the saved theme before the first paint.
try{document.documentElement.dataset.theme=localStorage.getItem('orbit-theme')||'light'}catch{document.documentElement.dataset.theme='light'}

document.addEventListener("DOMContentLoaded", () => {
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu'), nav = $('#nav'), theme = $('#theme');
  const root = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function reflectTheme() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  reflectTheme();
  theme.onclick = () => {
    root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    reflectTheme();
    try { localStorage.setItem('orbit-theme', root.dataset.theme); } catch {}
  };
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.onclick = () => openMenu(!nav.classList.contains('open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });
  for (const type of ['click','focusin']) {
    document.addEventListener(type, e => {
      if (!menu.contains(e.target) && (!nav.contains(e.target) || type === 'click')) openMenu(false);
    });
  }
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => $(link.hash));
  let current, pending = false;
  function trackSection() {
    pending = false;
    let index = 0;
    sections.forEach((s,i) => { if (s.getBoundingClientRect().top <= 115) index = i; });
    if (Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1) index = links.length - 1;
    if (current !== index) {
      links[current]?.removeAttribute('aria-current');
      links[index].setAttribute('aria-current','location');
      current = index;
    }
  }
  function schedule() {
    if (!pending) requestAnimationFrame(trackSection);
    pending = true;
  }
  trackSection();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{openMenu(false);schedule()});
  addEventListener('load',schedule);
  $('#year').textContent = new Date().getFullYear();
  $('#copy').onclick = async () => {
    const address = $('#address');
    try {
      await navigator.clipboard.writeText(address.textContent);
      $('#notice').textContent = 'Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('#notice').textContent = 'Clipboard unavailable. Copy the selected address manually.';
    }
  };
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('show');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('h2').forEach(h => reveal.observe(h));
  }
  // Project filters from the original portfolio.
  const projects = [...document.querySelectorAll('.project')];
  const projectControls = document.querySelector('.project-controls');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const projectCount = document.querySelector('.project-count');
  
  function filterProjects(category) {
    for (const project of projects) {
      project.hidden = category !== 'all' && project.dataset.category !== category;
    }
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
    }
    const count = projects.filter(project => !project.hidden).length;
    projectCount.textContent = count === 1 ? '1 project' : count + ' projects';
  }
  
  for (const filter of filters) {
    filter.addEventListener('click', () => filterProjects(filter.dataset.filter));
  }
  filterProjects('all');
  projectControls.hidden = false;
  function revealLinkedProject() {
    const project = document.getElementById(location.hash.slice(1))?.closest('.project');
    if (project?.hidden) {
      filterProjects('all');
      project.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealLinkedProject);
});
