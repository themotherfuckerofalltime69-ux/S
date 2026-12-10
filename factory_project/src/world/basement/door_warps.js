            // --- C. POKÉMON-STYLE DOORWAY WARP PORTALS (Basement <-> Outside Courtyard) ---
            const doorWarps = [];
            let warpCooldownUntil = 0;
            let isWarping = false;

            function addDoorWarp(wx, wy, wz, destX, destY, destZ, destYaw, label, feedMsg, colorHex = 0x4ef5b8) {
                // Bulkhead Door Frame + Glowing Threshold Mat
                const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 2.4), darkSteelMat);
                frame.position.set(wx, wy + 1.4, wz);
                scene.add(frame);
                const innerGlow = new THREE.Mesh(
                    new THREE.BoxGeometry(0.50, 2.5, 1.9),
                    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.32 })
                );
                innerGlow.position.set(wx, wy + 1.25, wz);
                scene.add(innerGlow);
                // Floor Warp Mat (Pokémon doorway mat)
                const matMesh = new THREE.Mesh(
                    new THREE.BoxGeometry(1.4, 0.05, 2.0),
                    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 })
                );
                matMesh.position.set(wx + (destX > wx ? -0.9 : 0.9), wy + 0.03, wz);
                scene.add(matMesh);
                doorWarps.push({
                    x: matMesh.position.x, y: wy, z: wz,
                    destX, destY, destZ, destYaw, label, feedMsg, matMesh
                });
            }

            function triggerDoorWarp(dw) {
                if (isWarping) return;
                isWarping = true;
                warpCooldownUntil = performance.now() + 1800;
                playSFX('doorwarp');
                const curtain = document.getElementById('fade-curtain');
                if (curtain) curtain.style.opacity = '1';
                setTimeout(() => {
                    player.pos.set(dw.destX, dw.destY + 1.65, dw.destZ);
                    player.yaw = dw.destYaw;
                    player.velX = 0; player.velY = 0; player.velZ = 0;
                    player.grounded = true;
                    addFeed(dw.feedMsg);
                    if (curtain) curtain.style.opacity = '0';
                    setTimeout(() => { isWarping = false; }, 240);
                }, 220);
            }

            // Basement East Exit Door -> Teleports Outside to Courtyard
            addDoorWarp(23.6, -4.5, 10.5, 35.8, 0.12, 10.5, -Math.PI / 2, '[STEP IN / E] Exit Basement to Outside', 'EXITED TO OUTSIDE COURTYARD', 0x4ef5b8);
            // Outside Courtyard Bulkhead Door -> Teleports Back Into Abandoned Basement
            addDoorWarp(32.1, 0.0, 10.5, 20.6, -4.5, 10.5, Math.PI / 2, '[STEP IN / E] Enter Abandoned Basement', 'ENTERED ABANDONED BASEMENT', 0xf59e0b);

