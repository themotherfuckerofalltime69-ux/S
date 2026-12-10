            window.addEventListener('keydown', e => {
                keys[e.code] = true;
                if (e.code === 'KeyR') startReload();
                if (e.code === 'KeyE') interactNearestTerminal();
                if (e.code === 'KeyF' && player.active) { ensureAudio(); keys['KeyF'] = true; firePlayer(); }
                if (e.code === 'KeyB') {
                    player.fullAuto = !player.fullAuto;
                    document.getElementById('btn-fire-mode').textContent = player.fullAuto ? 'Fire: FULL AUTO' : 'Fire: SEMI';
                    document.getElementById('ui-firemode').textContent = player.fullAuto ? 'FULL AUTO' : 'SEMI';
                }
                if (e.code === 'KeyV') {
                    player.ads = !player.ads;
                    document.getElementById('crosshair').classList.toggle('ads', player.ads);
                }
                if (e.code === 'Space' && player.active) {
                    triggerJump();
                }
            });
            window.addEventListener('keyup', e => { keys[e.code] = false; });

            let mouseDown = false;
            let lastMouseX = null, lastMouseY = null;
            canvas.addEventListener('mousedown', e => {
                if (!player.active) return;
                ensureAudio();
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
                if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
                    try {
                        const res = canvas.requestPointerLock();
                        if (res && typeof res.catch === 'function') res.catch(() => {});
                    } catch (_) {}
                }
                // Left-click on canvas looks/locks pointer without firing; use FIRE button or F
                if (e.button === 2) {
                    player.ads = true;
                    document.getElementById('crosshair').classList.add('ads');
                }
            });
            window.addEventListener('mouseup', e => {
                if (e.button === 0) mouseDown = false;
                if (e.button === 2) {
                    player.ads = false;
                    document.getElementById('crosshair').classList.remove('ads');
                }
            });
            canvas.addEventListener('contextmenu', e => e.preventDefault());

            window.addEventListener('mousemove', e => {
                if (!player.active) { lastMouseX = null; lastMouseY = null; return; }
                const locked = (document.pointerLockElement === canvas);
                let dx = 0, dy = 0;
                if (locked) {
                    dx = e.movementX || 0;
                    dy = e.movementY || 0;
                } else {
                    if (lastMouseX !== null && lastMouseY !== null) {
                        dx = e.clientX - lastMouseX;
                        dy = e.clientY - lastMouseY;
                        // Ignore sudden cursor jumps when re-entering window
                        if (Math.abs(dx) > 120 || Math.abs(dy) > 120) { dx = 0; dy = 0; }
                    }
                    lastMouseX = e.clientX;
                    lastMouseY = e.clientY;
                }
                if (dx === 0 && dy === 0) return;
                const _tfS = (window.TFOrchestrator && window.TFOrchestrator.settings) || {}; const sens = (player.ads ? 0.0018 : 0.0032) * (Number(_tfS.sensitivity) || 1.0);
                player.yaw -= dx * sens;
                const _inv = (_tfS.invertY ? -1 : 1); player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sens * _inv, -1.25, 1.25);
                spring.rotVel.y -= dx * 0.004;
                spring.rotVel.x -= dy * 0.004;
            });

            let ignoreNextDblClickUntil = 0;

            // Double-tap on canvas (desktop/pointer) for ADS
            canvas.addEventListener('dblclick', () => {
                if (!player.active) return;
                if (performance.now() < ignoreNextDblClickUntil) return;
                toggleADS();
            });

            // Touch-look swipe + Double-tap for ADS anywhere on viewport
            let lookTouchId = null, lastTouchX = 0, lastTouchY = 0;
            let tapStartX = 0, tapStartY = 0, tapStartTime = 0, lastTapTime = 0;
            window.addEventListener('touchstart', e => {
                if (e.target.closest('.hud-box, .touch-pad, #t-fire, #t-ads, #t-rel, #t-use, #t-jump, .overlay')) return;
                if (!player.active) return;
                for (const t of e.changedTouches) {
                    if (lookTouchId === null) {
                        lookTouchId = t.identifier;
                        lastTouchX = t.clientX; lastTouchY = t.clientY;
                        tapStartX = t.clientX; tapStartY = t.clientY;
                        tapStartTime = performance.now();
                    }
                }
            }, { passive: true });
            window.addEventListener('touchmove', e => {
                if (!player.active) return;
                for (const t of e.changedTouches) {
                    if (t.identifier === lookTouchId) {
                        const dx = t.clientX - lastTouchX;
                        const dy = t.clientY - lastTouchY;
                        lastTouchX = t.clientX;
                        lastTouchY = t.clientY;
                        const sens = player.ads ? 0.003 : 0.005;
                        player.yaw -= dx * sens;
                        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sens, -1.25, 1.25);
                    }
                }
            }, { passive: true });
            window.addEventListener('touchend', e => {
                for (const t of e.changedTouches) {
                    if (t.identifier === lookTouchId) {
                        const moved = Math.hypot(t.clientX - tapStartX, t.clientY - tapStartY);
                        const dur = performance.now() - tapStartTime;
                        if (moved < 18 && dur < 280) {
                            const nowT = performance.now();
                            if (nowT - lastTapTime < 340) {
                                ignoreNextDblClickUntil = nowT + 550;
                                toggleADS();
                                lastTapTime = 0;
                            } else {
                                lastTapTime = nowT;
                            }
                        }
                        lookTouchId = null;
                    }
                }
            }, { passive: true });

            // Touch bindings
            document.querySelectorAll('[data-hold]').forEach(b => {
                const code = b.getAttribute('data-hold');
                b.addEventListener('touchstart', e => { e.preventDefault(); keys[code] = true; });
                b.addEventListener('touchend', e => { e.preventDefault(); keys[code] = false; });
            });
            const tFireBtn = document.getElementById('t-fire');
            let fireTouchId = null, fireLastX = 0, fireLastY = 0;
            tFireBtn.addEventListener('touchstart', e => {
                e.preventDefault();
                ensureAudio();
                mouseDown = true;
                firePlayer();
                const t = e.changedTouches[0];
                if (t) { fireTouchId = t.identifier; fireLastX = t.clientX; fireLastY = t.clientY; }
            });
            tFireBtn.addEventListener('touchmove', e => {
                e.preventDefault();
                if (!player.active) return;
                for (const t of e.changedTouches) {
                    if (t.identifier === fireTouchId) {
                        const dx = t.clientX - fireLastX;
                        const dy = t.clientY - fireLastY;
                        fireLastX = t.clientX;
                        fireLastY = t.clientY;
                        const sens = player.ads ? 0.003 : 0.005;
                        player.yaw -= dx * sens;
                        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sens, -1.25, 1.25);
                    }
                }
            });
            tFireBtn.addEventListener('touchend', e => {
                e.preventDefault();
                mouseDown = false;
                for (const t of e.changedTouches) {
                    if (t.identifier === fireTouchId) fireTouchId = null;
                }
            });
            tFireBtn.addEventListener('touchcancel', () => { mouseDown = false; fireTouchId = null; });
            tFireBtn.addEventListener('mousedown', e => {
                e.stopPropagation();
                ensureAudio();
                mouseDown = true;
                firePlayer();
            });
            tFireBtn.addEventListener('mouseup', () => { mouseDown = false; });
            tFireBtn.addEventListener('mouseleave', () => { mouseDown = false; });
            document.getElementById('t-rel').addEventListener('click', startReload);
            document.getElementById('t-use').addEventListener('click', interactNearestTerminal);
            const tJumpBtn = document.getElementById('t-jump');
            tJumpBtn.addEventListener('touchstart', e => { e.preventDefault(); triggerJump(); });
            tJumpBtn.addEventListener('click', triggerJump);
            const tAdsBtn = document.getElementById('t-ads');
            let lastTouchAds = 0;
            tAdsBtn.addEventListener('touchstart', e => {
                e.preventDefault();
                e.stopPropagation();
                lastTouchAds = performance.now();
                toggleADS();
            });
            tAdsBtn.addEventListener('click', e => {
                e.stopPropagation();
                if (performance.now() - lastTouchAds < 450) return;
                toggleADS();
            });

            document.getElementById('btn-npc-mode').addEventListener('click', e => {
                player.npcGuardPatrol = !player.npcGuardPatrol;
                e.target.textContent = player.npcGuardPatrol ? 'NPCs: Guard Patrol' : 'NPCs: Aggressive';
            });
            document.getElementById('btn-fire-mode').addEventListener('click', e => {
                player.fullAuto = !player.fullAuto;
                e.target.textContent = player.fullAuto ? 'Fire: FULL AUTO' : 'Fire: SEMI';
                document.getElementById('ui-firemode').textContent = player.fullAuto ? 'FULL AUTO' : 'SEMI';
            });
            document.getElementById('btn-mute').addEventListener('click', e => {
                muted = !muted;
                e.target.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
            });
            document.getElementById('btn-pause').addEventListener('click', () => {
                player.active = false;
                document.getElementById('ov-title').textContent = 'PAUSED';
                document.getElementById('btn-start').textContent = 'Resume';
                document.getElementById('overlay').classList.remove('hidden');
                if (document.pointerLockElement === canvas) document.exitPointerLock();
            });
            document.getElementById('btn-start').addEventListener('click', () => {
                ensureAudio();
                if (player.hp <= 0) {
                    enemies.forEach(e => scene.remove(e.group));
                    enemies.length = 0;
                    player.hp = 100; player.ammo = 30; player.score = 0; player.wave = 1;
                    player.pos.set(-10.0, 1.65, 0.0); player.yaw = -Math.PI / 2;
                    document.getElementById('ui-score').textContent = '0';
                    spawnWave(1);
                    updateHUD();
                }
                lastMouseX = null; lastMouseY = null; player.active = true;
                document.getElementById('overlay').classList.add('hidden');
                if (canvas.requestPointerLock) {
                    try { canvas.requestPointerLock(); } catch (_) {}
                }
            });

            function resize() {
                const w = window.innerWidth, h = window.innerHeight;
                camera.aspect = w / h; camera.updateProjectionMatrix();
                vmCamera.aspect = w / h; vmCamera.updateProjectionMatrix();
                renderer.setSize(w, h);
            }
            window.addEventListener('resize', resize);
            resize();
            spawnWave(1);

            let lastTime = performance.now();
