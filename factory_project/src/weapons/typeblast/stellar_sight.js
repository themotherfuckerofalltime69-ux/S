            function buildStellarSightMesh() {
                const sGrp = new THREE.Group();
                const anodMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.36, metalness: 0.72 });
                const polyMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.50, metalness: 0.45 });
                const dialMat = new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.28, metalness: 0.85 });
                const lensMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x0a1e38, emissiveIntensity: 0.35, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.32 });

                const addPart = (w, h, d, x, y, z, mat) => {
                    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
                    m.position.set(x, y, z);
                    sGrp.add(m);
                    return m;
                };

                // 1. Rail Clamp Base & Thumb Nut
                addPart(0.036, 0.013, 0.056, 0, 0.0065, 0.002, anodMat);
                addPart(0.022, 0.004, 0.054, 0, 0.001, 0.002, dialMat);
                const clampKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 14), dialMat);
                clampKnob.rotation.z = Math.PI / 2;
                clampKnob.position.set(0.021, 0.0065, 0.002);
                sGrp.add(clampKnob);

                // 2. Lower Sloped Chassis & Side Latch Panels
                addPart(0.050, 0.018, 0.086, 0, 0.022, 0, polyMat);
                addPart(0.046, 0.010, 0.036, 0, 0.028, -0.024, polyMat);
                addPart(0.004, 0.009, 0.034, -0.026, 0.024, -0.010, anodMat);
                addPart(0.004, 0.009, 0.034,  0.026, 0.024, -0.010, anodMat);

                // 3. Upper Armored Hood + 5 Cooling Ribs per side (Front-biased, +Z is forward)
                addPart(0.008, 0.033, 0.050, -0.021, 0.0475, 0.018, anodMat);
                addPart(0.008, 0.033, 0.050,  0.021, 0.0475, 0.018, anodMat);
                addPart(0.050, 0.007, 0.050,  0.0,   0.0615, 0.018, anodMat);
                for (let i = 0; i < 5; i++) {
                    const rz = 0.002 + i * 0.0075;
                    addPart(0.004, 0.006, 0.0035, -0.0235, 0.059, rz, dialMat);
                    addPart(0.004, 0.006, 0.0035,  0.0235, 0.059, rz, dialMat);
                }

                // 4. Side Rotary Control Dial & Top Windage Cap
                const dialL = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.007, 20), dialMat);
                dialL.rotation.z = Math.PI / 2;
                dialL.position.set(-0.0275, 0.024, 0.018);
                sGrp.add(dialL);
                const dialR = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 18), dialMat);
                dialR.rotation.z = Math.PI / 2;
                dialR.position.set(0.0275, 0.024, 0.018);
                sGrp.add(dialR);
                const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.003, 16), dialMat);
                topCap.position.set(0, 0.0335, -0.022);
                sGrp.add(topCap);

                // 5. Front Objective Lens & Rear Viewing Window
                addPart(0.034, 0.024, 0.002, 0, 0.045, 0.041, lensMat);
                addPart(0.034, 0.024, 0.002, 0, 0.045, -0.005, lensMat);

                // 6. Live STELLAR Thermal / Holographic Reticle Canvas
                const rCanvas = document.createElement('canvas');
                rCanvas.width = 256; rCanvas.height = 192;
                const rCtx = rCanvas.getContext('2d');
                const rTex = new THREE.CanvasTexture(rCanvas);
                const rMat = new THREE.MeshBasicMaterial({
                    map: rTex, transparent: true, opacity: 0.95,
                    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
                });
                const rPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.022), rMat);
                rPlane.position.set(0, 0.045, -0.003);
                rPlane.rotation.y = Math.PI; // Face rear toward player camera
                sGrp.add(rPlane);

                sGrp.userData.updateReticle = (locked, distStr, isAds) => {
                    rCtx.clearRect(0, 0, 256, 192);
                    // Subtle thermal HUD tint when ADS
                    if (isAds) {
                        rCtx.fillStyle = locked ? 'rgba(248, 113, 113, 0.12)' : 'rgba(16, 185, 129, 0.08)';
                        rCtx.fillRect(0, 0, 256, 192);
                    }
                    const col = locked ? '#fbbf24' : '#4ef5b8';
                    rCtx.strokeStyle = col;
                    rCtx.fillStyle = col;
                    rCtx.lineWidth = 2.5;
                    // Center crosshair + ring
                    rCtx.beginPath(); rCtx.arc(128, 96, 14, 0, Math.PI * 2); rCtx.stroke();
                    rCtx.beginPath(); rCtx.arc(128, 96, 3, 0, Math.PI * 2); rCtx.fill();
                    rCtx.beginPath();
                    rCtx.moveTo(92, 96); rCtx.lineTo(110, 96);
                    rCtx.moveTo(146, 96); rCtx.lineTo(164, 96);
                    rCtx.moveTo(128, 66); rCtx.lineTo(128, 78);
                    rCtx.moveTo(128, 114); rCtx.lineTo(128, 126);
                    rCtx.stroke();
                    // STELLAR HUD Telemetry
                    rCtx.font = 'bold 13px monospace';
                    rCtx.fillText('STELLAR IR', 10, 20);
                    rCtx.fillText(locked ? ('LOCK ' + distStr) : 'SCAN', 156, 20);
                    rTex.needsUpdate = true;
                };
                sGrp.userData.updateReticle(false, '', false);
                return sGrp;
            }

            // Build Player FPS Viewmodel (KINETIX X-PRO Arms + TypeBlast Rifle)
