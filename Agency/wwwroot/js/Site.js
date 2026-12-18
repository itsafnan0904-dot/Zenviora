// Update the shared contact links here and in their HTML fallbacks.
const SITE_CONFIG = {
  email: "aamirarshad3233@gmail.com",
  whatsappNumber: "923236340250",
  socials: {
    linkedin: "https://www.linkedin.com/in/aamir-arshad-40531725a/",
    github: "https://github.com/amirarshad52"
  }
};
const $ = selector => document.querySelector(selector);

const menuToggle = $('#mobileMenuBtn');
const navigation = $('#primaryNavigation');
const servicesMenu = navigation.querySelector('details');
const mobileNavigation = matchMedia('(max-width: 700px)');

function closeMobileMenu(returnFocus = false) {
  menuToggle.setAttribute('aria-expanded', 'false');
  servicesMenu.open = false;
  if (returnFocus) menuToggle.focus();
}

menuToggle.addEventListener('click', () => {
  if (menuToggle.getAttribute('aria-expanded') === 'true') closeMobileMenu();
  else menuToggle.setAttribute('aria-expanded', 'true');
});
mobileNavigation.addEventListener('change', () => closeMobileMenu());
navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (mobileNavigation.matches) {
    closeMobileMenu(link.pathname === location.pathname);
  } else {
    servicesMenu.open = false;
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('#navbar')) closeMobileMenu();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (servicesMenu.open) {
    servicesMenu.open = false;
    servicesMenu.querySelector('summary').focus();
  } else if (menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMobileMenu(true);
  }
});

document.querySelectorAll('[data-email-text]').forEach(el => el.textContent = SITE_CONFIG.email);
document.querySelectorAll('[data-email-link]').forEach(el => el.href = 'mailto:' + SITE_CONFIG.email);
const serviceName = navigation.querySelector('.site-services a[aria-current]')?.textContent;
const greeting = 'Hi ZenvioraSolutions, I’d like to discuss ' + (serviceName || 'a project') + '.';
document.querySelectorAll('[data-whatsapp-link]').forEach(el => {
  el.href = 'https://wa.me/' + SITE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(greeting);
});
document.querySelectorAll('[data-linkedin-link]').forEach(el => el.href = SITE_CONFIG.socials.linkedin);
document.querySelectorAll('[data-github-link]').forEach(el => el.href = SITE_CONFIG.socials.github);

const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
