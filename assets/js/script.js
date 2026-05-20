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

  const initBackgroundMusic = () => {
    const musicAudio = document.getElementById('background-music');
    const musicToggle = document.getElementById('music-toggle');
    const targetVolume = 0.25;
    const fadeDuration = 2200;
    const storageKey = 'background-music-muted';
    let fadeFrame = null;
    let audioStarted = false;
    let interactionHandler = null;
    let visibilityHandler = null;
    let shouldAutoResume = false;

    if (!musicAudio || !musicToggle) {
      return;
    }

    const storedMuted = localStorage.getItem(storageKey) === 'true';
    musicAudio.muted = storedMuted;
    musicAudio.volume = 0;

    const updateToggleState = () => {
      const icon = musicToggle.querySelector('.music-toggle-icon');
      const active = !musicAudio.muted && !musicAudio.paused;
      musicToggle.setAttribute('aria-pressed', String(active));
      musicToggle.setAttribute('aria-label', active ? 'Mute background music' : 'Unmute background music');
      if (icon) {
        icon.textContent = active ? '🔊' : '🔇';
      }
    };

    const fadeVolumeTo = (target) => {
      if (fadeFrame) {
        cancelAnimationFrame(fadeFrame);
        fadeFrame = null;
      }
      if (target > 0 && musicAudio.muted) {
        musicAudio.muted = false;
      }

      const startVolume = musicAudio.volume;
      const volumeDelta = target - startVolume;
      const startTime = performance.now();

      const step = (time) => {
        const progress = Math.min((time - startTime) / fadeDuration, 1);
        musicAudio.volume = Math.max(0, Math.min(1, startVolume + volumeDelta * progress));
        if (progress < 1) {
          fadeFrame = requestAnimationFrame(step);
        } else {
          fadeFrame = null;
        }
      };

      fadeFrame = requestAnimationFrame(step);
    };

    const safePlay = async () => {
      try {
        await musicAudio.play();
        return true;
      } catch (error) {
        return false;
      }
    };

    const startAudio = async () => {
      if (audioStarted) {
        return;
      }
      audioStarted = true;
      musicAudio.volume = 0;
      if (musicAudio.muted) {
        musicAudio.volume = 0;
      }

      const played = await safePlay();
      if (!played) {
        audioStarted = false;
        return;
      }

      if (!musicAudio.muted) {
        fadeVolumeTo(targetVolume);
      }
      updateToggleState();
    };

    const resumeAudio = async () => {
      if (!shouldAutoResume || !musicAudio.paused) {
        return;
      }
      const played = await safePlay();
      if (played && !musicAudio.muted) {
        fadeVolumeTo(targetVolume);
      }
      shouldAutoResume = false;
      updateToggleState();
    };

    const setMutedState = (muted) => {
      localStorage.setItem(storageKey, String(muted));
      musicAudio.muted = muted;
      if (muted) {
        if (fadeFrame) {
          cancelAnimationFrame(fadeFrame);
          fadeFrame = null;
        }
        musicAudio.volume = 0;
      } else if (!musicAudio.paused) {
        musicAudio.volume = 0;
        fadeVolumeTo(targetVolume);
      }
      updateToggleState();
    };

    const removeInteractionListeners = () => {
      if (!interactionHandler) {
        return;
      }
      ['click', 'touchstart', 'keydown', 'scroll'].forEach((eventName) => {
        document.documentElement.removeEventListener(eventName, interactionHandler, { passive: true });
      });
      interactionHandler = null;
    };

    const enableInteractionFallback = () => {
      if (interactionHandler) {
        return;
      }
      interactionHandler = async () => {
        await startAudio();
        removeInteractionListeners();
      };
      ['click', 'touchstart', 'keydown', 'scroll'].forEach((eventName) => {
        document.documentElement.addEventListener(eventName, interactionHandler, { passive: true });
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (!musicAudio.paused) {
          shouldAutoResume = true;
          musicAudio.pause();
        }
      } else if (document.visibilityState === 'visible') {
        resumeAudio();
      }
    };

    const handlePageHide = () => {
      if (!musicAudio.paused) {
        shouldAutoResume = true;
        musicAudio.pause();
      }
    };

    musicToggle.addEventListener('click', async () => {
      if (musicAudio.paused) {
        await startAudio();
        if (!musicAudio.muted) {
          fadeVolumeTo(targetVolume);
        }
      } else if (musicAudio.muted || musicAudio.volume === 0) {
        setMutedState(false);
      } else {
        setMutedState(true);
      }
    });

    visibilityHandler = handleVisibilityChange;
    document.addEventListener('visibilitychange', visibilityHandler, false);
    window.addEventListener('pagehide', handlePageHide, false);

    const startPromise = musicAudio.play();
    if (startPromise !== undefined && startPromise instanceof Promise) {
      startPromise
        .then(() => {
          if (!musicAudio.muted) {
            fadeVolumeTo(targetVolume);
          }
          updateToggleState();
        })
        .catch(() => {
          enableInteractionFallback();
          updateToggleState();
        });
    } else {
      enableInteractionFallback();
      updateToggleState();
    }
  };

  initBackgroundMusic();
});

/*
  Enhanced Responsive audit helper
  - Run by visiting: index.html?audit or index.html?audit=1
  - Creates a detailed report panel with Copy and Download buttons
*/
(function responsiveAudit() {
  const shouldRun = typeof window !== 'undefined' && (location.search.indexOf('audit') > -1 || location.hash === '#audit');
  if (!shouldRun) return;

  const issues = [];

  const makeSelector = (el) => {
    if (!el) return '';
    const parts = [];
    if (el.id) parts.push('#' + el.id);
    if (el.className && typeof el.className === 'string') {
      const cls = el.className.trim().split(/\s+/).slice(0,3).map(c => '.' + c).join('');
      if (cls) parts.push(cls);
    }
    parts.push(el.tagName.toLowerCase());
    return parts.join('');
  };

  const walk = (root) => {
    const all = root.querySelectorAll('*');
    all.forEach((el, idx) => {
      try {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;

        const rect = el.getBoundingClientRect();
        const scrollDiff = Math.max(0, el.scrollWidth - el.clientWidth);
        const overRight = rect.right > window.innerWidth + 0.5;
        const negativeLeft = rect.left < 0;
        const maybeOverflow = scrollDiff > 1 || overRight || negativeLeft;

        if (maybeOverflow) {
          const snippet = el.outerHTML ? el.outerHTML.replace(/\s+/g, ' ').slice(0, 220) + (el.outerHTML.length > 220 ? '…' : '') : el.tagName;
          issues.push({
            index: issues.length + 1,
            selector: makeSelector(el) || el.tagName,
            snippet,
            rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height), top: Math.round(rect.top), left: Math.round(rect.left), right: Math.round(rect.right), bottom: Math.round(rect.bottom) },
            scrollDiff,
            overRight,
            negativeLeft
          });

          // visual cue
          el.style.outline = '3px dashed rgba(220,38,38,0.95)';
          el.style.outlineOffset = '4px';
        }
      } catch (e) {
        // ignore
      }
    });
  };

  walk(document.body);

  const meta = {
    url: location.href,
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, devicePixelRatio: window.devicePixelRatio },
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString()
  };

  if (issues.length === 0) {
    console.info('[AUDIT] No obvious overflow issues detected.');
    const banner = document.createElement('div');
    banner.textContent = 'AUDIT: No overflow issues detected';
    banner.style.position = 'fixed';
    banner.style.left = '50%';
    banner.style.transform = 'translateX(-50%)';
    banner.style.top = '12px';
    banner.style.background = 'rgba(34,197,94,0.95)';
    banner.style.color = '#fff';
    banner.style.padding = '8px 12px';
    banner.style.borderRadius = '8px';
    banner.style.zIndex = '99999';
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 3000);
    return;
  }

  // console output summary + detailed
  console.group('[AUDIT] Overflowing elements: ' + issues.length);
  console.info('Meta:', meta);
  issues.forEach((it) => {
    console.groupCollapsed('#' + it.index + ' ' + it.selector);
    console.log('snippet:', it.snippet);
    console.log('rect:', it.rect);
    console.log('scrollDiff:', it.scrollDiff, 'overRight:', it.overRight, 'negativeLeft:', it.negativeLeft);
    console.groupEnd();
  });
  console.groupEnd();

  // panel with full report, copy, download
  const panel = document.createElement('div');
  panel.style.position = 'fixed';
  panel.style.right = '12px';
  panel.style.top = '12px';
  panel.style.background = 'linear-gradient(180deg, rgba(17,24,39,0.95), rgba(17,24,39,0.9))';
  panel.style.color = '#fff';
  panel.style.padding = '12px';
  panel.style.borderRadius = '10px';
  panel.style.zIndex = '99999';
  panel.style.maxWidth = '420px';
  panel.style.fontSize = '13px';
  panel.style.boxShadow = '0 8px 30px rgba(2,6,23,0.4)';

  const title = document.createElement('div');
  title.innerHTML = `<strong>AUDIT</strong> — Found <strong>${issues.length}</strong> issues`;
  title.style.marginBottom = '8px';
  panel.appendChild(title);

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '8px';

  const showBtn = document.createElement('button');
  showBtn.textContent = 'Show details';
  showBtn.style.padding = '6px 10px';
  showBtn.style.borderRadius = '8px';
  showBtn.style.border = 'none';
  showBtn.style.cursor = 'pointer';
  showBtn.style.background = '#2563eb';
  showBtn.style.color = '#fff';

  const copyBtn = document.createElement('button');
  copyBtn.textContent = 'Copy JSON';
  copyBtn.style.padding = '6px 10px';
  copyBtn.style.borderRadius = '8px';
  copyBtn.style.border = 'none';
  copyBtn.style.cursor = 'pointer';
  copyBtn.style.background = '#10b981';
  copyBtn.style.color = '#fff';

  const dlBtn = document.createElement('button');
  dlBtn.textContent = 'Download';
  dlBtn.style.padding = '6px 10px';
  dlBtn.style.borderRadius = '8px';
  dlBtn.style.border = 'none';
  dlBtn.style.cursor = 'pointer';
  dlBtn.style.background = '#f59e0b';
  dlBtn.style.color = '#111827';

  const close = document.createElement('button');
  close.textContent = '×';
  close.style.marginLeft = 'auto';
  close.style.background = 'transparent';
  close.style.border = 'none';
  close.style.color = '#fff';
  close.style.fontSize = '18px';
  close.style.cursor = 'pointer';
  close.addEventListener('click', () => panel.remove());

  actions.appendChild(showBtn);
  actions.appendChild(copyBtn);
  actions.appendChild(dlBtn);
  actions.appendChild(close);
  panel.appendChild(actions);

  const details = document.createElement('pre');
  details.style.display = 'none';
  details.style.marginTop = '10px';
  details.style.maxHeight = '50vh';
  details.style.overflow = 'auto';
  details.style.background = 'rgba(255,255,255,0.03)';
  details.style.padding = '10px';
  details.style.borderRadius = '8px';
  details.style.whiteSpace = 'pre-wrap';
  details.style.fontSize = '12px';

  const report = { meta, issues };
  details.textContent = JSON.stringify(report, null, 2);

  showBtn.addEventListener('click', () => {
    details.style.display = details.style.display === 'none' ? 'block' : 'none';
    showBtn.textContent = details.style.display === 'none' ? 'Show details' : 'Hide details';
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(details.textContent);
      copyBtn.textContent = 'Copied';
      setTimeout(() => (copyBtn.textContent = 'Copy JSON'), 2000);
    } catch (e) {
      console.warn('Copy failed', e);
      alert('Copy failed — open console and copy manually');
    }
  });

  dlBtn.addEventListener('click', () => {
    const blob = new Blob([details.textContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit-report-' + (new Date().toISOString().replace(/[:.]/g, '-')) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  panel.appendChild(details);
  document.body.appendChild(panel);
})();
