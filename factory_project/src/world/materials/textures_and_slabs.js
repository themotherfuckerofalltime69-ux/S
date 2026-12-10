            function createFactoryFloorTex() {
                const c = document.createElement('canvas');
                c.width = 1024; c.height = 512;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#0d131c';
                ctx.fillRect(0, 0, 1024, 512);
                // Concrete slab grid
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
                ctx.lineWidth = 2;
                for (let x = 0; x <= 1024; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
                for (let y = 0; y <= 512; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
                // Central Passage Safety Yellow Stripes (z: -2.6 to +2.6 -> center y=256)
                ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
                ctx.fillRect(16, 214, 992, 4);
                ctx.fillRect(16, 294, 992, 4);
                // Dashed centerline
                ctx.fillStyle = 'rgba(79, 209, 197, 0.35)';
                for (let x = 24; x < 1000; x += 40) ctx.fillRect(x, 255, 20, 2);
                const tex = new THREE.CanvasTexture(c);
                tex.anisotropy = 4;
                return tex;
            }

            const floorMat = new THREE.MeshStandardMaterial({ map: createFactoryFloorTex(), roughness: 0.85, metalness: 0.18 });
            // Tiled 1st-floor slabs leaving a stairwell opening at X:[12..18], Z:[11.5..14.5]
            function addFloorSlab(x0, x1, z0, z1, y = 0, mat = floorMat) {
                const w = x1 - x0, d = z1 - z0;
                const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), mat);
                m.position.set((x0 + x1) / 2, y - 0.125, (z0 + z1) / 2);
                m.receiveShadow = true;
                scene.add(m);
                return m;
            }
            addFloorSlab(-32, 12, -18, 18);   // West & Central main floor
            addFloorSlab(18, 32, -18, 18);    // East bay main floor
            addFloorSlab(12, 18, -18, 11.5);  // North of stairwell
            addFloorSlab(12, 18, 14.5, 18);   // South of stairwell

            // Roof / Ceiling Truss Frame
            const ceiling = new THREE.Mesh(
                new THREE.PlaneGeometry(66, 38),
                new THREE.MeshStandardMaterial({ color: 0x070a0f, roughness: 0.9, metalness: 0.4, side: THREE.DoubleSide })
            );
            ceiling.rotation.x = Math.PI / 2;
            ceiling.position.y = 10.2;
            scene.add(ceiling);

            const obstacles = [];
            const solidMeshes = [];
            const interactiveTerminals = [];
            const conveyorCrates = [];

            const wallMat = new THREE.MeshStandardMaterial({ color: 0x182230, roughness: 0.6, metalness: 0.45 });
            const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
            const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.8 });
            const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.45 });
            const trimMat = new THREE.MeshBasicMaterial({ color: 0x4fd1c5 });
            const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.28 });
            function createWindowGridTex() {
                const wc = document.createElement('canvas');
                wc.width = 256; wc.height = 128;
                const wx = wc.getContext('2d');
                wx.fillStyle = '#1e3a5f';
                wx.fillRect(0, 0, 256, 128);
                wx.strokeStyle = '#0f172a';
                wx.lineWidth = 4;
                for (let x = 0; x <= 256; x += 25.6) { wx.beginPath(); wx.moveTo(x, 0); wx.lineTo(x, 128); wx.stroke(); }
                for (let y = 0; y <= 128; y += 25.6) { wx.beginPath(); wx.moveTo(0, y); wx.lineTo(256, y); wx.stroke(); }
                const wtex = new THREE.CanvasTexture(wc);
                wtex.wrapS = THREE.RepeatWrapping; wtex.wrapT = THREE.RepeatWrapping;
                wtex.repeat.set(6, 2);
                return wtex;
            }
            const windowGlowMat = new THREE.MeshBasicMaterial({ map: createWindowGridTex(), transparent: true, opacity: 0.72, side: THREE.DoubleSide });

            function addBoxObstacle(x, y, z, w, h, d, mat, collide = true, addTrim = false) {
                const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
                mesh.position.set(x, y, z);
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                scene.add(mesh);
                if (collide) {
                    solidMeshes.push(mesh);
                    obstacles.push({ x, z, hw: w / 2 + 0.36, hd: d / 2 + 0.36, minY: y - h / 2, maxY: y + h / 2, h: y + h / 2 });
                }
                if (addTrim) {
                    const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02), trimMat);
                    strip.position.set(x, y + h / 2 - 0.02, z);
                    scene.add(strip);
                }
                return mesh;
            }

            // Perimeter Walls with Lower & Upper Mullioned Window Grids (Elevation Blueprint)
            function buildPerimeterWall(x1, z1, x2, z2) {
                const dx = x2 - x1, dz = z2 - z1;
                const len = Math.hypot(dx, dz);
                const angle = Math.atan2(dx, dz);
                const grp = new THREE.Group();
                grp.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
                grp.rotation.y = angle - Math.PI / 2;

                // Lower dado wall (0 to 1.2m), mid band (3.4 to 5.4m), upper fascia (8.6 to 10.2m)
                const dado = new THREE.Mesh(new THREE.BoxGeometry(len, 1.2, 0.5), wallMat);
                dado.position.y = 0.6; grp.add(dado); solidMeshes.push(dado);
                const midBand = new THREE.Mesh(new THREE.BoxGeometry(len, 2.0, 0.5), wallMat);
                midBand.position.y = 4.4; grp.add(midBand); solidMeshes.push(midBand);
                const topBand = new THREE.Mesh(new THREE.BoxGeometry(len, 1.6, 0.5), wallMat);
                topBand.position.y = 9.4; grp.add(topBand);

                // Lower & Upper Window Grids
                const lowerWin = new THREE.Mesh(new THREE.PlaneGeometry(len - 1, 2.2), windowGlowMat);
                lowerWin.position.set(0, 2.3, 0);
                lowerWin.material.side = THREE.DoubleSide;
                grp.add(lowerWin);
                const upperWin = new THREE.Mesh(new THREE.PlaneGeometry(len - 1, 3.2), windowGlowMat);
                upperWin.position.set(0, 7.0, 0);
                upperWin.material.side = THREE.DoubleSide;
                grp.add(upperWin);

                // Vertical steel mullions every 2.0m
                const count = Math.floor(len / 2.0);
                for (let i = -count / 2; i <= count / 2; i++) {
                    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 10.2, 0.56), darkSteelMat);
                    m.position.set(i * 2.0, 5.1, 0);
                    grp.add(m);
                }
                scene.add(grp);
            }
            buildPerimeterWall(-32, -18, 32, -18); // North
            buildPerimeterWall(-32, 18, 32, 18);   // South
            buildPerimeterWall(-32, -18, -32, 18); // West
            buildPerimeterWall(32, -18, 32, 18);   // East

            // Overhead Roof Trusses
            for (let x = -28; x <= 28; x += 8) {
                const truss = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 36), darkSteelMat);
                truss.position.set(x, 9.6, 0);
                scene.add(truss);
            }

            // Central Passage Partition Walls & Atrium Window Grid (z = -2.8 and z = +2.8, with wide doorways)
            const passageSegments = [
                [-29, -2.8, 5.5], [-19.5, -2.8, 5.0], [-7.5, -2.8, 6.5], [4.0, -2.8, 6.5], [16.5, -2.8, 7.0],
                [-29, 2.8, 5.5],  [-19.5, 2.8, 5.0],  [-7.5, 2.8, 6.5],  [4.0, 2.8, 6.5],  [16.5, 2.8, 7.0]
            ];
            passageSegments.forEach(([px, pz, pw]) => {
                addBoxObstacle(px, 0.55, pz, pw, 1.1, 0.3, wallMat, true, false);
                const gPane = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.2, 2.2, 0.08), glassMat);
                gPane.position.set(px, 2.2, pz);
                scene.add(gPane);
                const topBar = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.25, 0.34), steelMat);
                topBar.position.set(px, 3.4, pz);
                scene.add(topBar);
            });
            // Central Atrium Tall Window Feature (x: 0..8, z: -2.8)
            const atriumFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 0.14), glassMat);
            atriumFrame.position.set(4.0, 5.3, -2.8);
            scene.add(atriumFrame);

