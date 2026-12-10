            function animate(now) {
                requestAnimationFrame(animate);
                if (window.TFOrchestrator && window.TFOrchestrator.mode !== 'playing') { lastTime = now; return; }
                const dt = Math.min((now - lastTime) / 1000, 0.05);
                lastTime = now;

                if (player.active) {
                    if (player.fireCd > 0) player.fireCd -= dt;
                    if (mouseDown || keys['KeyF']) firePlayer();
                    if (player.reloading > 0) {
                        player.reloading -= dt;
                        if (player.reloading <= 0) {
                            player.ammo = 30;
                            updateHUD();
                        }
                    }

                    // Movement
                    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
                    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
                    const move = new THREE.Vector3();
                    const turnSpd = (player.ads ? 1.3 : 2.2) * dt;
                    if (keys['ArrowLeft'])  player.yaw += turnSpd;
                    if (keys['ArrowRight']) player.yaw -= turnSpd;
                    if (keys['ArrowUp'])    player.pitch = THREE.MathUtils.clamp(player.pitch + turnSpd * 0.7, -1.25, 1.25);
                    if (keys['ArrowDown'])  player.pitch = THREE.MathUtils.clamp(player.pitch - turnSpd * 0.7, -1.25, 1.25);
                    if (keys['KeyW']) move.add(fwd);
                    if (keys['KeyS']) move.sub(fwd);
                    if (keys['KeyD']) move.add(right);
                    if (keys['KeyA']) move.sub(right);
                    const moving = move.lengthSq() > 0;
                    const spd = (keys['ShiftLeft'] ? 7.2 : 4.6) * (player.ads ? 0.6 : 1.0);
                    const targetVX = moving ? move.clone().normalize().x * spd : 0;
                    const targetVZ = moving ? move.clone().normalize().z * spd : 0;
                    const accelRate = player.grounded ? 16.0 : 3.8; // Ground traction vs realistic air inertia
                    const blend = 1 - Math.exp(-accelRate * dt);
                    player.velX = THREE.MathUtils.lerp(player.velX, targetVX, blend);
                    player.velZ = THREE.MathUtils.lerp(player.velZ, targetVZ, blend);

                    if (Math.abs(player.velX) > 0.01 || Math.abs(player.velZ) > 0.01) {
                        const isOutside = (player.pos.x > 31.5);
                        const minX = isOutside ? 32.8 : -30.8;
                        const maxX = isOutside ? 125.0 : 30.8;
                        const maxZ = isOutside ? 58.0 : 16.8;
                        player.pos.x = THREE.MathUtils.clamp(player.pos.x + player.velX * dt, minX, maxX);
                        player.pos.z = THREE.MathUtils.clamp(player.pos.z + player.velZ * dt, -maxZ, maxZ);
                        const pFeet = player.pos.y - 1.65;
                        obstacles.forEach(o => {
                            const oMin = o.minY !== undefined ? o.minY : -1;
                            const oMax = o.maxY !== undefined ? o.maxY : (o.h || 3.5);
                            if (pFeet + 1.5 > oMin && pFeet + 0.25 < oMax && Math.abs(player.pos.x - o.x) < o.hw && Math.abs(player.pos.z - o.z) < o.hd) {
                                const dx = o.hw - Math.abs(player.pos.x - o.x);
                                const dz = o.hd - Math.abs(player.pos.z - o.z);
                                if (dx < dz) { player.pos.x += (player.pos.x > o.x ? dx : -dx); player.velX = 0; }
                                else { player.pos.z += (player.pos.z > o.z ? dz : -dz); player.velZ = 0; }
                            }
                        });
                    }

                    // Coyote time & Jump buffering + Realistic Gravity & Landing Physics
                    if (player.grounded) player.coyoteTimer = 0.12;
                    else player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
                    if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

                    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
                        player.velY = 5.8;
                        player.grounded = false;
                        player.coyoteTimer = 0;
                        player.jumpBuffer = 0;
                        spring.vel.y -= 0.42;
                        spring.rotVel.x += 0.40;
                        playSFX('jump');
                    }

                    const wasGrounded = player.grounded;
                    const preLandVelY = player.velY;
                    player.velY -= 15.5 * dt;
                    player.pos.y += player.velY * dt;
                    const floorY = getFloorHeight(player.pos.x, player.pos.z, player.pos.y - 1.65);
                    if (player.pos.y <= floorY + 1.65) {
                        player.pos.y = floorY + 1.65;
                        player.velY = 0;
                        player.grounded = true;
                        if (!wasGrounded && preLandVelY < -1.8) {
                            const impact = Math.min(Math.abs(preLandVelY), 14.0);
                            player.landDipVel -= impact * 0.22;
                            spring.vel.y -= impact * 0.11;
                            spring.rotVel.x -= impact * 0.08;
                            if (impact > 2.4) playSFX('land');
                        }
                    } else if (player.pos.y > floorY + 1.72) {
                        player.grounded = false;
                    }

                    // Landing head-dip spring & subtle strafe roll
                    const dipAcc = -160.0 * player.landDip - 25.3 * player.landDipVel;
                    player.landDipVel += dipAcc * dt;
                    player.landDip = THREE.MathUtils.clamp(player.landDip + player.landDipVel * dt, -0.24, 0.08);
                    const strafeInput = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
                    player.roll = THREE.MathUtils.lerp(player.roll, -strafeInput * (player.ads ? 0.008 : 0.018), 1 - Math.exp(-10 * dt));

                    // Critically Damped Spring-Damper for Viewmodel
                    const k = 190.0, d = 2.0 * Math.sqrt(k);
                    const adsScale = player.ads ? 0.18 : 1.0;
                    let bobX = 0, bobY = 0;
                    if (moving && player.grounded) {
                        spring.bobT += dt * spd * 2.1;
                        bobX = Math.cos(spring.bobT) * 0.014 * adsScale;
                        bobY = Math.abs(Math.sin(spring.bobT)) * 0.016 * adsScale;
                    }
                    // Align STELLAR optic window center (0, 0.234, 0.02 on vmRifle -> +0.044 in vmPivot) to (0, 0) in ADS
                    const targetP = new THREE.Vector3(
                        (player.ads ? -0.18 : 0.0) + bobX,
                        (player.ads ? -0.044 : 0.0) + bobY + (player.reloading > 0 ? -0.14 : 0.0),
                        player.ads ? 0.21 : 0.0
                    );
                    const accP = targetP.clone().sub(spring.pos).multiplyScalar(k).sub(spring.vel.clone().multiplyScalar(d));
                    spring.vel.addScaledVector(accP, dt);
                    spring.pos.addScaledVector(spring.vel, dt);

                    const targetR = new THREE.Vector3(player.reloading > 0 ? -0.45 : 0, 0, player.reloading > 0 ? 0.35 : 0);
                    const accR = targetR.clone().sub(spring.rot).multiplyScalar(k).sub(spring.rotVel.clone().multiplyScalar(d));
                    spring.rotVel.addScaledVector(accR, dt);
                    spring.rot.addScaledVector(spring.rotVel, dt);

                    vmPivot.position.copy(spring.pos);
                    vmPivot.rotation.set(spring.rot.x, spring.rot.y, spring.rot.z);
                    vmMuzzleLight.intensity *= Math.exp(-24 * dt);

                    // Update STELLAR Sight Live Target-Lock Reticle
                    if (vmSight && vmSight.userData.updateReticle) {
                        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
                        const eMeshes = enemies.flatMap(e => e.alive ? e.hitMeshes : []);
                        const rHits = raycaster.intersectObjects(eMeshes, false);
                        const locked = rHits.length > 0 && rHits[0].distance < 55;
                        vmSight.userData.updateReticle(locked, locked ? (rHits[0].distance.toFixed(1) + 'm') : '', player.ads);
                    }
                    const chEl = document.getElementById('crosshair');
                    if (chEl) chEl.style.opacity = player.ads ? '0.15' : '1';

                    // Camera FOV blend for ADS (STELLAR 1.5x Optic Zoom)
                    const targetFov = player.ads ? 48 : 72;
                    if (Math.abs(camera.fov - targetFov) > 0.1) {
                        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-14 * dt));
                        camera.updateProjectionMatrix();
                    }

                    // Update Enemies (Guard Patrol + Obstacle Collision + Flinch + Collapse Death)
                    for (let ei = enemies.length - 1; ei >= 0; ei--) {
                        const e = enemies[ei];
                        if (e.dying) {
                            e.deathT += dt;
                            e.group.rotation.x = THREE.MathUtils.lerp(0, -Math.PI * 0.48, Math.min(1, e.deathT * 3.2));
                            e.group.position.y = Math.max(-0.15, -e.deathT * 0.45);
                            if (e.deathT > 0.75) {
                                scene.remove(e.group);
                                enemies.splice(ei, 1);
                            }
                            continue;
                        }
                        if (!e.alive) continue;
                        if (e.flinch > 0) {
                            e.flinch = Math.max(0, e.flinch - dt * 5.5);
                            e.joints['chest'].rotation.x = THREE.MathUtils.degToRad(6 - e.flinch * 22);
                        }
                        const toP = new THREE.Vector3(player.pos.x - e.group.position.x, 0, player.pos.z - e.group.position.z);
                        const dist = toP.length();
                        const fwdVec = new THREE.Vector3(Math.sin(e.group.rotation.y), 0, Math.cos(e.group.rotation.y));
                        const dot = toP.clone().normalize().dot(fwdVec);

                        if (!player.npcGuardPatrol) {
                            e.aiState = 'ENGAGE';
                        } else {
                            if (dist < 10.5 && dot > 0.35) {
                                e.aiState = 'ENGAGE';
                                e.alertTimer = 6.0;
                            } else if (e.alertTimer > 0) {
                                e.alertTimer -= dt;
                                if (e.alertTimer <= 0) e.aiState = 'PATROL';
                            } else {
                                e.aiState = 'PATROL';
                            }
                        }

                        if (e.aiState === 'PATROL') {
                            e.visorMat.color.setHex(0x4fd1c5);
                            e.joints['head'].rotation.y = Math.sin(now * 0.0018 + e.walkT * 0.1) * 0.42;
                            const wp = e.waypoints[e.wpIdx];
                            const toWp = new THREE.Vector3(wp.x - e.group.position.x, 0, wp.z - e.group.position.z);
                            if (toWp.length() < 0.45) {
                                e.wpIdx = (e.wpIdx + 1) % e.waypoints.length;
                            } else {
                                toWp.normalize();
                                const targetYaw = Math.atan2(toWp.x, toWp.z);
                                let dYaw = targetYaw - e.group.rotation.y;
                                while (dYaw > Math.PI) dYaw -= Math.PI * 2;
                                while (dYaw < -Math.PI) dYaw += Math.PI * 2;
                                e.group.rotation.y += dYaw * (1 - Math.exp(-5 * dt));
                                e.group.position.addScaledVector(toWp, 1.45 * dt);
                                e.walkT += dt * 5.6;
                            }
                        } else {
                            e.visorMat.color.setHex(0xf87171);
                            e.joints['head'].rotation.y = 0;
                            e.group.rotation.y = Math.atan2(toP.x, toP.z);
                            const dir = toP.clone().normalize();
                            if (dist > 5.5) {
                                e.group.position.addScaledVector(dir, 1.9 * dt);
                                e.walkT += dt * 7.5;
                            } else {
                                const strafe = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(e.strafeDir * 1.3 * dt);
                                e.group.position.add(strafe);
                                e.walkT += dt * 5.0;
                            }

                            e.fireCd -= dt;
                            if (e.fireCd <= 0 && dist < 16) {
                                e.fireCd = 1.1 + Math.random() * 1.1;
                                const start = e.group.position.clone().add(new THREE.Vector3(0, 1.25, 0));
                                const aim = player.pos.clone().sub(start).normalize();
                                const bolt = new THREE.Mesh(shotGeo, eShotMat);
                                bolt.position.copy(start);
                                bolt.lookAt(start.clone().add(aim));
                                scene.add(bolt);
                                enemyShots.push({ mesh: bolt, vel: aim.multiplyScalar(18), life: 1.4 });
                            }
                        }

                        const s = Math.sin(e.walkT);
                        e.joints['l_hip'].rotation.x = THREE.MathUtils.degToRad(-20 + s * 26);
                        e.joints['r_hip'].rotation.x = THREE.MathUtils.degToRad(-20 - s * 26);
                        e.joints['l_knee'].rotation.x = THREE.MathUtils.degToRad(Math.max(10, 32 - s * 20));
                        e.joints['r_knee'].rotation.x = THREE.MathUtils.degToRad(Math.max(10, 32 + s * 20));

                        // Align enemy rifle cross-chest
                        e.group.updateMatrixWorld(true);
                        const rwP = new THREE.Vector3(), lwP = new THREE.Vector3(), rwQ = new THREE.Quaternion();
                        e.joints['r_wrist'].getWorldPosition(rwP);
                        e.joints['l_wrist'].getWorldPosition(lwP);
                        e.joints['r_wrist'].getWorldQuaternion(rwQ);
                        const rfwd = lwP.sub(rwP); rfwd.y = 0; rfwd.normalize();
                        const rright = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), rfwd).normalize();
                        const m = new THREE.Matrix4().makeBasis(rright, new THREE.Vector3(0, 1, 0), rfwd);
                        e.gun.quaternion.copy(rwQ.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(m)));

                        // Resolve enemy collision against facility obstacles
                        const eOut = e.group.position.x > 31.5;
                        e.group.position.x = THREE.MathUtils.clamp(e.group.position.x, eOut ? 33.0 : -30.5, eOut ? 100.0 : 30.5);
                        e.group.position.z = THREE.MathUtils.clamp(e.group.position.z, eOut ? -40.0 : -16.5, eOut ? 40.0 : 16.5);
                        for (const o of obstacles) {
                            if (Math.abs(e.group.position.x - o.x) < o.hw && Math.abs(e.group.position.z - o.z) < o.hd) {
                                const dx = o.hw - Math.abs(e.group.position.x - o.x);
                                const dz = o.hd - Math.abs(e.group.position.z - o.z);
                                if (dx < dz) e.group.position.x += (e.group.position.x > o.x ? dx : -dx);
                                else e.group.position.z += (e.group.position.z > o.z ? dz : -dz);
                            }
                        }
                    }

                    // Update Impact Sparks & Draw Tactical Minimap Radar
                    for (let i = fxParticles.length - 1; i >= 0; i--) {
                        const fp = fxParticles[i];
                        fp.vel.y -= 14.0 * dt;
                        fp.mesh.position.addScaledVector(fp.vel, dt);
                        fp.life -= dt;
                        if (fp.life <= 0) { scene.remove(fp.mesh); fxParticles.splice(i, 1); }
                    }
                    const rCan = document.getElementById('tactical-radar');
                    if (rCan) {
                        const rx = rCan.getContext('2d');
                        rx.clearRect(0, 0, 112, 72);
                        // Central Passage lines
                        rx.strokeStyle = 'rgba(250,204,21,0.35)';
                        rx.beginPath(); rx.moveTo(4, 31); rx.lineTo(108, 31); rx.moveTo(4, 41); rx.lineTo(108, 41); rx.stroke();
                        const mapX = wx => 56 + (wx / 32) * 52;
                        const mapZ = wz => 36 + (wz / 18) * 32;
                        // Unused terminals (green diamonds)
                        for (const t of interactiveTerminals) {
                            if (t.used) continue;
                            rx.fillStyle = '#4ef5b8';
                            rx.fillRect(mapX(t.x) - 2, mapZ(t.z) - 2, 4, 4);
                        }
                        // Enemies
                        for (const e of enemies) {
                            if (!e.alive) continue;
                            rx.fillStyle = e.aiState === 'ENGAGE' ? '#f87171' : '#38bdf8';
                            rx.beginPath(); rx.arc(mapX(e.group.position.x), mapZ(e.group.position.z), 2.3, 0, Math.PI * 2); rx.fill();
                        }
                        // Player dot + look cone
                        const px = mapX(player.pos.x), pz = mapZ(player.pos.z);
                        rx.fillStyle = '#ffffff';
                        rx.beginPath(); rx.arc(px, pz, 2.8, 0, Math.PI * 2); rx.fill();
                        rx.strokeStyle = 'rgba(255,255,255,0.7)';
                        rx.beginPath(); rx.moveTo(px, pz); rx.lineTo(px - Math.sin(player.yaw) * 8, pz - Math.cos(player.yaw) * 8); rx.stroke();
                    }

                    // Animate Gantry Crane, Conveyor Crates, Zone HUD & Terminal Prompts
                    gantryGroup.position.x = 6 + Math.sin(now * 0.00035) * 12;
                    conveyorCrates.forEach(c => {
                        c.t = (c.t + dt * 0.08) % 1;
                        c.mesh.position.x = -11 + c.t * 18;
                    });
                    const zoneEl = document.getElementById('ui-zone');
                    if (zoneEl) zoneEl.textContent = getFactoryZone(player.pos.x, player.pos.z);

                    const promptEl = document.getElementById('interact-prompt');
                    let nearPrompt = '';
                    const nowMs = performance.now();
                    for (const dw of doorWarps) {
                        dw.matMesh.material.opacity = 0.55 + Math.sin(now * 0.006) * 0.22;
                        const dDist = Math.hypot(player.pos.x - dw.x, player.pos.z - dw.z);
                        const dY = Math.abs((player.pos.y - 1.65) - dw.y);
                        if (dY < 1.2 && dDist < 2.6) {
                            nearPrompt = dw.label;
                            if (dDist < 1.15 && nowMs > warpCooldownUntil && !isWarping) {
                                triggerDoorWarp(dw);
                            }
                        }
                    }
                    for (const t of interactiveTerminals) {
                        t.beacon.rotation.y += dt * 1.8;
                        t.beacon.position.y = (t.y || 0) + 1.75 + Math.sin(now * 0.004) * 0.08;
                        if (!t.used && Math.hypot(player.pos.x - t.x, player.pos.z - t.z) < 2.8 && Math.abs((player.pos.y - 1.65) - (t.y || 0)) < 1.8) {
                            nearPrompt = t.label;
                        }
                    }
                    if (promptEl) {
                        promptEl.style.display = nearPrompt ? 'block' : 'none';
                        if (nearPrompt) promptEl.textContent = nearPrompt;
                    }

                    // Update Bolts
                    for (let i = playerShots.length - 1; i >= 0; i--) {
                        playerShots[i].mesh.position.addScaledVector(playerShots[i].vel, dt);
                        if ((playerShots[i].life -= dt) <= 0) { scene.remove(playerShots[i].mesh); playerShots.splice(i, 1); }
                    }
                    for (let i = enemyShots.length - 1; i >= 0; i--) {
                        const b = enemyShots[i];
                        b.mesh.position.addScaledVector(b.vel, dt);
                        b.life -= dt;
                        for (const o of obstacles) {
                            if (Math.abs(b.mesh.position.x - o.x) < o.hw - 0.3 && Math.abs(b.mesh.position.z - o.z) < o.hd - 0.3 && b.mesh.position.y < (o.h || 2.8)) {
                                b.life = 0; break;
                            }
                        }
                        if (b.life > 0 && b.mesh.position.distanceTo(player.pos) < 0.65) {
                            player.hp -= 10;
                            updateHUD();
                            const dv = document.getElementById('dmg-vignette');
                            dv.classList.add('show');
                            setTimeout(() => dv.classList.remove('show'), 140);
                            b.life = 0;
                            if (player.hp <= 0) {
                                player.active = false;
                                document.getElementById('ov-title').textContent = 'MIA — UNIT DOWN';
                                document.getElementById('ov-desc').innerHTML = `Final Score: <strong>${player.score}</strong> · Wave: <strong>${player.wave}</strong> · Accuracy: <strong>${player.shotsFired ? Math.round(player.shotsHit * 100 / player.shotsFired) : 0}%</strong> · Headshots: <strong>${player.headshots}</strong>`;
                                document.getElementById('btn-start').textContent = 'Redeploy';
                                document.getElementById('overlay').classList.remove('hidden');
                                if (document.pointerLockElement === canvas) document.exitPointerLock();
                            }
                        }
                        if (b.life <= 0) { scene.remove(b.mesh); enemyShots.splice(i, 1); }
                    }
                }

                camera.position.set(player.pos.x, player.pos.y + player.landDip, player.pos.z);
                camera.rotation.set(player.pitch, player.yaw, player.roll, 'YXZ');

                renderer.clear();
                renderer.render(scene, camera);
                renderer.clearDepth();
                renderer.render(vmScene, vmCamera);
            }
            requestAnimationFrame(animate);

      // Bridge Orchestrator & Live FPS Settings into Midnight Strike Engine
      const ch = document.getElementById('crosshair');
      const modalEl = document.querySelector('#game-stage .modal');
      if (modalEl && !document.getElementById('btn-return-title')) {
        const btnWrap = document.createElement('div');
        btnWrap.style.cssText = 'display:flex; gap:0.5rem; justify-content:center; margin-top:0.75rem; flex-wrap:wrap;';
        btnWrap.innerHTML = '<button class="btn" id="btn-game-fps-settings">FPS Settings</button><button class="btn" id="btn-return-title">Title Screen</button>';
        modalEl.appendChild(btnWrap);
        document.getElementById('btn-game-fps-settings').addEventListener('click', () => {
          if (window.TFOrchestrator.openSettings) window.TFOrchestrator.openSettings();
        });
        document.getElementById('btn-return-title').addEventListener('click', () => {
          player.active = false;
          if (window.TFOrchestrator.returnToTitle) window.TFOrchestrator.returnToTitle();
        });
      }

      window.TFOrchestrator.settings = window.TFOrchestrator.settings || { sensitivity: 1.0, invertY: false, fov: 75 };
      window.TFOrchestrator.onSettingsUpdated = (s) => {
        window.TFOrchestrator.settings = s;
        muted = !s.audioEnabled;
        const muteBtn = document.getElementById('btn-mute');
        if (muteBtn) muteBtn.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
        renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * Number(s.renderScale), 2.5));
        if (ch) {
          ch.style.display = s.crosshair === 'Off' ? 'none' : 'block';
          ch.querySelectorAll('.ch-line').forEach(l => l.style.display = s.crosshair === 'Precision Dot' ? 'none' : 'block');
        }
        document.querySelectorAll('#game-stage .hud-top, #game-stage .hud-bottom').forEach(el => {
          el.style.opacity = String(s.hudOpacity / 100);
        });
      };

      window.TFOrchestrator.launchArena = (modeLabel, npcAggressive) => {
        resize();
        player.npcGuardPatrol = !npcAggressive;
        const npcBtn = document.getElementById('btn-npc-mode');
        if (npcBtn) npcBtn.textContent = player.npcGuardPatrol ? 'NPCs: Guard Patrol' : 'NPCs: Aggressive';
        if (player.hp <= 0) {
          enemies.forEach(e => scene.remove(e.group));
          enemies.length = 0;
          player.hp = 100; player.ammo = 30; player.score = 0; player.wave = 1;
          player.pos.set(-10.0, 1.65, 0.0); player.yaw = -Math.PI / 2;
          document.getElementById('ui-score').textContent = '0';
          spawnWave(1);
          updateHUD();
        }
        document.getElementById('overlay').classList.add('hidden');
        player.active = true;
        ensureAudio();
        if (canvas.requestPointerLock) {
          try {
            const res = canvas.requestPointerLock();
            if (res && typeof res.catch === 'function') res.catch(() => {});
          } catch (_) {}
        }
      };
    })();
