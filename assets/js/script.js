document.addEventListener('DOMContentLoaded', function () {
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('a.nav-link');
  const faqItems = document.querySelectorAll('.faq-item');
  const header = document.querySelector('header');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('hidden');
      navMenu.classList.toggle('flex');
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 1024 && navMenu.classList.contains('flex')) {
        navMenu.classList.remove('flex');
        navMenu.classList.add('hidden');
      }
    });
  });

  faqItems.forEach((item) => {
    const toggle = item.querySelector('.faq-toggle');
    const content = item.querySelector('.faq-content');

    if (toggle && content) {
      toggle.setAttribute('aria-expanded', 'false');
      content.style.overflow = 'hidden';

      const closeOther = (other) => {
        if (other === item) return;
        other.classList.remove('active');
        const oc = other.querySelector('.faq-content');
        const ot = other.querySelector('.faq-toggle');
        if (oc && !oc.classList.contains('hidden')) {
          oc.style.maxHeight = null;
          const handler = function () {
            oc.classList.add('hidden');
            oc.removeEventListener('transitionend', handler);
          };
          oc.addEventListener('transitionend', handler);
        }
        if (ot) ot.setAttribute('aria-expanded', 'false');
      };

      toggle.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // close others first
        faqItems.forEach(closeOther);

        if (!isActive) {
          item.classList.add('active');
          content.classList.remove('hidden');
          // trigger layout then expand
          requestAnimationFrame(() => {
            content.style.maxHeight = content.scrollHeight + 'px';
          });
          toggle.setAttribute('aria-expanded', 'true');
        } else {
          item.classList.remove('active');
          content.style.maxHeight = null;
          toggle.setAttribute('aria-expanded', 'false');
          const handler = function () {
            content.classList.add('hidden');
            content.removeEventListener('transitionend', handler);
          };
          content.addEventListener('transitionend', handler);
        }
      });
    }
  });

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('shadow-md');
      header.classList.add('backdrop-blur-xl');
    } else {
      header.classList.remove('shadow-md');
      header.classList.remove('backdrop-blur-xl');
    }
  });

  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 900,
      easing: 'ease-out-cubic',
      once: true,
      mirror: false,
    });
  }
});
