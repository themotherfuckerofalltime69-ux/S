            // 8. MEZZANINE, CATWALK & 14-STEP STAIRCASE SYSTEMS (Walkable in 3D FPS)
            const walkableSurfaces = []; // { x0, x1, z0, z1, y0, y1, type: 'flat'|'rampX' }
            const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });
            const grateMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.7 });

            function addBeam3D(p1, p2, thick, mat) {
                const v1 = new THREE.Vector3(...p1), v2 = new THREE.Vector3(...p2);
                const len = v1.distanceTo(v2);
                if (len < 0.01) return;
                const mesh = new THREE.Mesh(new THREE.BoxGeometry(thick, thick, len), mat);
                mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
                mesh.lookAt(v2);
                scene.add(mesh);
            }

            function buildMezzanineFPS(ox, oz) {
                // Note: Three.js is Y-up; oz is negative for North bay, positive for South bay
                const catY = 0.85;
                const run1Z = oz;
                const run2Z = oz - 3.2;
                const lenX = 18.0;
                const w = 1.4;

                // Two Parallel Catwalk Runs
                [run1Z, run2Z].forEach((rz, rIdx) => {
                    const deck = new THREE.Mesh(new THREE.BoxGeometry(lenX, 0.12, w), grateMat);
                    deck.position.set(ox + lenX / 2, catY, rz);
                    deck.castShadow = true; deck.receiveShadow = true;
                    scene.add(deck);
                    walkableSurfaces.push({ x0: ox, x1: ox + lenX, z0: rz - w / 2, z1: rz + w / 2, y0: catY, y1: catY, type: 'flat' });

                    // Entry step on left end
                    const step = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, w), grateMat);
                    step.position.set(ox - 0.35, 0.42, rz);
                    scene.add(step);
                    walkableSurfaces.push({ x0: ox - 0.7, x1: ox, z0: rz - w / 2, z1: rz + w / 2, y0: 0.42, y1: 0.42, type: 'flat' });

                    // Stanchion legs
                    for (let sx = ox + 0.5; sx <= ox + lenX - 0.4; sx += 3.0) {
                        [-w / 2 + 0.08, w / 2 - 0.08].forEach(dz => {
                            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, catY, 0.1), darkSteelMat);
                            leg.position.set(sx, catY / 2, rz + dz);
                            scene.add(leg);
                        });
                    }

                    // Double Tubular Railings
                    [-w / 2 + 0.04, w / 2 - 0.04].forEach(dz => {
                        const rZ = rz + dz;
                        const hasOpening = (rIdx === 0 && dz < 0) || (rIdx === 1 && dz > 0);
                        const segs = hasOpening ? [[ox, ox + 13.2], [ox + 15.6, ox + lenX]] : [[ox, ox + lenX]];
                        segs.forEach(([s0, s1]) => {
                            addBeam3D([s0, catY + 1.05, rZ], [s1, catY + 1.05, rZ], 0.045, railMat);
                            addBeam3D([s0, catY + 0.55, rZ], [s1, catY + 0.55, rZ], 0.04, railMat);
                            for (let px = s0; px <= s1 + 0.05; px += 1.8) {
                                const cx = Math.min(px, s1);
                                addBeam3D([cx, catY, rZ], [cx, catY + 1.05, rZ], 0.045, railMat);
                            }
                        });
                    });
                });

                // Crossover Bridge
                const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 2.0), grateMat);
                bridge.position.set(ox + 14.4, catY, (run1Z + run2Z) / 2);
                scene.add(bridge);
                walkableSurfaces.push({ x0: ox + 13.3, x1: ox + 15.5, z0: run2Z, z1: run1Z, y0: catY, y1: catY, type: 'flat' });

                // Raised Side Platform (1.6m)
                const platY = 1.60;
                const platZ = run2Z - 1.8;
                const plat = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 2.2), grateMat);
                plat.position.set(ox + 15.5, platY, platZ);
                scene.add(plat);
                walkableSurfaces.push({ x0: ox + 13.4, x1: ox + 17.6, z0: platZ - 1.1, z1: platZ + 1.1, y0: platY, y1: platY, type: 'flat' });

                // 14-Step Staircase + 4.2m Upper Mezzanine Platform
                const stairX0 = ox + 1.2, stairX1 = ox + 5.8, upperX1 = ox + 10.6;
                const upperZ = run2Z - 1.6, upperY = 4.20, stairW = 1.35;
                for (let s = 0; s < 14; s++) {
                    const t = (s + 0.5) / 14;
                    const sx = stairX0 + t * (stairX1 - stairX0);
                    const sy = catY + t * (upperY - catY);
                    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, stairW), grateMat);
                    tread.position.set(sx, sy, upperZ);
                    scene.add(tread);
                }
                walkableSurfaces.push({ x0: stairX0, x1: stairX1, z0: upperZ - stairW / 2, z1: upperZ + stairW / 2, y0: catY, y1: upperY, type: 'rampX' });

                [-stairW / 2, stairW / 2].forEach(dz => {
                    addBeam3D([stairX0, catY, upperZ + dz], [stairX1, upperY, upperZ + dz], 0.14, darkSteelMat);
                    addBeam3D([stairX0, catY + 1.05, upperZ + dz], [stairX1, upperY + 1.05, upperZ + dz], 0.045, railMat);
                    addBeam3D([stairX0, catY + 0.55, upperZ + dz], [stairX1, upperY + 0.55, upperZ + dz], 0.04, railMat);
                });

                // Upper Mezzanine Deck + 4 X-Braced Columns
                const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(upperX1 - stairX1, 0.16, 2.0), grateMat);
                upperDeck.position.set((stairX1 + upperX1) / 2, upperY, upperZ);
                upperDeck.castShadow = true; upperDeck.receiveShadow = true;
                scene.add(upperDeck);
                solidMeshes.push(upperDeck);
                walkableSurfaces.push({ x0: stairX1, x1: upperX1, z0: upperZ - 1.0, z1: upperZ + 1.0, y0: upperY, y1: upperY, type: 'flat' });

                const cols = [[stairX1 + 0.15, upperZ - 0.85], [stairX1 + 0.15, upperZ + 0.85], [upperX1 - 0.15, upperZ - 0.85], [upperX1 - 0.15, upperZ + 0.85]];
                cols.forEach(([cx, cz]) => {
                    const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, upperY, 0.18), darkSteelMat);
                    col.position.set(cx, upperY / 2, cz);
                    scene.add(col);
                });
                addBeam3D([cols[0][0], 0.2, cols[0][1]], [cols[2][0], upperY - 0.2, cols[2][1]], 0.07, darkSteelMat);
                addBeam3D([cols[2][0], 0.2, cols[2][1]], [cols[0][0], upperY - 0.2, cols[0][1]], 0.07, darkSteelMat);
                addBeam3D([cols[1][0], 0.2, cols[1][1]], [cols[3][0], upperY - 0.2, cols[3][1]], 0.07, darkSteelMat);
                addBeam3D([cols[3][0], 0.2, cols[3][1]], [cols[1][0], upperY - 0.2, cols[1][1]], 0.07, darkSteelMat);

                [[[stairX1, upperZ - 0.95], [upperX1, upperZ - 0.95]], [[stairX1, upperZ + 0.95], [upperX1, upperZ + 0.95]], [[upperX1 - 0.05, upperZ - 0.95], [upperX1 - 0.05, upperZ + 0.95]]].forEach(([p0, p1]) => {
                    addBeam3D([p0[0], upperY + 1.05, p0[1]], [p1[0], upperY + 1.05, p1[1]], 0.045, railMat);
                    addBeam3D([p0[0], upperY + 0.55, p0[1]], [p1[0], upperY + 0.55, p1[1]], 0.04, railMat);
                    addBeam3D([p0[0], upperY, p0[1]], [p0[0], upperY + 1.05, p0[1]], 0.045, railMat);
                    addBeam3D([p1[0], upperY, p1[1]], [p1[0], upperY + 1.05, p1[1]], 0.045, railMat);
                });
            }

            function getFloorHeight(px, pz, curFeetY) {
                const inStairHole = (px >= 12.1 && px <= 17.9 && pz >= 11.6 && pz <= 14.4);
                const inBasement = (curFeetY < -0.8);
                let bestY = inBasement ? -4.5 : (inStairHole ? -4.5 : 0.0);
                for (const s of walkableSurfaces) {
                    if (px >= s.x0 - 0.25 && px <= s.x1 + 0.25 && pz >= s.z0 - 0.25 && pz <= s.z1 + 0.25) {
                        let sy = s.y0;
                        if (s.type === 'rampX') {
                            const t = THREE.MathUtils.clamp((px - s.x0) / (s.x1 - s.x0), 0, 1);
                            sy = s.y0 + t * (s.y1 - s.y0);
                        } else if (s.type === 'rampZ') {
                            const t = THREE.MathUtils.clamp((pz - s.z0) / (s.z1 - s.z0), 0, 1);
                            sy = s.y0 + t * (s.y1 - s.y0);
                        }
                        if (sy <= curFeetY + 0.75 && sy > bestY) bestY = sy;
                    }
                }
                return bestY;
            }

            buildMezzanineFPS(2.0, -3.4);
            buildMezzanineFPS(-16.0, 16.2);


