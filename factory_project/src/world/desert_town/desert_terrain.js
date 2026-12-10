                        // --- D. DESERTED TOWN IN A DESERT (Outside East Wall: X: 32..140, Z: -75..75) ---
            function createDesertSandTex() {
                const dc = document.createElement('canvas');
                dc.width = 512; dc.height = 512;
                const dx = dc.getContext('2d');
                dx.fillStyle = '#5c4932';
                dx.fillRect(0, 0, 512, 512);
                // Wind-blown sand ripples & grit
                for (let y = 0; y < 512; y += 8) {
                    dx.fillStyle = (y % 16 === 0) ? 'rgba(180, 142, 92, 0.14)' : 'rgba(40, 28, 16, 0.12)';
                    dx.fillRect(0, y, 512, 3);
                }
                for (let i = 0; i < 900; i++) {
                    dx.fillStyle = (i % 2 === 0) ? 'rgba(210, 175, 120, 0.15)' : 'rgba(55, 40, 25, 0.18)';
                    dx.fillRect(Math.random() * 512, Math.random() * 512, 3, 2);
                }
                const dtex = new THREE.CanvasTexture(dc);
                dtex.wrapS = THREE.RepeatWrapping; dtex.wrapT = THREE.RepeatWrapping;
                dtex.repeat.set(16, 16);
                return dtex;
            }
            const desertSandMat = new THREE.MeshStandardMaterial({ map: createDesertSandTex(), roughness: 0.96, metalness: 0.02 });
            const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0x7c5e42, roughness: 0.92, metalness: 0.04 });
            const cactusMat = new THREE.MeshStandardMaterial({ color: 0x2f4f38, roughness: 0.85, metalness: 0.05 });

            // Vast Desert Floor + Dusty Cracked-Asphalt Town Road
            addFloorSlab(32.0, 140.0, -75.0, 75.0, 0.0, desertSandMat);
            walkableSurfaces.push({ x0: 32.0, x1: 140.0, z0: -75.0, z1: 75.0, y0: 0.0, y1: 0.0, type: 'flat' });
            addFloorSlab(43.0, 55.0, -52.0, 52.0, 0.03, asphaltMat);
            addFloorSlab(55.0, 102.0, -5.0, 5.0, 0.03, asphaltMat);

            // Rolling Desert Sand Dunes & Sandstone Mesas on the Horizon
            [[116, -32, 18, 5.5, 28], [122, 18, 20, 7.2, 34], [112, 52, 22, 4.8, 26], [85, -58, 28, 5.0, 16], [85, 58, 28, 5.4, 16]].forEach(([dx, dz, dw, dh, dd]) => {
                const dune = new THREE.Mesh(new THREE.ConeGeometry(Math.max(dw, dd) * 0.65, dh, 6), desertSandMat);
                dune.position.set(dx, dh * 0.42, dz);
                dune.rotation.y = 0.4;
                scene.add(dune);
            });

            // Desert Boulders & Saguaro Cacti
            [[38, -22], [41, 28], [56, -42], [75, -38], [98, -32], [100, 30], [78, 42], [40, -35]].forEach(([rx, rz], idx) => {
                const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + (idx % 3) * 0.45, 0), sandstoneMat);
                b.position.set(rx, 0.55, rz);
                scene.add(b);
                obstacles.push({ x: rx, z: rz, hw: 1.2, hd: 1.2, minY: 0, maxY: 2.0 });
                if (idx % 2 === 0) {
                    const cx = rx + 2.2, cz = rz - 1.5;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 3.2, 7), cactusMat);
                    trunk.position.set(cx, 1.6, cz);
                    scene.add(trunk);
                    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.24), cactusMat);
                    arm.position.set(cx + 0.35, 1.9, cz);
                    scene.add(arm);
                }
            });

            // Road Markings & Sidewalks
            const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.88, metalness: 0.1 });
            const roadStripeMat = new THREE.MeshBasicMaterial({ color: 0xca8a04, transparent: true, opacity: 0.65 });
            // Main Avenue (X: 43..55, Z: -44..44) + Cross Street (X: 55..104, Z: -5..5)
            for (let rz = -40; rz <= 40; rz += 5.0) {
                const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 2.4), roadStripeMat);
                dash.position.set(49.0, 0.02, rz);
                scene.add(dash);
            }
            for (let rx = 58; rx <= 100; rx += 5.0) {
                const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, 0.22), roadStripeMat);
                dash.position.set(rx, 0.02, 0.0);
                scene.add(dash);
            }
            // Sidewalk pads
            addFloorSlab(32.0, 42.5, -42.0, 42.0, 0.12, sidewalkMat);
            walkableSurfaces.push({ x0: 32.0, x1: 42.5, z0: -42.0, z1: 42.0, y0: 0.12, y1: 0.12, type: 'flat' });
            addFloorSlab(55.5, 102.0, -42.0, -5.5, 0.12, sidewalkMat);
            walkableSurfaces.push({ x0: 55.5, x1: 102.0, z0: -42.0, z1: -5.5, y0: 0.12, y1: 0.12, type: 'flat' });
            addFloorSlab(55.5, 102.0, 5.5, 42.0, 0.12, sidewalkMat);
            walkableSurfaces.push({ x0: 55.5, x1: 102.0, z0: 5.5, z1: 42.0, y0: 0.12, y1: 0.12, type: 'flat' });

            const brickMat = new THREE.MeshStandardMaterial({ color: 0x6b4c3b, roughness: 0.90, metalness: 0.06 });
            const stuccoMat = new THREE.MeshStandardMaterial({ color: 0x8a7558, roughness: 0.88, metalness: 0.05 });
            const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x11161d, roughness: 0.9, metalness: 0.25 });
            const dimWinMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
            const litWinMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.35 });

            function buildTownBuilding(bx, bz, bw, bd, bh, wallM, floors = 2, hasAwning = false) {
                addBoxObstacle(bx, bh / 2, bz, bw, bh, bd, wallM, true, false);
                // Roof parapet
                const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.4, 0.35, bd + 0.4), darkRoofMat);
                roof.position.set(bx, bh + 0.15, bz);
                scene.add(roof);
                // Rooftop HVAC unit
                const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.4), steelMat);
                hvac.position.set(bx - bw * 0.2, bh + 0.65, bz);
                scene.add(hvac);
                // Window rows on West (-X) and Street-facing sides
                for (let fl = 0; fl < floors; fl++) {
                    const wy = 2.0 + fl * 3.1;
                    if (wy + 0.8 > bh) break;
                    const countZ = Math.max(2, Math.floor(bd / 3.6));
                    for (let i = 0; i < countZ; i++) {
                        const wz = bz - bd / 2 + 2.0 + i * ((bd - 4.0) / Math.max(1, countZ - 1));
                        const wm = ((i + fl) % 5 === 0) ? litWinMat : dimWinMat;
                        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 1.6), wm);
                        wMesh.position.set(bx - bw / 2 - 0.04, wy, wz);
                        scene.add(wMesh);
                    }
                }
                if (hasAwning) {
                    const awn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, bd * 0.75), rustMat);
                    awn.position.set(bx - bw / 2 - 0.9, 3.1, bz);
                    scene.add(awn);
                }
            }

