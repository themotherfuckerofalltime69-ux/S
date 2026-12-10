            function addFeed(msg) {
                const feed = document.getElementById('kill-feed');
                const el = document.createElement('div');
                el.className = 'feed-item';
                el.textContent = msg;
                feed.prepend(el);
                setTimeout(() => el.remove(), 2600);
            }

            const raycaster = new THREE.Raycaster();
            function firePlayer() {
                if (!player.active || player.reloading > 0 || player.fireCd > 0) return;
                if (player.ammo <= 0) { startReload(); return; }
                player.ammo--;
                player.shotsFired++;
                player.fireCd = player.fullAuto ? 0.085 : 0.22; if (!player.fullAuto) mouseDown = false;
                playSFX('shoot');
                vmMuzzleLight.intensity = 4.5;
                vmMuzzleFlash.visible = true;
                vmMuzzleFlash.rotation.z = Math.random() * Math.PI;
                vmMuzzleFlash.scale.setScalar(0.8 + Math.random() * 0.5);
                setTimeout(() => { vmMuzzleFlash.visible = false; }, 38);
                spring.vel.z += 0.55;
                spring.rotVel.x += 0.95;
                spring.rotVel.z += (Math.random() - 0.5) * 0.4;

                // Tracer bolt
                const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
                const start = player.pos.clone().addScaledVector(dir, 0.6).add(new THREE.Vector3(0, -0.12, 0));
                const bolt = new THREE.Mesh(shotGeo, pShotMat);
                bolt.position.copy(start);
                bolt.lookAt(start.clone().add(dir));
                scene.add(bolt);
                playerShots.push({ mesh: bolt, vel: dir.clone().multiplyScalar(38), life: 0.45 });

                // Instant hitscan check against enemy meshes with wall occlusion
                raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
                const wallHits = raycaster.intersectObjects(solidMeshes, false);
                const wallDist = wallHits.length > 0 ? wallHits[0].distance : Infinity;
                const targets = enemies.flatMap(e => e.alive ? e.hitMeshes : []);
                const hits = raycaster.intersectObjects(targets, false);
                if (hits.length > 0 && hits[0].distance < wallDist) {
                    const hit = hits[0];
                    const e = hit.object.userData.enemy;
                    if (e && e.alive) {
                        const isHead = !!hit.object.userData.isHead;
                        const dmg = isHead ? 70 : 35;
                        e.hp -= dmg;
                        e.flinch = 1.0;
                        e.aiState = 'ENGAGE';
                        e.alertTimer = 8.0;
                        player.shotsHit++;
                        if (isHead) player.headshots++;
                        spawnImpactFX(hit.point, isHead ? 0xfbbf24 : 0x4fd1c5, isHead ? 12 : 7, 6.0);
                        playSFX('hit');
                        const hm = document.getElementById('hitmarker');
                        hm.classList.add('show');
                        setTimeout(() => hm.classList.remove('show'), 90);
                        if (e.hp <= 0) {
                            e.alive = false;
                            e.dying = true;
                            e.deathT = 0;
                            player.score += isHead ? 150 : 100;
                            playSFX('kill');
                            addFeed(isHead ? 'HEADSHOT +150' : 'ELIMINATED +100');
                            document.getElementById('ui-score').textContent = player.score;
                            const aliveCount = enemies.filter(x => x.alive).length;
                            document.getElementById('ui-left').textContent = aliveCount;
                            if (aliveCount === 0) {
                                player.wave++;
                                player.hp = Math.min(100, player.hp + 25);
                                addFeed(`WAVE ${player.wave} INCOMING`);
                                spawnWave(player.wave);
                            }
                        }
                    }
                } else if (wallHits.length > 0 && wallHits[0].distance < 65) {
                    spawnImpactFX(wallHits[0].point, 0xfdba74, 5, 4.2);
                }
                updateHUD();
            }

            function startReload() {
                if (player.reloading > 0 || player.ammo === 30) return;
                player.reloading = 1.25;
                playSFX('reload');
                document.getElementById('ui-ammo').innerHTML = 'RELOADING...';
            }

            function updateHUD() {
                document.getElementById('ui-hp').textContent = Math.max(0, Math.round(player.hp));
                document.getElementById('ui-hp-bar').style.width = `${Math.max(0, player.hp)}%`;
                if (player.reloading <= 0) {
                    document.getElementById('ui-ammo').innerHTML = `${player.ammo} <span style="font-size:0.75rem; color:#64748b;">/ ∞</span>`;
                }
            }

            // Input Listeners
            function toggleADS(forceState) {
                player.ads = (typeof forceState === 'boolean') ? forceState : !player.ads;
                const ch = document.getElementById('crosshair');
                if (ch) ch.classList.toggle('ads', player.ads);
                playSFX('hit');
            }
            function triggerJump() {
                if (!player.active) return;
                ensureAudio();
                player.jumpBuffer = 0.14;
            }

