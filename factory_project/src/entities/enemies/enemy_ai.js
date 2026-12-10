            function spawnImpactFX(pos, colorHex, count = 8, speed = 5.5) {
                const mat = new THREE.MeshBasicMaterial({ color: colorHex });
                for (let i = 0; i < count; i++) {
                    const m = new THREE.Mesh(fxGeo, mat);
                    m.position.copy(pos);
                    scene.add(m);
                    const vel = new THREE.Vector3((Math.random()-0.5)*2, Math.random()*1.4 + 0.2, (Math.random()-0.5)*2).normalize().multiplyScalar(speed * (0.5 + Math.random()*0.7));
                    fxParticles.push({ mesh: m, vel, life: 0.28 + Math.random()*0.18 });
                }
            }
            const shotGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6);
            shotGeo.rotateX(Math.PI / 2);
            const pShotMat = new THREE.MeshBasicMaterial({ color: 0x4fd1c5 });
            const eShotMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });

            function createEnemy(spawnPos) {
                const grp = new THREE.Group();
                grp.position.copy(spawnPos);
                const rig = new THREE.Group();
                grp.add(rig);

                const joints = {};
                HUMANOID_BONES.forEach(b => {
                    const j = new THREE.Group();
                    j.position.set(b.pos[0], b.pos[1], b.pos[2]);
                    joints[b.id] = j;
                    if (b.parent) joints[b.parent].add(j);
                    else rig.add(j);
                });

                const armorM = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.35 });
                const darkM  = new THREE.MeshStandardMaterial({ color: 0x181e28, roughness: 0.4, metalness: 0.7 });
                const hitMeshes = [];
                MANNEQUIN_MESH_DATA.forEach(batch => {
                    const node = joints[batch.bone];
                    if (!node) return;
                    const geo = new THREE.BufferGeometry();
                    geo.setAttribute('position', new THREE.Float32BufferAttribute(batch.pos, 3));
                    geo.computeVertexNormals();
                    const m = new THREE.Mesh(geo, batch.mat === 'Mannequin_Joint_Dark' ? darkM : armorM);
                    m.userData.isHead = (batch.bone === 'head');
                    node.add(m);
                    hitMeshes.push(m);
                });

                const visorMat = new THREE.MeshBasicMaterial({ color: 0x4fd1c5 });
                const visor = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.03), visorMat);
                visor.position.set(0, 0.09, 0.095);
                joints['head'].add(visor);

                const gun = buildTypeBlastMesh();
                gun.position.set(-0.055, 0, 0);
                joints['r_wrist'].add(gun);

                // Cross-chest tactical rifle pose
                const setDeg = (id, x, y, z) => joints[id].rotation.set(THREE.MathUtils.degToRad(x), THREE.MathUtils.degToRad(y), THREE.MathUtils.degToRad(z), 'XYZ');
                setDeg('root', 8, 12, 0); setDeg('spine', 8, -6, 0); setDeg('chest', 6, -10, 0);
                setDeg('l_shoulder', 16, -54, -42); setDeg('l_elbow', 0, -92, 0);
                setDeg('r_shoulder', 18, 28, 52); setDeg('r_elbow', 0, 114, 0);

                scene.add(grp);
                const p1 = spawnPos.clone();
                const p2 = spawnPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 6));
                p2.x = THREE.MathUtils.clamp(p2.x, -29, 29);
                p2.z = THREE.MathUtils.clamp(p2.z, -16, 16);
                const eObj = {
                    group: grp, rig, joints, gun, hitMeshes, visorMat,
                    hp: 100, walkT: Math.random() * 6, fireCd: 0.9 + Math.random() * 1.2,
                    strafeDir: Math.random() < 0.5 ? 1 : -1, alive: true,
                    aiState: 'PATROL', waypoints: [p1, p2], wpIdx: 1, alertTimer: 0, flinch: 0, dying: false, deathT: 0
                };
                hitMeshes.forEach(m => { m.userData.enemy = eObj; });
                enemies.push(eObj);
            }

            const FACILITY_SPAWNS = [
                new THREE.Vector3(-22.5, 0, -10.0),
                new THREE.Vector3(-12.5, 0, -6.5),
                new THREE.Vector3(2.0, 0, -10.5),
                new THREE.Vector3(16.0, 0, -9.0),
                new THREE.Vector3(24.0, 0, 0.0),
                new THREE.Vector3(16.5, 0, 10.5),
                new THREE.Vector3(-1.5, 0, 13.5),
                new THREE.Vector3(-13.5, 0, 8.5),
                new THREE.Vector3(-22.5, 0, 11.0),
                new THREE.Vector3(8.5, 0, 0.0),
                new THREE.Vector3(-20.0, 5.2, -10.0),
                new THREE.Vector3(0.0, 5.2, -8.0),
                new THREE.Vector3(0.0, -4.5, 9.5),
                new THREE.Vector3(48.0, 0.0, 2.0),
                new THREE.Vector3(62.0, 0.0, -4.0),
                new THREE.Vector3(78.0, 0.0, 6.0)
            ];

            function spawnWave(waveNum) {
                const count = Math.min(2 + waveNum, 10);
                for (let i = 0; i < count; i++) {
                    const sp = FACILITY_SPAWNS[(i + waveNum * 2) % FACILITY_SPAWNS.length].clone();
                    sp.x += (Math.random() - 0.5) * 1.4;
                    sp.z += (Math.random() - 0.5) * 1.2;
                    createEnemy(sp);
                }
                document.getElementById('ui-wave').textContent = waveNum;
                document.getElementById('ui-left').textContent = enemies.length;
            }

            // Player State — Spawn in Central Passage facing East toward CNC Cells & Gantry Bay
            const player = {
                pos: new THREE.Vector3(-10.0, 1.65, 0.0),
                velX: 0, velY: 0, velZ: 0, grounded: true,
                coyoteTimer: 0, jumpBuffer: 0, landDip: 0, landDipVel: 0, roll: 0,
                yaw: -Math.PI / 2, pitch: 0,
                hp: 100, ammo: 30, reloading: 0, fireCd: 0,
                ads: false, fullAuto: true, npcGuardPatrol: true, score: 0, wave: 1, shotsFired: 0, shotsHit: 0, headshots: 0,
                active: false
            };
            const spring = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Vector3(), rotVel: new THREE.Vector3(), bobT: 0 };
            const keys = {};

