(function () {
  function initIronmanPro() {
    var data = window.IRONMAN_DATA || {
      loggedIn: false,
      isAdmin: false,
      userName: '',
      loginUrl: '/spor/login/',
      registerUrl: '/spor/register/',
      myBookingsUrl: '/spor/randevularim/'
    };

    /* ===== 1. ACIK / KOYU MOD BUTONU ===== */
    var rootEl = document.documentElement;
    var bodyEl = document.body;

    function applyTheme(mode) {
      if (mode === 'light') {
        rootEl.classList.add('im-light-mode');
        bodyEl.classList.add('im-light-mode');
      } else {
        rootEl.classList.remove('im-light-mode');
        bodyEl.classList.remove('im-light-mode');
      }
      try {
        localStorage.setItem('ironman_theme', mode);
      } catch (e) {}
      updateToggleLabel();
    }

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'im-theme-toggle';

    function updateToggleLabel() {
      var isLight = rootEl.classList.contains('im-light-mode');
      toggleBtn.textContent = isLight ? '🌙 Koyu Mod' : '☀️ Açık Mod';
    }

    var saved = 'dark';
    try {
      saved = localStorage.getItem('ironman_theme') || 'dark';
    } catch (e) {}
    applyTheme(saved);

    toggleBtn.addEventListener('click', function () {
      var next = rootEl.classList.contains('im-light-mode') ? 'dark' : 'light';
      applyTheme(next);
    });
    bodyEl.appendChild(toggleBtn);

    /* ===== 2. BMI HESAPLAYICI UYE KILIDI (PT EGITMENLER) ===== */
    var calcBox = document.getElementsByClassName('pt-calc-box')[0];
    if (calcBox) {
      var calcRes = document.getElementsByClassName('pt-calc-res')[0];
      var calcBtn = document.getElementsByClassName('pt-calc-btn')[0];

      if (!data.loggedIn) {
        if (calcRes) {
          calcRes.classList.add('im-bmi-locked');
          var overlay = document.createElement('div');
          overlay.className = 'im-bmi-overlay';
          overlay.innerHTML =
            '<div style="font-size:36px;">🔒</div>' +
            '<h4>Üyelere Özel Analiz</h4>' +
            '<p>Vücut kitle indeksinizi (BMI) ve günlük kalori ihtiyacınızı hesaplamak için lütfen giriş yapın veya ücretsiz üye olun.</p>' +
            '<div class="im-lock-btns">' +
              '<a href="' + data.loginUrl + '" class="im-btn im-btn-neon" style="padding:10px 18px;font-size:13px;">GİRİŞ YAP</a>' +
              '<a href="' + data.registerUrl + '" class="im-btn im-btn-ghost" style="padding:10px 18px;font-size:13px;">KAYIT OL</a>' +
            '</div>';
          calcRes.appendChild(overlay);
        }

        if (calcBtn) {
          calcBtn.textContent = '🔒 HESAPLAMAK İÇİN GİRİŞ YAPIN';
          calcBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();
            var ov = document.getElementsByClassName('im-bmi-overlay')[0];
            if (ov) {
              ov.classList.add('im-pulse');
              setTimeout(function () { ov.classList.remove('im-pulse'); }, 900);
            }
          }, true);
        }
      } else {
        /* Giris yapmis uye icin karsilama cubugu */
        var bar = document.createElement('div');
        bar.className = 'im-member-bar';
        bar.innerHTML =
          '<div>✓ Hoş geldiniz, <strong>' + data.userName + '</strong> — Üye olarak BMI analizini sınırsız kullanabilir ve randevularınızı takip edebilirsiniz.</div>' +
          '<a href="' + data.myBookingsUrl + '" class="im-btn im-btn-neon" style="padding:9px 18px;font-size:13px;">RANDEVULARIMI GÖR</a>';
        calcBox.parentNode.insertBefore(bar, calcBox);
      }
    }

    /* ===== 3. ADMIN PANELI SEKMELER VE CANLI FILTRE ===== */
    var tabBtns = document.getElementsByClassName('im-tab-btn');
    var tabPanes = document.getElementsByClassName('im-tab-pane');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () {
        var target = this.getAttribute('data-tab');
        for (var j = 0; j < tabBtns.length; j++) {
          tabBtns[j].classList.remove('active');
        }
        this.classList.add('active');
        for (var k = 0; k < tabPanes.length; k++) {
          if (tabPanes[k].getAttribute('data-tab') === target) {
            tabPanes[k].classList.add('active');
          } else {
            tabPanes[k].classList.remove('active');
          }
        }
      });
    }

    var filterPills = document.getElementsByClassName('im-filter-pill');
    var searchInput = document.getElementsByClassName('im-search-input')[0];
    var appRows = document.getElementsByClassName('im-app-row');
    var activeStatus = 'all';

    function filterAdminRows() {
      var q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      for (var r = 0; r < appRows.length; r++) {
        var st = appRows[r].getAttribute('data-status') || '';
        var blob = appRows[r].getAttribute('data-search') || '';
        var matchSt = (activeStatus === 'all' || st === activeStatus);
        var matchQ = (q === '' || blob.indexOf(q) !== -1);
        if (matchSt && matchQ) {
          appRows[r].classList.remove('im-hidden');
        } else {
          appRows[r].classList.add('im-hidden');
        }
      }
    }

    for (var p = 0; p < filterPills.length; p++) {
      filterPills[p].addEventListener('click', function () {
        activeStatus = this.getAttribute('data-status');
        for (var x = 0; x < filterPills.length; x++) {
          filterPills[x].classList.remove('active');
        }
        this.classList.add('active');
        filterAdminRows();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', filterAdminRows);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIronmanPro);
  } else {
    initIronmanPro();
  }
})();