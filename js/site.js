(function () {
  'use strict';

  var THEME_KEY = 'guestbook-theme';
  var COUNT_KEY = 'guestbook-click-count';
  var GREETING_KEY = 'guestbook-greeting';

  var root = document.documentElement;
  var statusEl = document.getElementById('site-status');

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // 저장 공간을 쓸 수 없어도 화면 조작은 계속된다.
    }
  }

  function setStatus(text, kind) {
    if (!statusEl) {
      return;
    }
    statusEl.textContent = text;
    statusEl.classList.remove('is-error', 'is-ok');
    if (kind) {
      statusEl.classList.add('is-' + kind);
    }
  }

  function updateThemeControls(theme) {
    var isDark = theme === 'dark';
    var toggle = document.getElementById('theme-toggle');
    var cardButton = document.getElementById('theme-card-button');

    if (toggle) {
      toggle.textContent = isDark ? '☀️ 라이트 모드' : '🌙 다크 모드';
      toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }
    if (cardButton) {
      cardButton.textContent = isDark ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기';
    }
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) {
      writeStorage(THEME_KEY, theme);
    }
    updateThemeControls(theme);
  }

  function initTheme() {
    var theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    updateThemeControls(theme);

    function toggleTheme() {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      setStatus(next === 'dark' ? '다크 모드를 켰습니다.' : '라이트 모드로 바꿨습니다.');
    }

    var toggle = document.getElementById('theme-toggle');
    var cardButton = document.getElementById('theme-card-button');
    if (toggle) {
      toggle.addEventListener('click', toggleTheme);
    }
    if (cardButton) {
      cardButton.addEventListener('click', toggleTheme);
    }
  }

  function initNavigation() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) {
      return;
    }

    function closeNav() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '☰ 메뉴';
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggle.textContent = isOpen ? '✕ 닫기' : '☰ 메뉴';
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 701px)');
    var onChange = function (event) {
      if (event.matches) {
        closeNav();
      }
    };
    if (desktop.addEventListener) {
      desktop.addEventListener('change', onChange);
    } else if (desktop.addListener) {
      desktop.addListener(onChange);
    }
  }

  function initGreeting() {
    var greetingEl = document.getElementById('greeting');
    var button = document.getElementById('greeting-button');
    var dialog = document.getElementById('greeting-dialog');
    var form = document.getElementById('greeting-form');
    var input = document.getElementById('greeting-input');
    if (!greetingEl || !button || !dialog || !form || !input) {
      return;
    }

    var saved = readStorage(GREETING_KEY);
    if (saved) {
      greetingEl.textContent = saved;
    }

    button.addEventListener('click', function () {
      input.value = greetingEl.textContent.trim();
      dialog.returnValue = '';
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      input.focus();
      input.select();
    });

    dialog.addEventListener('close', function () {
      if (dialog.returnValue !== 'save') {
        return;
      }
      var value = input.value.trim();
      if (!value) {
        setStatus('인사말을 입력해 주세요.', 'error');
        return;
      }
      greetingEl.textContent = value;
      writeStorage(GREETING_KEY, value);
      setStatus('인사말을 저장했습니다.', 'ok');
    });

    var cancel = dialog.querySelector('button[value="cancel"]');
    if (cancel) {
      cancel.addEventListener('click', function () {
        dialog.returnValue = 'cancel';
      });
    }
  }

  function initCounter() {
    var countEl = document.getElementById('click-count');
    var button = document.getElementById('click-button');
    var reset = document.getElementById('click-reset');
    if (!countEl || !button || !reset) {
      return;
    }

    var count = parseInt(readStorage(COUNT_KEY) || '0', 10);
    if (!Number.isFinite(count) || count < 0) {
      count = 0;
    }

    function render() {
      countEl.textContent = String(count);
    }

    button.addEventListener('click', function () {
      count += 1;
      writeStorage(COUNT_KEY, String(count));
      render();
      setStatus('클릭 수를 ' + count + '번으로 저장했습니다.');
    });

    reset.addEventListener('click', function () {
      count = 0;
      writeStorage(COUNT_KEY, '0');
      render();
      setStatus('클릭 수를 0으로 초기화했습니다.');
    });

    render();
  }

  initTheme();
  initNavigation();
  initGreeting();
  initCounter();
})();
