(function () {
  function startTesis() {
    var currentFloor = 'zemin';
    var switch3DFloor = null;

    var floorLegends = {
      zemin: {
        title: '3D Model • Zemin Kat (CrossFit & Fit Kafe)',
        items: [
          ['#C6FF00', 'El-Yarmuk Çim Sprint & Sled'],
          ['#C6FF00', 'CrossFit Rig & Halka'],
          ['#C6FF00', 'Protein Bar & Kafe'],
          ['#38BDF8', 'InBody 770 Analiz Podu']
        ]
      },
      kat1: {
        title: '3D Model • 1. Kat (Kudüs Kuvvet & Kardiyo)',
        items: [
          ['#C6FF00', 'Olimpik Power Rack ×2'],
          ['#C6FF00', 'Deadlift Platformu'],
          ['#C6FF00', 'Kardiyo Koşu Bantları'],
          ['#94A3B8', 'Dumbbell Rafı & Dolaplar']
        ]
      },
      kat2: {
        title: '3D Model • 2. Kat (Pilates, VIP PT & Spa)',
        items: [
          ['#C6FF00', 'Reformer Pilates ×3'],
          ['#C6FF00', 'VIP PT Cable Crossover'],
          ['#FF8C00', '85°C Fin Saunası'],
          ['#00E5FF', 'Soğuk Terapi Havuzu']
        ]
      }
    };

    function renderLegend(key) {
      var labelEl = document.getElementsByClassName('ts-floor-label')[0];
      var legendEl = document.getElementsByClassName('ts-floor-legend')[0];
      var meta = floorLegends[key];
      if (labelEl && meta) {
        labelEl.textContent = meta.title;
      }
      if (legendEl && meta) {
        while (legendEl.firstChild) {
          legendEl.removeChild(legendEl.firstChild);
        }
        for (var idx = 0; idx < meta.items.length; idx++) {
          var pill = document.createElement('span');
          pill.className = 'ts-leg-pill';
          var dot = document.createElement('span');
          dot.className = 'ts-leg-dot';
          dot.style.background = meta.items[idx][0];
          pill.appendChild(dot);
          pill.appendChild(document.createTextNode(meta.items[idx][1]));
          legendEl.appendChild(pill);
        }
      }
    }

    var filterBtns = document.getElementsByClassName('ts-filter-btn');
    var cards = document.getElementsByClassName('ts-card');
    for (var i = 0; i < filterBtns.length; i++) {
      filterBtns[i].addEventListener('click', function () {
        var cat = this.getAttribute('data-fcat');
        for (var j = 0; j < filterBtns.length; j++) {
          filterBtns[j].classList.remove('active');
        }
        this.classList.add('active');
        for (var k = 0; k < cards.length; k++) {
          if (cat === 'all' || cards[k].getAttribute('data-fcat') === cat) {
            cards[k].classList.remove('hidden');
          } else {
            cards[k].classList.add('hidden');
          }
        }
      });
    }

    var flBtns = document.getElementsByClassName('ts-fl-btn');
    var flPanels = document.getElementsByClassName('ts-floor-info-panel');
    for (var a = 0; a < flBtns.length; a++) {
      flBtns[a].addEventListener('click', function () {
        var target = this.getAttribute('data-floor');
        currentFloor = target;
        for (var b = 0; b < flBtns.length; b++) {
          flBtns[b].classList.remove('active');
        }
        this.classList.add('active');
        for (var c = 0; c < flPanels.length; c++) {
          if (flPanels[c].getAttribute('data-floor') === target) {
            flPanels[c].classList.add('active');
          } else {
            flPanels[c].classList.remove('active');
          }
        }
        renderLegend(target);
        if (switch3DFloor) {
          switch3DFloor(target);
        }
      });
    }

    var crowdBtns = document.getElementsByClassName('ts-crowd-btn');
    var barPcts = document.getElementsByClassName('ts-bar-pct');
    var barFills = document.getElementsByClassName('ts-bar-fill');
    var barTimes = document.getElementsByClassName('ts-bar-time');
    var crowdData = {
      weekday: { times: ['08:00', '10:00', '13:00', '16:00', '18:30', '20:30', '22:00'], vals: [25, 35, 45, 60, 88, 72, 30] },
      weekend: { times: ['09:30', '11:30', '13:30', '15:30', '17:30', '19:30', '20:30'], vals: [30, 68, 78, 65, 52, 35, 20] }
    };
    for (var m = 0; m < crowdBtns.length; m++) {
      crowdBtns[m].addEventListener('click', function () {
        var mode = this.getAttribute('data-ctype');
        for (var n = 0; n < crowdBtns.length; n++) {
          crowdBtns[n].classList.remove('active');
        }
        this.classList.add('active');
        var set = crowdData[mode];
        if (!set) return;
        for (var p = 0; p < barFills.length; p++) {
          var v = set.vals[p];
          barPcts[p].textContent = v + '%';
          barFills[p].style.height = v + '%';
          barTimes[p].textContent = set.times[p];
          if (v >= 80) {
            barFills[p].classList.add('high');
          } else {
            barFills[p].classList.remove('high');
          }
        }
      });
    }

    function bootFloor3D() {
      var stage = document.getElementsByClassName('ts-floor-canvas')[0];
      if (!stage || stage.getAttribute('data-ready') || typeof window.THREE === 'undefined') return;
      stage.setAttribute('data-ready', '1');

      var w = stage.clientWidth || stage.offsetWidth || 680;
      var h = stage.clientHeight || stage.offsetHeight || 490;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (err) {
        return;
      }

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
      camera.position.set(6.8, 5.8, 7.6);
      camera.lookAt(0, 0.4, 0);

      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.top = '0';
      renderer.domElement.style.left = '0';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.zIndex = '1';
      renderer.domElement.style.display = 'block';
      stage.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.62));
      var sun = new THREE.DirectionalLight(0xffffff, 1.18);
      sun.position.set(7, 11, 6);
      scene.add(sun);

      var neonLight = new THREE.PointLight(0xC6FF00, 1.8, 20);
      neonLight.position.set(-4.5, 4.5, 4.5);
      scene.add(neonLight);

      var coolLight = new THREE.PointLight(0x38BDF8, 1.0, 18);
      coolLight.position.set(5, 3, -5);
      scene.add(coolLight);

      var mFloor = new THREE.MeshStandardMaterial({ color: 0x12161F, metalness: 0.45, roughness: 0.55 });
      var mWall = new THREE.MeshStandardMaterial({ color: 0x171D28, metalness: 0.35, roughness: 0.6 });
      var mDarkIron = new THREE.MeshStandardMaterial({ color: 0x0B0E13, metalness: 0.75, roughness: 0.3 });
      var mSteel = new THREE.MeshStandardMaterial({ color: 0xCFD8E3, metalness: 0.9, roughness: 0.2 });
      var mPad = new THREE.MeshStandardMaterial({ color: 0x222938, metalness: 0.2, roughness: 0.7 });
      var mNeon = new THREE.MeshStandardMaterial({ color: 0xC6FF00, emissive: 0xC6FF00, emissiveIntensity: 1.1, roughness: 0.25 });
      var mTurf = new THREE.MeshStandardMaterial({ color: 0x1D3B12, metalness: 0.1, roughness: 0.9 });
      var mWood = new THREE.MeshStandardMaterial({ color: 0x7C4D2B, metalness: 0.15, roughness: 0.75 });
      var mCedar = new THREE.MeshStandardMaterial({ color: 0xA86428, metalness: 0.1, roughness: 0.7 });
      var mGlass = new THREE.MeshStandardMaterial({ color: 0x88CCFF, transparent: true, opacity: 0.28, metalness: 0.6, roughness: 0.1 });
      var mIce = new THREE.MeshStandardMaterial({ color: 0x00E5FF, emissive: 0x00B8D4, emissiveIntensity: 0.9, roughness: 0.15 });
      var mWarmGlow = new THREE.MeshStandardMaterial({ color: 0xFF8C00, emissive: 0xFF6A00, emissiveIntensity: 1.4 });
      var mCyanGlow = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0284C7, emissiveIntensity: 0.8 });

      var rootGroup = new THREE.Group();
      scene.add(rootGroup);

      function box(parent, bw, bh, bd, mat, x, y, z, rx, ry, rz) {
        var mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
        mesh.position.set(x, y, z);
        if (rx) mesh.rotation.x = rx;
        if (ry) mesh.rotation.y = ry;
        if (rz) mesh.rotation.z = rz;
        parent.add(mesh);
        return mesh;
      }

      function cyl(parent, rt, rb, ch, seg, mat, x, y, z, rx, ry, rz) {
        var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, ch, seg), mat);
        mesh.position.set(x, y, z);
        if (rx) mesh.rotation.x = rx;
        if (ry) mesh.rotation.y = ry;
        if (rz) mesh.rotation.z = rz;
        parent.add(mesh);
        return mesh;
      }

      function buildBaseShell(parent) {
        box(parent, 7.6, 0.28, 5.8, mFloor, 0, -0.14, 0);
        box(parent, 7.66, 0.05, 0.05, mNeon, 0, 0.01, 2.91);
        box(parent, 7.66, 0.05, 0.05, mNeon, 0, 0.01, -2.91);
        box(parent, 0.05, 0.05, 5.86, mNeon, 3.81, 0.01, 0);
        box(parent, 0.05, 0.05, 5.86, mNeon, -3.81, 0.01, 0);
        var grid = new THREE.GridHelper(5.4, 12, 0x2E3A20, 0x1B2230);
        grid.position.y = 0.01;
        parent.add(grid);
        box(parent, 7.6, 2.0, 0.16, mWall, 0, 1.0, -2.84);
        box(parent, 0.16, 2.0, 5.8, mWall, -3.74, 1.0, 0);
        box(parent, 7.5, 0.05, 0.06, mNeon, 0, 1.88, -2.74);
        box(parent, 0.06, 0.05, 5.7, mNeon, -3.64, 1.88, 0);
      }

      // ZEMIN KAT
      var grpZemin = new THREE.Group();
      buildBaseShell(grpZemin);
      box(grpZemin, 5.2, 0.04, 1.35, mTurf, 0.6, 0.02, 1.65);
      var turfLines = [-1.6, -0.5, 0.6, 1.7, 2.8];
      for (var tl = 0; tl < turfLines.length; tl++) {
        box(grpZemin, 0.04, 0.045, 1.25, mNeon, turfLines[tl], 0.025, 1.65);
      }
      box(grpZemin, 0.65, 0.06, 0.5, mDarkIron, -1.0, 0.07, 1.65);
      cyl(grpZemin, 0.03, 0.03, 0.72, 12, mNeon, -1.22, 0.42, 1.48);
      cyl(grpZemin, 0.03, 0.03, 0.72, 12, mNeon, -1.22, 0.42, 1.82);
      cyl(grpZemin, 0.18, 0.18, 0.12, 16, mDarkIron, -0.92, 0.16, 1.65);
      var rigX = [-2.8, -1.4];
      var rigZ = [-1.9, -0.5];
      for (var ix = 0; ix < rigX.length; ix++) {
        for (var iz = 0; iz < rigZ.length; iz++) {
          box(grpZemin, 0.1, 1.85, 0.1, mDarkIron, rigX[ix], 0.92, rigZ[iz]);
        }
      }
      box(grpZemin, 1.5, 0.07, 0.07, mNeon, -2.1, 1.78, -1.9);
      box(grpZemin, 1.5, 0.07, 0.07, mNeon, -2.1, 1.78, -0.5);
      box(grpZemin, 0.07, 0.07, 1.5, mDarkIron, -2.8, 1.78, -1.2);
      box(grpZemin, 0.07, 0.07, 1.5, mDarkIron, -1.4, 1.78, -1.2);
      cyl(grpZemin, 0.01, 0.01, 0.65, 8, mSteel, -2.25, 1.42, -0.5);
      cyl(grpZemin, 0.01, 0.01, 0.65, 8, mSteel, -1.95, 1.42, -0.5);
      var ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 10, 20), mNeon);
      ring1.position.set(-2.25, 1.05, -0.5);
      grpZemin.add(ring1);
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 10, 20), mNeon);
      ring2.position.set(-1.95, 1.05, -0.5);
      grpZemin.add(ring2);
      box(grpZemin, 0.45, 0.45, 0.45, mWood, -0.5, 0.225, -0.8);
      box(grpZemin, 0.35, 0.35, 0.35, mWood, -0.5, 0.175, -0.15);
      for (var kb = 0; kb < 3; kb++) {
        var kBall = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mDarkIron);
        kBall.position.set(-2.8 + kb * 0.32, 0.12, 0.55);
        grpZemin.add(kBall);
      }
      box(grpZemin, 2.3, 0.82, 0.65, mPad, 1.8, 0.41, -1.85);
      box(grpZemin, 2.38, 0.07, 0.72, mDarkIron, 1.8, 0.84, -1.85);
      box(grpZemin, 2.3, 0.05, 0.05, mNeon, 1.8, 0.75, -1.51);
      box(grpZemin, 0.4, 0.35, 0.3, mSteel, 2.4, 1.04, -1.95);
      for (var st = 0; st < 3; st++) {
        var sx = 1.1 + st * 0.7;
        cyl(grpZemin, 0.03, 0.03, 0.55, 10, mSteel, sx, 0.28, -1.05);
        cyl(grpZemin, 0.17, 0.17, 0.07, 16, mNeon, sx, 0.57, -1.05);
      }
      cyl(grpZemin, 0.48, 0.52, 0.08, 24, mPad, 2.75, 0.04, 0.05);
      box(grpZemin, 0.1, 1.15, 0.12, mSteel, 2.75, 0.6, -0.22);
      box(grpZemin, 0.42, 0.26, 0.06, mCyanGlow, 2.75, 1.18, -0.16, -0.35, 0, 0);

      // 1. KAT
      var grpKat1 = new THREE.Group();
      buildBaseShell(grpKat1);
      function addPowerRack(parent, cx, cz) {
        var oxArr = [-0.55, 0.55];
        var ozArr = [-0.5, 0.5];
        for (var u = 0; u < oxArr.length; u++) {
          for (var v = 0; v < ozArr.length; v++) {
            box(parent, 0.09, 1.75, 0.09, mDarkIron, cx + oxArr[u], 0.87, cz + ozArr[v]);
          }
        }
        box(parent, 1.2, 0.07, 0.07, mNeon, cx, 1.72, cz + 0.5);
        box(parent, 1.2, 0.07, 0.07, mDarkIron, cx, 1.72, cz - 0.5);
        box(parent, 0.07, 0.07, 1.05, mDarkIron, cx - 0.55, 1.72, cz);
        box(parent, 0.07, 0.07, 1.05, mDarkIron, cx + 0.55, 1.72, cz);
        cyl(parent, 0.025, 0.025, 1.75, 12, mSteel, cx, 0.92, cz + 0.35, 0, 0, Math.PI / 2);
        cyl(parent, 0.22, 0.22, 0.08, 16, mDarkIron, cx - 0.72, 0.92, cz + 0.35, 0, 0, Math.PI / 2);
        cyl(parent, 0.22, 0.22, 0.08, 16, mDarkIron, cx + 0.72, 0.92, cz + 0.35, 0, 0, Math.PI / 2);
        cyl(parent, 0.16, 0.16, 0.09, 16, mNeon, cx - 0.72, 0.92, cz + 0.35, 0, 0, Math.PI / 2);
        cyl(parent, 0.16, 0.16, 0.09, 16, mNeon, cx + 0.72, 0.92, cz + 0.35, 0, 0, Math.PI / 2);
        box(parent, 0.34, 0.1, 1.05, mPad, cx, 0.38, cz + 0.05);
        box(parent, 0.12, 0.35, 0.12, mDarkIron, cx, 0.18, cz - 0.3);
        box(parent, 0.12, 0.35, 0.12, mDarkIron, cx, 0.18, cz + 0.4);
      }
      addPowerRack(grpKat1, -2.35, -1.35);
      addPowerRack(grpKat1, -0.55, -1.35);
      box(grpKat1, 2.2, 0.07, 1.5, mDarkIron, -1.55, 0.035, 1.35);
      box(grpKat1, 0.95, 0.076, 1.46, mWood, -1.55, 0.038, 1.35);
      cyl(grpKat1, 0.028, 0.028, 1.85, 12, mSteel, -1.55, 0.25, 1.35, 0, 0, Math.PI / 2);
      var dlPlates = [-0.78, -0.66, 0.66, 0.78];
      for (var dp = 0; dp < dlPlates.length; dp++) {
        cyl(grpKat1, 0.24, 0.24, 0.07, 18, mDarkIron, -1.55 + dlPlates[dp], 0.25, 1.35, 0, 0, Math.PI / 2);
      }
      cyl(grpKat1, 0.14, 0.14, 0.08, 16, mNeon, -2.33, 0.25, 1.35, 0, 0, Math.PI / 2);
      cyl(grpKat1, 0.14, 0.14, 0.08, 16, mNeon, -0.77, 0.25, 1.35, 0, 0, Math.PI / 2);
      box(grpKat1, 0.42, 0.62, 2.1, mDarkIron, -3.28, 0.31, 1.15);
      for (var db = 0; db < 5; db++) {
        cyl(grpKat1, 0.09, 0.09, 0.28, 12, mSteel, -3.25, 0.68, 0.35 + db * 0.4, 0, 0, Math.PI / 2);
      }
      for (var tm = 0; tm < 4; tm++) {
        var tx = 0.85 + tm * 0.82;
        box(grpKat1, 0.56, 0.12, 1.45, mDarkIron, tx, 0.06, 1.3);
        box(grpKat1, 0.44, 0.13, 1.28, mPad, tx, 0.065, 1.34);
        box(grpKat1, 0.06, 0.85, 0.08, mSteel, tx - 0.24, 0.48, 0.68, -0.15, 0, 0);
        box(grpKat1, 0.06, 0.85, 0.08, mSteel, tx + 0.24, 0.48, 0.68, -0.15, 0, 0);
        box(grpKat1, 0.56, 0.3, 0.12, mDarkIron, tx, 0.95, 0.62, -0.4, 0, 0);
        box(grpKat1, 0.42, 0.18, 0.04, mNeon, tx, 0.96, 0.67, -0.4, 0, 0);
      }
      for (var lk = 0; lk < 5; lk++) {
        var lx = 1.05 + lk * 0.52;
        box(grpKat1, 0.48, 1.55, 0.5, mPad, lx, 0.78, -2.35);
        box(grpKat1, 0.04, 0.22, 0.05, mNeon, lx + 0.15, 0.9, -2.08);
      }

      // 2. KAT
      var grpKat2 = new THREE.Group();
      buildBaseShell(grpKat2);
      for (var rf = 0; rf < 3; rf++) {
        var rz = -1.6 + rf * 1.15;
        box(grpKat2, 1.85, 0.22, 0.65, mWood, -2.15, 0.24, rz);
        box(grpKat2, 0.08, 0.22, 0.08, mDarkIron, -3.0, 0.11, rz - 0.26);
        box(grpKat2, 0.08, 0.22, 0.08, mDarkIron, -1.3, 0.11, rz - 0.26);
        box(grpKat2, 0.08, 0.22, 0.08, mDarkIron, -3.0, 0.11, rz + 0.26);
        box(grpKat2, 0.08, 0.22, 0.08, mDarkIron, -1.3, 0.11, rz + 0.26);
        box(grpKat2, 0.95, 0.09, 0.54, mPad, -2.25, 0.39, rz);
        box(grpKat2, 0.06, 0.32, 0.58, mNeon, -1.32, 0.45, rz);
      }
      for (var ym = 0; ym < 2; ym++) {
        box(grpKat2, 1.3, 0.03, 0.55, mPad, -2.2, 0.02, 1.7 + ym * 0.72);
        box(grpKat2, 1.32, 0.02, 0.57, mNeon, -2.2, 0.01, 1.7 + ym * 0.72);
      }
      var yBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 22), mNeon);
      yBall.position.set(-0.9, 0.28, 1.95);
      grpKat2.add(yBall);
      box(grpKat2, 0.35, 1.75, 0.35, mDarkIron, -0.3, 0.88, -2.1);
      box(grpKat2, 0.35, 1.75, 0.35, mDarkIron, 1.3, 0.88, -2.1);
      box(grpKat2, 1.9, 0.1, 0.1, mNeon, 0.5, 1.72, -2.1);
      box(grpKat2, 0.22, 0.95, 0.22, mSteel, -0.3, 0.55, -2.1);
      box(grpKat2, 0.22, 0.95, 0.22, mSteel, 1.3, 0.55, -2.1);
      box(grpKat2, 0.36, 0.12, 1.0, mPad, 0.5, 0.36, -1.1);
      box(grpKat2, 1.85, 1.75, 0.12, mCedar, 2.75, 0.88, -2.55);
      box(grpKat2, 0.12, 1.75, 1.75, mCedar, 3.62, 0.88, -1.7);
      box(grpKat2, 0.12, 1.75, 1.75, mCedar, 1.88, 0.88, -1.7);
      box(grpKat2, 1.85, 0.1, 1.75, mCedar, 2.75, 1.76, -1.7);
      box(grpKat2, 1.65, 1.65, 0.05, mGlass, 2.75, 0.85, -0.84);
      box(grpKat2, 1.55, 0.1, 0.45, mWood, 2.75, 0.65, -2.25);
      box(grpKat2, 1.55, 0.1, 0.4, mWood, 2.75, 0.35, -1.85);
      cyl(grpKat2, 0.18, 0.18, 0.42, 14, mDarkIron, 2.25, 0.22, -1.25);
      cyl(grpKat2, 0.15, 0.15, 0.1, 14, mWarmGlow, 2.25, 0.46, -1.25);
      var saunaLight = new THREE.PointLight(0xFF8C00, 2.4, 5.5);
      saunaLight.position.set(2.7, 1.1, -1.6);
      grpKat2.add(saunaLight);
      box(grpKat2, 2.1, 0.55, 1.65, mPad, 2.35, 0.28, 1.45);
      box(grpKat2, 1.82, 0.48, 1.38, mIce, 2.35, 0.32, 1.45);
      box(grpKat2, 2.16, 0.06, 0.06, mCyanGlow, 2.35, 0.56, 2.28);
      box(grpKat2, 2.16, 0.06, 0.06, mCyanGlow, 2.35, 0.56, 0.62);

      var floorGroups = { zemin: grpZemin, kat1: grpKat1, kat2: grpKat2 };
      rootGroup.add(grpZemin);
      rootGroup.add(grpKat1);
      rootGroup.add(grpKat2);

      var activeFloorKey = currentFloor;
      var transitionProgress = 1;
      function showFloor3D(key) {
        activeFloorKey = key;
        var keys = Object.keys(floorGroups);
        for (var fk = 0; fk < keys.length; fk++) {
          floorGroups[keys[fk]].visible = (keys[fk] === key);
        }
        transitionProgress = 0;
      }
      switch3DFloor = showFloor3D;

      var autoSpin = true;
      var camTargetPos = new THREE.Vector3(6.8, 5.8, 7.6);
      var btnIso = document.getElementsByClassName('ts-cam-iso')[0];
      var btnTop = document.getElementsByClassName('ts-cam-top')[0];
      var btnSpin = document.getElementsByClassName('ts-cam-spin')[0];
      function updateSpinText() {
        if (btnSpin) btnSpin.textContent = 'Oto Dönüş: ' + (autoSpin ? 'Açık' : 'Kapalı');
      }
      if (btnIso) btnIso.addEventListener('click', function () { camTargetPos.set(6.8, 5.8, 7.6); });
      if (btnTop) btnTop.addEventListener('click', function () { camTargetPos.set(0.2, 11.2, 2.2); });
      if (btnSpin) btnSpin.addEventListener('click', function () { autoSpin = !autoSpin; updateSpinText(); });

      var isDown = false, prevX = 0, prevY = 0;
      stage.addEventListener('pointerdown', function (e) { isDown = true; prevX = e.clientX; prevY = e.clientY; });
      window.addEventListener('pointerup', function () { isDown = false; });
      window.addEventListener('pointermove', function (e) {
        if (!isDown) return;
        autoSpin = false;
        updateSpinText();
        rootGroup.rotation.y += (e.clientX - prevX) * 0.01;
        var nextX = rootGroup.rotation.x + (e.clientY - prevY) * 0.004;
        rootGroup.rotation.x = Math.max(-0.25, Math.min(0.45, nextX));
        prevX = e.clientX;
        prevY = e.clientY;
      });

      function syncSize() {
        var nw = stage.clientWidth;
        var nh = stage.clientHeight;
        if (!nw || !nh) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
      window.addEventListener('resize', syncSize);
      setTimeout(syncSize, 250);
      showFloor3D(currentFloor);

      function animate() {
        requestAnimationFrame(animate);
        if (autoSpin && !isDown) {
          rootGroup.rotation.y += 0.0045;
        }
        if (transitionProgress < 1) {
          transitionProgress = Math.min(1, transitionProgress + 0.07);
          var ease = 1 - Math.pow(1 - transitionProgress, 3);
          var activeGrp = floorGroups[activeFloorKey];
          if (activeGrp) {
            var s = 0.86 + 0.14 * ease;
            activeGrp.scale.set(s, s, s);
            activeGrp.position.y = (1 - ease) * -0.45;
          }
        }
        camera.position.lerp(camTargetPos, 0.08);
        camera.lookAt(0, 0.45, 0);
        renderer.render(scene, camera);
      }
      animate();
    }

    var cdns = [
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
      'https://unpkg.com/three@0.128.0/build/three.min.js',
      'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
    ];
    function loadThree(idx) {
      if (typeof window.THREE !== 'undefined') { bootFloor3D(); return; }
      if (idx >= cdns.length) return;
      var sc = document.createElement('script');
      sc.src = cdns[idx];
      sc.onload = bootFloor3D;
      sc.onerror = function () { loadThree(idx + 1); };
      document.head.appendChild(sc);
    }
    loadThree(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startTesis);
  } else {
    startTesis();
  }
})();