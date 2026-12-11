const themeStorageKey = 'rsef-uv-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
let themePreference;

try {
  themePreference = localStorage.getItem(themeStorageKey);
} catch {
  // El tema también funciona si el navegador bloquea el almacenamiento.
}

function applyTheme() {
  const dark = themePreference === 'dark' || (themePreference !== 'light' && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';

  const button = document.getElementById('theme-toggle');
  if (button) {
    button.setAttribute('aria-pressed', String(dark));
    button.querySelector('[aria-hidden]').textContent = dark ? '☀' : '☾';
  }
}

applyTheme();
systemTheme.addEventListener('change', applyTheme);

const pages = [
  ['index.html', 'Inicio'],
  ['actividades.html', 'Actividades'],
  ['miembros.html', 'Miembros'],
  ['latex.html', 'LaTeX'],
  ['erasmus.html', 'Erasmus'],
  ['contactanos.html', 'Contáctanos']
];

const socialLinks = [
  { name: 'Instagram', url: 'https://www.instagram.com/estudiantesrsef_uv/', icon: 'imagenes/LogoIG.webp' },
  { name: 'X', url: 'https://x.com/EstRSEF_UV', icon: 'imagenes/LogoX.webp' }
];

function renderHeader(placeholder) {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  const navigation = pages.map(([href, label]) =>
    '<a href="' + href + '"' + (href === currentPage ? ' aria-current="page"' : '') + '>' + label + '</a>'
  ).join('');

  placeholder.innerHTML = [
    '<header class="header">',
    '  <a class="logo-container" href="index.html" aria-label="Inicio de la Delegación RSEF UV">',
    '    <img src="imagenes/Logoprovisionalrsef.jpg" width="50" height="50" alt="">',
    '  </a>',
    '  <nav class="nav-links" id="site-nav" aria-label="Navegación principal" data-open="false">' + navigation + '</nav>',
    '  <div class="header-actions">',
    '    <div class="lang-switch" role="group" aria-label="Idioma">',
    '      <button type="button" class="header-button notranslate" data-language="es" lang="es" aria-label="Castellano">ES</button>',
    '      <button type="button" class="header-button notranslate" data-language="ca" lang="ca" aria-label="Valencià">VA</button>',
    '    </div>',
    '    <button type="button" id="theme-toggle" class="header-button theme-toggle" aria-label="Modo oscuro" aria-pressed="false">',
    '      <span aria-hidden="true"></span><span class="theme-label">Modo oscuro</span>',
    '    </button>',
    '    <button type="button" id="menu-toggle" class="header-button menu-toggle" aria-controls="site-nav" aria-expanded="false">Menú</button>',
    '  </div>',
    '  <div id="google_translate_element" hidden></div>',
    '</header>'
  ].join('\n');

  const navigationElement = document.getElementById('site-nav');
  const menuButton = document.getElementById('menu-toggle');
  function setMenu(open) {
    navigationElement.dataset.open = String(open);
    menuButton.setAttribute('aria-expanded', String(open));
  }

  menuButton.addEventListener('click', () => setMenu(navigationElement.dataset.open !== 'true'));
  placeholder.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigationElement.dataset.open === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    themePreference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    try {
      localStorage.setItem(themeStorageKey, themePreference);
    } catch {
      // Conserva el cambio durante esta visita.
    }
  });
  applyTheme();

  placeholder.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => cambiarIdioma(button.dataset.language));
  });
}

function renderFooter(placeholder) {
  const icons = socialLinks.map(({ name, url, icon }) =>
    '<a href="' + url + '" target="_blank" rel="noopener noreferrer" aria-label="' + name + '">' +
    '<img src="' + icon + '" width="40" height="40" alt=""></a>'
  ).join('');

  placeholder.innerHTML = [
    '<footer class="footer">',
    '  <p>© Real Sociedad Española de Física, 2026. Delegación de la UV. Aviso Legal | Política de Privacidad | Política de Cookies</p>',
    '  <div class="footer-social">',
    '    <h2>Redes sociales</h2>',
    '    <div class="social-links">' + icons + '</div>',
    '  </div>',
    '</footer>'
  ].join('\n');
}

let pendingLanguage;

function setTranslationLanguage() {
  const selector = document.querySelector('.goog-te-combo');
  if (pendingLanguage && selector) {
    selector.value = pendingLanguage;
    selector.dispatchEvent(new Event('change'));
    pendingLanguage = undefined;
  }
}

function googleTranslateElementInit() {
  const container = document.getElementById('google_translate_element');
  const observer = new MutationObserver(() => {
    if (container.querySelector('.goog-te-combo')) {
      observer.disconnect();
      setTranslationLanguage();
    }
  });
  observer.observe(container, { childList: true, subtree: true });

  new google.translate.TranslateElement({
    pageLanguage: 'es',
    includedLanguages: 'es,ca',
    autoDisplay: false
  }, container.id);
}

function cambiarIdioma(idioma) {
  if (idioma === 'es') {
    document.cookie = 'googtrans=; Max-Age=0; path=/';
    if (document.querySelector('.goog-te-combo')?.value === 'ca') {
      location.reload();
    }
    pendingLanguage = undefined;
  } else {
    pendingLanguage = idioma;
    setTranslationLanguage();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header-placeholder');
  const footer = document.getElementById('footer-placeholder');
  if (header) {
    renderHeader(header);
    const googleTranslate = document.createElement('script');
    googleTranslate.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    googleTranslate.async = true;
    document.body.appendChild(googleTranslate);
  }
  if (footer) renderFooter(footer);
});
