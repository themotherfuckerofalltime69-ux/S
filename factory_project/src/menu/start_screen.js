    // ========== MODULE A: TYPELESS FATE 3D START SCREEN ==========
    (function () {
      let audioCtx = null;
      function playTone(freq = 520, duration = 0.08, type = 'sine', vol = 0.06) {
        if (!state.audioEnabled) return;
        try {
          if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.15, audioCtx.currentTime + duration);
          gain.gain.setValueAtTime(vol * (state.masterVolume / 100), audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        } catch (e) {}
      }

      function showToast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(el._t);
        el._t = setTimeout(() => el.classList.add('hidden'), 2600);
      }

      const container = document.getElementById('webgl-container');
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 1, 2000);
      const defaultCamDist = () => (window.innerWidth < 640 ? 480 : 380);
      let camSpherical = { theta: 0, phi: Math.PI / 2 - 0.04, radius: defaultCamDist() };
      let targetSpherical = { ...camSpherical };

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputEncoding = THREE.sRGBEncoding;
      container.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0x3a4078, 0.9));
      const keyLight = new THREE.DirectionalLight(0xb2baff, 1.45);
      keyLight.position.set(-120, 140, 220);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0x5560d6, 0.85);
      fillLight.position.set(160, -80, 140);
      scene.add(fillLight);
      const rimLight = new THREE.DirectionalLight(0x8892ff, 0.95);
      rimLight.position.set(0, 160, -180);
      scene.add(rimLight);

      const presets = {
        indigo: {
          primary: { color: 0x737cf5, metalness: 0.42, roughness: 0.34, wireframe: false },
          accent:  { color: 0x9aa3ff, metalness: 0.55, roughness: 0.25, wireframe: false },
          text:    { color: 0x6770eb, metalness: 0.38, roughness: 0.38, wireframe: false },
          trim:    { color: 0x828bf8, metalness: 0.45, roughness: 0.32, wireframe: false }
        },
        titanium: {
          primary: { color: 0x9aa3b2, metalness: 0.75, roughness: 0.28, wireframe: false },
          accent:  { color: 0xd0d7e3, metalness: 0.82, roughness: 0.20, wireframe: false },
          text:    { color: 0x848e9e, metalness: 0.70, roughness: 0.32, wireframe: false },
          trim:    { color: 0xb2bac9, metalness: 0.78, roughness: 0.25, wireframe: false }
        },
        obsidian: {
          primary: { color: 0x1e222b, metalness: 0.55, roughness: 0.32, wireframe: false },
          accent:  { color: 0x4b5568, metalness: 0.65, roughness: 0.24, wireframe: false },
          text:    { color: 0x282d38, metalness: 0.50, roughness: 0.36, wireframe: false },
          trim:    { color: 0x3b4252, metalness: 0.60, roughness: 0.28, wireframe: false }
        },
        wireframe: {
          primary: { color: 0x7b84f7, metalness: 0.2, roughness: 0.5, wireframe: true },
          accent:  { color: 0xa5adff, metalness: 0.2, roughness: 0.5, wireframe: true },
          text:    { color: 0x6872e8, metalness: 0.2, roughness: 0.5, wireframe: true },
          trim:    { color: 0x8e97ff, metalness: 0.2, roughness: 0.5, wireframe: true }
        }
      };

      const toonSteps = new Uint8Array([70, 155, 255]);
      const toonGradientMap = new THREE.DataTexture(toonSteps, 3, 1, THREE.LuminanceFormat);
      toonGradientMap.minFilter = THREE.NearestFilter;
      toonGradientMap.magFilter = THREE.NearestFilter;
      toonGradientMap.needsUpdate = true;

      const mats = {
        primary: new THREE.MeshStandardMaterial({ ...presets.indigo.primary, flatShading: true }),
        accent:  new THREE.MeshStandardMaterial({ ...presets.indigo.accent, flatShading: true }),
        text:    new THREE.MeshStandardMaterial({ ...presets.indigo.text, flatShading: true }),
        trim:    new THREE.MeshStandardMaterial({ ...presets.indigo.trim, flatShading: true })
      };
      const toonMats = {
        primary: new THREE.MeshToonMaterial({ color: 0x1e2430, gradientMap: toonGradientMap }),
        accent:  new THREE.MeshToonMaterial({ color: 0x354259, gradientMap: toonGradientMap }),
        text:    new THREE.MeshToonMaterial({ color: 0x242b3a, gradientMap: toonGradientMap }),
        trim:    new THREE.MeshToonMaterial({ color: 0x2d3648, gradientMap: toonGradientMap })
      };
      const mintEdgeMat = new THREE.LineBasicMaterial({ color: 0x4ef5b8, transparent: true, opacity: 0.92 });

      const compRoleMap = {
        TF_Monogram_T: 'primary', TF_Monogram_F: 'primary', TF_Reticle_Core: 'accent',
        Text_TYPELESS: 'text', Text_FATE: 'text',
        Decorative_Corner_Brackets: 'trim', Decorative_Underline_Bracket: 'trim'
      };
      const compExplodeOffset = {
        TF_Monogram_T: 6, TF_Monogram_F: 6, TF_Reticle_Core: 22,
        Text_TYPELESS: -6, Text_FATE: -6,
        Decorative_Corner_Brackets: -14, Decorative_Underline_Bracket: -16
      };

      const logoGroup = new THREE.Group();
      logoGroup.position.y = 18;
      scene.add(logoGroup);

      const compMeshes = {};
      const edgeOutlines = [];
      for (const [name, data] of Object.entries(MESH_DATA)) {
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(data.v, 3));
        geom.setIndex(data.f);
        geom.computeVertexNormals();
        const role = compRoleMap[name] || 'primary';
        const mesh = new THREE.Mesh(geom, mats[role]);
        mesh.name = name;
        mesh.userData.role = role;

        const edgesGeom = new THREE.EdgesGeometry(geom, 24);
        const edgesLine = new THREE.LineSegments(edgesGeom, mintEdgeMat);
        edgesLine.scale.setScalar(1.001);
        edgesLine.visible = false;
        mesh.add(edgesLine);
        edgeOutlines.push(edgesLine);

        logoGroup.add(mesh);
        compMeshes[name] = mesh;
      }

      const pCount = 140;
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 420;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 320;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 260 - 40;
      }
      const pGeom = new THREE.BufferGeometry();
      pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const particles = new THREE.Points(pGeom, new THREE.PointsMaterial({ color: 0x7b84f7, size: 1.4, transparent: true, opacity: 0.4 }));
      scene.add(particles);

      const tacBoxMat = new THREE.LineBasicMaterial({ color: 0x4ef5b8, transparent: true, opacity: 0.95 });
      const tacBoxGroup = new THREE.Group();
      tacBoxGroup.visible = false;
      logoGroup.add(tacBoxGroup);

      function buildCornerBracketBox(box3, pad = 2.2) {
        while (tacBoxGroup.children.length) {
          const c = tacBoxGroup.children.pop();
          c.geometry.dispose();
        }
        const min = box3.min.clone().addScalar(-pad);
        const max = box3.max.clone().addScalar(pad);
        const sx = (max.x - min.x) * 0.22;
        const sy = (max.y - min.y) * 0.22;
        const sz = Math.max(3.5, (max.z - min.z) * 0.35);
        const pts = [];
        const corners = [
          [min.x, min.y, min.z,  1,  1,  1], [max.x, min.y, min.z, -1,  1,  1],
          [min.x, max.y, min.z,  1, -1,  1], [max.x, max.y, min.z, -1, -1,  1],
          [min.x, min.y, max.z,  1,  1, -1], [max.x, min.y, max.z, -1,  1, -1],
          [min.x, max.y, max.z,  1, -1, -1], [max.x, max.y, max.z, -1, -1, -1]
        ];
        for (const [cx, cy, cz, dx, dy, dz] of corners) {
          pts.push(cx, cy, cz, cx + dx * sx, cy, cz);
          pts.push(cx, cy, cz, cx, cy + dy * sy, cz);
          pts.push(cx, cy, cz, cx, cy, cz + dz * sz);
        }
        const bg = new THREE.BufferGeometry();
        bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        tacBoxGroup.add(new THREE.LineSegments(bg, tacBoxMat));
      }

      const raycaster = new THREE.Raycaster();
      const mouseNDC = new THREE.Vector2();
      let hoveredComp = null;
      let lockedComp = null;

      function updateTacticalBoxTarget() {
        const targetMesh = lockedComp || hoveredComp;
        const hudEl = document.getElementById('target-lock-hud');
        if (window.TFOrchestrator.mode !== 'start' || !state.tacticalBoxes || !targetMesh) {
          tacBoxGroup.visible = false;
          if (hudEl) hudEl.classList.add('hidden');
          return;
        }
        const geom = targetMesh.geometry;
        if (!geom.boundingBox) geom.computeBoundingBox();
        const localBox = geom.boundingBox.clone();
        localBox.translate(targetMesh.position);
        buildCornerBracketBox(localBox, 2.2);
        tacBoxGroup.visible = true;
        if (hudEl) {
          hudEl.textContent = `${lockedComp ? 'LOCKED' : 'TARGET'} // ${targetMesh.name.replace(/_/g, ' ')}`;
          hudEl.classList.remove('hidden');
        }
      }

      function applyPreset(name) {
        const p = presets[name] || presets.indigo;
        state.preset = name;
        const isObsidianToon = (name === 'obsidian');
        if (!isObsidianToon) {
          for (const k of ['primary', 'accent', 'text', 'trim']) {
            mats[k].color.setHex(p[k].color);
            mats[k].metalness = p[k].metalness;
            mats[k].roughness = p[k].roughness;
            mats[k].wireframe = p[k].wireframe;
          }
        }
        for (const mesh of Object.values(compMeshes)) {
          const role = mesh.userData.role || 'primary';
          mesh.material = isObsidianToon ? toonMats[role] : mats[role];
        }
        for (const line of edgeOutlines) line.visible = isObsidianToon;
        document.querySelectorAll('.preset-btn').forEach(b => {
          b.classList.toggle('border-indigo-400', b.dataset.preset === name);
          b.classList.toggle('bg-indigo-500/25', b.dataset.preset === name);
        });
        saveState();
      }

      function applyGrid() {
        document.getElementById('hud-grid').style.opacity = state.showGrid ? '1' : '0';
      }

      function applyAudioUI() {
        document.getElementById('audio-icon').textContent = state.audioEnabled ? '🔊' : '🔇';
        document.getElementById('audio-label').textContent = state.audioEnabled ? 'Audio On' : 'Audio Off';
      }

      function applyFpsGraphics() {
        camera.fov = Number(state.fov);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * Number(state.renderScale), 2.5));
        const fpsEl = document.getElementById('fps-readout');
        if (fpsEl) fpsEl.classList.toggle('hidden', !state.showFps);
        const startEl = document.getElementById('start-overlay');
        if (startEl) startEl.style.opacity = state.inspectMode ? '0' : String(state.hudOpacity / 100);
        if (typeof window.TFOrchestrator.onSettingsUpdated === 'function') {
          window.TFOrchestrator.onSettingsUpdated(state);
        }
      }

      applyPreset(state.preset);
      applyGrid();
      applyAudioUI();
      applyFpsGraphics();

      let isDragging = false;
      let lastPtr = { x: 0, y: 0 };
      let pointerNorm = { x: 0, y: 0 };
      let downPos = { x: 0, y: 0 };

      container.addEventListener('pointerdown', (e) => {
        if (window.TFOrchestrator.mode !== 'start') return;
        isDragging = true;
        lastPtr = { x: e.clientX, y: e.clientY };
        downPos = { x: e.clientX, y: e.clientY };
      });
      window.addEventListener('pointermove', (e) => {
        if (window.TFOrchestrator.mode !== 'start') return;
        pointerNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerNorm.y = (e.clientY / window.innerHeight) * 2 - 1;
        if (state.tacticalBoxes && !isDragging) {
          mouseNDC.set(pointerNorm.x, -pointerNorm.y);
          raycaster.setFromCamera(mouseNDC, camera);
          const hits = raycaster.intersectObjects(Object.values(compMeshes), false);
          const hitMesh = hits.length > 0 ? hits[0].object : null;
          if (hitMesh !== hoveredComp) {
            hoveredComp = hitMesh;
            updateTacticalBoxTarget();
          }
        }
        if (!isDragging) return;
        const dx = e.clientX - lastPtr.x;
        const dy = e.clientY - lastPtr.y;
        lastPtr = { x: e.clientX, y: e.clientY };
        const sens = 0.007 * state.sensitivity;
        const ySign = state.invertY ? 1 : -1;
        targetSpherical.theta -= dx * sens;
        targetSpherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, targetSpherical.phi + dy * sens * ySign));
      });
      window.addEventListener('pointerup', () => { isDragging = false; });

      container.addEventListener('click', (e) => {
        if (window.TFOrchestrator.mode !== 'start') return;
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
        if (!state.tacticalBoxes) return;
        mouseNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(mouseNDC, camera);
        const hits = raycaster.intersectObjects(Object.values(compMeshes), false);
        if (hits.length > 0) {
          const hit = hits[0].object;
          lockedComp = (lockedComp === hit) ? null : hit;
          playTone(lockedComp ? 720 : 480, 0.06);
        } else {
          lockedComp = null;
        }
        updateTacticalBoxTarget();
      });

      container.addEventListener('wheel', (e) => {
        if (window.TFOrchestrator.mode !== 'start') return;
        e.preventDefault();
        targetSpherical.radius = Math.max(140, Math.min(560, targetSpherical.radius + e.deltaY * 0.2));
      }, { passive: false });

      function resetCamera() {
        targetSpherical = { theta: 0, phi: Math.PI / 2 - 0.04, radius: defaultCamDist() };
        playTone(620, 0.07);
      }
      container.addEventListener('dblclick', () => { if (window.TFOrchestrator.mode === 'start') resetCamera(); });

      function setInspectMode(active) {
        state.inspectMode = active;
        const startOverlay = document.getElementById('start-overlay');
        const inspectBar = document.getElementById('inspect-bar');
        const btnToggle = document.getElementById('btn-inspect-toggle');
        if (active) {
          startOverlay.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
          inspectBar.classList.remove('hidden');
          inspectBar.classList.add('flex');
          btnToggle.textContent = 'Exit Inspect';
          logoGroup.position.y = 0;
        } else {
          startOverlay.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-4');
          inspectBar.classList.add('hidden');
          inspectBar.classList.remove('flex');
          btnToggle.textContent = '3D Inspect';
          logoGroup.position.y = 18;
        }
        playTone(540, 0.07);
      }

      document.getElementById('btn-inspect-toggle').addEventListener('click', () => setInspectMode(!state.inspectMode));
      document.getElementById('btn-exit-inspect').addEventListener('click', () => setInspectMode(false));
      document.getElementById('btn-reset-cam').addEventListener('click', resetCamera);

      document.getElementById('btn-explode').addEventListener('click', () => {
        state.exploded = !state.exploded;
        document.getElementById('btn-explode').classList.toggle('bg-indigo-500/25', state.exploded);
        playTone(state.exploded ? 680 : 440, 0.09);
        saveState();
      });

      document.getElementById('btn-box-hl').addEventListener('click', () => {
        state.tacticalBoxes = !state.tacticalBoxes;
        const b = document.getElementById('btn-box-hl');
        b.classList.toggle('bg-emerald-500/15', state.tacticalBoxes);
        b.classList.toggle('border-emerald-400/50', state.tacticalBoxes);
        if (!state.tacticalBoxes) lockedComp = null;
        updateTacticalBoxTarget();
        playTone(state.tacticalBoxes ? 660 : 420, 0.07);
        saveState();
      });

      document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          applyPreset(btn.dataset.preset);
          playTone(580, 0.06);
        });
      });

      document.getElementById('btn-audio').addEventListener('click', () => {
        state.audioEnabled = !state.audioEnabled;
        applyAudioUI();
        applyFpsGraphics();
        saveState();
        if (state.audioEnabled) playTone(660, 0.1, 'triangle', 0.08);
      });

      // Shared Modal Controller
      const backdrop = document.getElementById('modal-backdrop');
      const modalTitle = document.getElementById('modal-title');
      const modalBody = document.getElementById('modal-body');

      function openModal(title, htmlContent) {
        modalTitle.textContent = title;
        modalBody.innerHTML = htmlContent;
        backdrop.classList.remove('hidden');
        backdrop.classList.add('flex');
        playTone(560, 0.07);
      }
      function closeModal() {
        backdrop.classList.add('hidden');
        backdrop.classList.remove('flex');
      }
      document.getElementById('btn-close-modal').addEventListener('click', closeModal);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

      function launchOperation(modeLabel, npcAggressive = false) {
        closeModal();
        playTone(740, 0.16, 'triangle', 0.09);
        document.getElementById('target-lock-hud').classList.add('hidden');
        window.TFOrchestrator.mode = 'playing';
        document.getElementById('start-shell').classList.add('hidden');
        document.getElementById('game-stage').classList.remove('hidden');
        if (typeof window.TFOrchestrator.launchArena === 'function') {
          window.TFOrchestrator.launchArena(modeLabel, npcAggressive);
        }
        showToast(`Deployed: ${modeLabel}`);
      }

      window.TFOrchestrator.returnToTitle = () => {
        window.TFOrchestrator.mode = 'start';
        document.getElementById('game-stage').classList.add('hidden');
        document.getElementById('start-shell').classList.remove('hidden');
        applyFpsGraphics();
        resetCamera();
      };

      document.getElementById('btn-press-start').addEventListener('click', () => launchOperation('MIDNIGHT STRIKE'));
      document.getElementById('btn-continue').addEventListener('click', () => {
        openModal('Continue Session', `
          <div class="p-3 rounded border border-indigo-400/25 bg-indigo-950/30 space-y-1.5">
            <div class="text-xs text-indigo-300 uppercase tracking-widest">Active Save Slot 01</div>
            <div class="font-display text-base font-semibold text-white">${state.lastSector}</div>
            <div class="text-xs text-indigo-200/70">Loadout: KINETIX X-PRO · TypeBlast Rifle</div>
          </div>
          <button id="modal-resume-btn" type="button" class="hud-btn hud-btn-primary w-full py-2.5 rounded font-display tracking-widest uppercase font-semibold text-white">
            Deploy to Sector
          </button>
        `);
        document.getElementById('modal-resume-btn').addEventListener('click', () => launchOperation(state.lastSector));
      });

      document.getElementById('btn-modes').addEventListener('click', () => {
        openModal('Select Operation', `
          <div class="space-y-2">
            <button data-op="Midnight Strike · Guard Patrol" data-agg="0" class="op-choice hud-btn w-full text-left p-3 rounded">
              <div class="font-display font-bold tracking-wider text-white uppercase">Midnight Strike — Guard Patrol</div>
              <div class="text-xs text-indigo-200/70">Autonomous Mannequin patrols with vision-cone engagement</div>
            </button>
            <button data-op="Tactical Arena · Aggressive" data-agg="1" class="op-choice hud-btn w-full text-left p-3 rounded">
              <div class="font-display font-bold tracking-wider text-white uppercase">Tactical Arena — Aggressive</div>
              <div class="text-xs text-indigo-200/70">Immediate hostile pursuit and rapid wave escalation</div>
            </button>
          </div>
        `);
        modalBody.querySelectorAll('.op-choice').forEach(btn => {
          btn.addEventListener('click', () => {
            state.lastSector = btn.dataset.op.toUpperCase();
            saveState();
            launchOperation(btn.dataset.op, btn.dataset.agg === '1');
          });
        });
      });

      let activeSettingsTab = 'graphics';
      function renderFpsSettings() {
        const tabs = [
          { id: 'graphics', label: 'Graphics' },
          { id: 'controls', label: 'Controls' },
          { id: 'audio', label: 'Audio' },
          { id: 'hud', label: 'HUD' }
        ];
        const tabBar = `<div class="grid grid-cols-4 gap-1.5 mb-3">${tabs.map(t =>
          `<button data-stab="${t.id}" type="button" class="stab-btn py-1.5 rounded text-xs font-display font-semibold tracking-wider uppercase border ${activeSettingsTab === t.id ? 'bg-indigo-500/30 border-indigo-400 text-white' : 'bg-indigo-950/20 border-indigo-400/20 text-indigo-200/75'}">${t.label}</button>`
        ).join('')}</div>`;

        let bodyHtml = '';
        if (activeSettingsTab === 'graphics') {
          bodyHtml = `
            <div class="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>Field of View (FOV)</span><span id="val-fov" class="text-indigo-300 font-mono">${state.fov}°</span></div>
                <input id="fps-fov" type="range" min="25" max="75" step="1" value="${state.fov}" class="w-full accent-indigo-400" />
              </div>
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>Render Scale</span><span id="val-scale" class="text-indigo-300 font-mono">${Number(state.renderScale).toFixed(2)}×</span></div>
                <input id="fps-scale" type="range" min="0.5" max="2.0" step="0.25" value="${state.renderScale}" class="w-full accent-indigo-400" />
              </div>
              <div class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <span class="text-xs">Frame Rate Limit</span>
                <select id="fps-cap" class="bg-[#0b0f1a] border border-indigo-400/30 rounded px-2 py-1 text-xs text-indigo-100">
                  ${['60 FPS', '120 FPS', '144 FPS', 'Unlimited'].map(v => `<option value="${v}" ${state.fpsCap === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="text-xs text-indigo-300 uppercase tracking-wider mb-2">3D Shader Material</div>
                <div class="grid grid-cols-2 gap-1.5">
                  ${['indigo', 'titanium', 'obsidian', 'wireframe'].map(p =>
                    `<button data-sp="${p}" type="button" class="sp-btn hud-btn py-1.5 rounded text-xs capitalize ${state.preset === p ? 'border-indigo-400 bg-indigo-500/25' : ''}">${p === 'indigo' ? 'Nomad Indigo' : p}</button>`
                  ).join('')}
                </div>
              </div>
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Exploded 3D Relief</span>
                <input id="set-explode" type="checkbox" ${state.exploded ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
            </div>`;
        } else if (activeSettingsTab === 'controls') {
          bodyHtml = `
            <div class="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>Look / Orbit Sensitivity</span><span id="val-sens" class="text-indigo-300 font-mono">${Number(state.sensitivity).toFixed(2)}</span></div>
                <input id="fps-sens" type="range" min="0.25" max="2.5" step="0.05" value="${state.sensitivity}" class="w-full accent-indigo-400" />
              </div>
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>Aim / Orbit Smoothing</span><span id="val-smooth" class="text-indigo-300 font-mono">${Number(state.smoothing).toFixed(2)}</span></div>
                <input id="fps-smooth" type="range" min="0.03" max="0.25" step="0.01" value="${state.smoothing}" class="w-full accent-indigo-400" />
              </div>
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Invert Y-Axis</span>
                <input id="fps-inverty" type="checkbox" ${state.invertY ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Auto-Orbit Idle Sway</span>
                <input id="set-orbit" type="checkbox" ${state.autoOrbit ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
              <div class="grid grid-cols-2 gap-2">
                <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 text-xs">
                  <div class="text-indigo-300/80 mb-1">Sprint Behavior</div>
                  <select id="fps-sprint" class="w-full bg-[#0b0f1a] border border-indigo-400/30 rounded px-2 py-1 text-xs text-indigo-100">
                    <option value="Toggle" ${state.sprintMode === 'Toggle' ? 'selected' : ''}>Toggle</option>
                    <option value="Hold" ${state.sprintMode === 'Hold' ? 'selected' : ''}>Hold</option>
                  </select>
                </div>
                <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 text-xs">
                  <div class="text-indigo-300/80 mb-1">Crouch Behavior</div>
                  <select id="fps-crouch" class="w-full bg-[#0b0f1a] border border-indigo-400/30 rounded px-2 py-1 text-xs text-indigo-100">
                    <option value="Hold" ${state.crouchMode === 'Hold' ? 'selected' : ''}>Hold</option>
                    <option value="Toggle" ${state.crouchMode === 'Toggle' ? 'selected' : ''}>Toggle</option>
                  </select>
                </div>
              </div>
            </div>`;
        } else if (activeSettingsTab === 'audio') {
          bodyHtml = `
            <div class="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>UI &amp; Tactical Synth SFX</span>
                <input id="fps-audio" type="checkbox" ${state.audioEnabled ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>Master Volume</span><span id="val-vol" class="text-indigo-300 font-mono">${state.masterVolume}%</span></div>
                <input id="fps-vol" type="range" min="0" max="100" step="5" value="${state.masterVolume}" class="w-full accent-indigo-400" />
              </div>
              <div class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <span class="text-xs">Dynamic Audio Mix</span>
                <select id="fps-mix" class="bg-[#0b0f1a] border border-indigo-400/30 rounded px-2 py-1 text-xs text-indigo-100">
                  ${['Tactical', 'Night Mode', 'Studio Reference'].map(v => `<option value="${v}" ${state.audioMix === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
            </div>`;
        } else {
          bodyHtml = `
            <div class="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Show Live FPS Counter</span>
                <input id="fps-showfps" type="checkbox" ${state.showFps ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Tactical HUD Grid</span>
                <input id="set-grid" type="checkbox" ${state.showGrid ? 'checked' : ''} class="accent-indigo-400 w-4 h-4" />
              </label>
              <label class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20 cursor-pointer text-xs">
                <span>Tactical 3D Box Highlight</span>
                <input id="fps-tacbox" type="checkbox" ${state.tacticalBoxes ? 'checked' : ''} class="accent-emerald-400 w-4 h-4" />
              </label>
              <div class="flex items-center justify-between p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <span class="text-xs">Crosshair Style</span>
                <select id="fps-xhair" class="bg-[#0b0f1a] border border-indigo-400/30 rounded px-2 py-1 text-xs text-indigo-100">
                  ${['Reticle', 'Precision Dot', 'Dynamic Cross', 'Off'].map(v => `<option value="${v}" ${state.crosshair === v ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
              <div class="p-2.5 rounded border border-indigo-400/20 bg-indigo-950/20">
                <div class="flex justify-between text-xs mb-1"><span>HUD Opacity</span><span id="val-hudop" class="text-indigo-300 font-mono">${state.hudOpacity}%</span></div>
                <input id="fps-hudop" type="range" min="40" max="100" step="5" value="${state.hudOpacity}" class="w-full accent-indigo-400" />
              </div>
            </div>`;
        }

        const footer = `
          <div class="flex items-center justify-between pt-3 mt-3 border-t border-indigo-400/20">
            <button id="fps-reset-defaults" type="button" class="hud-btn px-3 py-1.5 rounded text-xs text-rose-200 border-rose-400/30">Reset Defaults</button>
            <button id="fps-apply-close" type="button" class="hud-btn hud-btn-primary px-4 py-1.5 rounded text-xs font-semibold uppercase tracking-wider text-white">Apply</button>
          </div>`;

        openModal('FPS Settings', tabBar + bodyHtml + footer);

        modalBody.querySelectorAll('.stab-btn').forEach(b => {
          b.addEventListener('click', () => { activeSettingsTab = b.dataset.stab; playTone(520, 0.05); renderFpsSettings(); });
        });

        const bind = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
        bind('fps-fov', 'input', (e) => { state.fov = Number(e.target.value); document.getElementById('val-fov').textContent = state.fov + '°'; applyFpsGraphics(); saveState(); });
        bind('fps-scale', 'input', (e) => { state.renderScale = Number(e.target.value); document.getElementById('val-scale').textContent = state.renderScale.toFixed(2) + '×'; applyFpsGraphics(); saveState(); });
        bind('fps-cap', 'change', (e) => { state.fpsCap = e.target.value; saveState(); });
        bind('set-explode', 'change', (e) => { state.exploded = e.target.checked; saveState(); });
        modalBody.querySelectorAll('.sp-btn').forEach(b => {
          b.addEventListener('click', () => { applyPreset(b.dataset.sp); playTone(580, 0.06); renderFpsSettings(); });
        });
        bind('fps-sens', 'input', (e) => { state.sensitivity = Number(e.target.value); document.getElementById('val-sens').textContent = state.sensitivity.toFixed(2); saveState(); });
        bind('fps-smooth', 'input', (e) => { state.smoothing = Number(e.target.value); document.getElementById('val-smooth').textContent = state.smoothing.toFixed(2); saveState(); });
        bind('fps-inverty', 'change', (e) => { state.invertY = e.target.checked; saveState(); });
        bind('set-orbit', 'change', (e) => { state.autoOrbit = e.target.checked; saveState(); });
        bind('fps-sprint', 'change', (e) => { state.sprintMode = e.target.value; saveState(); });
        bind('fps-crouch', 'change', (e) => { state.crouchMode = e.target.value; saveState(); });
        bind('fps-audio', 'change', (e) => { state.audioEnabled = e.target.checked; applyAudioUI(); applyFpsGraphics(); saveState(); if (state.audioEnabled) playTone(640, 0.08); });
        bind('fps-vol', 'input', (e) => { state.masterVolume = Number(e.target.value); document.getElementById('val-vol').textContent = state.masterVolume + '%'; saveState(); });
        bind('fps-mix', 'change', (e) => { state.audioMix = e.target.value; saveState(); });
        bind('fps-showfps', 'change', (e) => { state.showFps = e.target.checked; applyFpsGraphics(); saveState(); });
        bind('set-grid', 'change', (e) => { state.showGrid = e.target.checked; applyGrid(); saveState(); });
        bind('fps-tacbox', 'change', (e) => { state.tacticalBoxes = e.target.checked; if (!state.tacticalBoxes) lockedComp = null; updateTacticalBoxTarget(); saveState(); });
        bind('fps-xhair', 'change', (e) => { state.crosshair = e.target.value; applyFpsGraphics(); saveState(); });
        bind('fps-hudop', 'input', (e) => { state.hudOpacity = Number(e.target.value); document.getElementById('val-hudop').textContent = state.hudOpacity + '%'; applyFpsGraphics(); saveState(); });
        bind('fps-reset-defaults', 'click', () => {
          state = { ...defaultState };
          applyPreset(state.preset); applyGrid(); applyAudioUI(); applyFpsGraphics(); saveState();
          playTone(460, 0.08); renderFpsSettings(); showToast('FPS settings reset to defaults');
        });
        bind('fps-apply-close', 'click', () => { closeModal(); playTone(640, 0.07); showToast('Settings applied'); });
      }

      window.TFOrchestrator.openSettings = renderFpsSettings;
      document.getElementById('btn-settings').addEventListener('click', renderFpsSettings);

      window.addEventListener('keydown', (e) => {
        if (window.TFOrchestrator.mode !== 'start') return;
        if (e.key === 'Enter' && backdrop.classList.contains('hidden') && !state.inspectMode) {
          launchOperation('MIDNIGHT STRIKE');
        } else if (e.key === 'Escape') {
          closeModal();
        }
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();
      let fpsFrames = 0;
      let fpsLast = performance.now();
      function animateStart() {
        requestAnimationFrame(animateStart);
        if (window.TFOrchestrator.mode !== 'start') return;

        const now = performance.now();
        fpsFrames++;
        if (now - fpsLast >= 500) {
          const fpsVal = Math.round((fpsFrames * 1000) / (now - fpsLast));
          const fpsEl = document.getElementById('fps-readout');
          if (fpsEl && state.showFps) fpsEl.textContent = `· ${fpsVal} FPS`;
          fpsFrames = 0;
          fpsLast = now;
        }
        const t = clock.getElapsedTime();

        if (state.autoOrbit && !isDragging && !state.inspectMode) {
          targetSpherical.theta = Math.sin(t * 0.45) * 0.16 + pointerNorm.x * 0.14;
          targetSpherical.phi = (Math.PI / 2 - 0.04) + Math.cos(t * 0.35) * 0.04 + pointerNorm.y * 0.08;
        }

        const sm = state.smoothing;
        camSpherical.theta += (targetSpherical.theta - camSpherical.theta) * sm;
        camSpherical.phi += (targetSpherical.phi - camSpherical.phi) * sm;
        camSpherical.radius += (targetSpherical.radius - camSpherical.radius) * sm;

        const sinPhi = Math.sin(camSpherical.phi);
        camera.position.x = camSpherical.radius * sinPhi * Math.sin(camSpherical.theta);
        camera.position.y = camSpherical.radius * Math.cos(camSpherical.phi);
        camera.position.z = camSpherical.radius * sinPhi * Math.cos(camSpherical.theta);
        camera.lookAt(0, state.inspectMode ? 0 : -14, 0);

        let moved = false;
        for (const [name, mesh] of Object.entries(compMeshes)) {
          const targetZ = state.exploded ? (compExplodeOffset[name] || 0) : 0;
          const diff = targetZ - mesh.position.z;
          if (Math.abs(diff) > 0.01) {
            mesh.position.z += diff * 0.1;
            moved = true;
          }
        }
        if (moved && tacBoxGroup.visible) updateTacticalBoxTarget();

        particles.rotation.y = t * 0.015;
        renderer.render(scene, camera);
      }
      window.addEventListener('DOMContentLoaded', animateStart);
    })();

