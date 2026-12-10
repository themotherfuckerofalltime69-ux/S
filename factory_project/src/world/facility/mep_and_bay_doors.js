            // 9. HIGH-DETAIL ARCHITECTURAL MEP & X-BRACED BAY DOORS (from Interior Line-Art Blueprint)
            const ductMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.72 });
            const doorMat = new THREE.MeshStandardMaterial({ color: 0x3f4a5a, roughness: 0.48, metalness: 0.65 });
            const tubeLightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

            // Dense Secondary Roof Purlins
            for (let pz = -15; pz <= 15; pz += 3) {
                const purlin = new THREE.Mesh(new THREE.BoxGeometry(62, 0.16, 0.12), steelMat);
                purlin.position.set(0, 9.75, pz);
                scene.add(purlin);
            }

            // Rectangular HVAC Air-Handling Ductwork + Flanges
            [-6.5, 6.5].forEach(dz => {
                const duct = new THREE.Mesh(new THREE.BoxGeometry(56, 0.52, 0.78), ductMat);
                duct.position.set(0, 8.95, dz);
                scene.add(duct);
                for (let sx = -24; sx <= 24; sx += 6) {
                    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.84), darkSteelMat);
                    flange.position.set(sx, 8.95, dz);
                    scene.add(flange);
                }
            });

            // Hanging Twin-Tube Fluorescent Strip Lights
            for (let lx = -22; lx <= 22; lx += 8) {
                [-10, 0, 10].forEach(lz => {
                    const housing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.10, 0.36), steelMat);
                    housing.position.set(lx, 8.75, lz);
                    scene.add(housing);
                    const tube = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 0.26), tubeLightMat);
                    tube.position.set(lx, 8.68, lz);
                    scene.add(tube);
                    addBeam3D([lx - 1.0, 8.80, lz], [lx - 1.0, 9.55, lz], 0.03, darkSteelMat);
                    addBeam3D([lx + 1.0, 8.80, lz], [lx + 1.0, 9.55, lz], 0.03, darkSteelMat);
                });
            }

            // Wall-Mounted Conduit Piping Runs, Electrical Breaker Cabinets & J-Hooks
            [3.75, 4.05, 4.35].forEach(py => {
                addBeam3D([-31.4, py, -17.35], [31.4, py, -17.35], 0.06, ductMat);
                addBeam3D([-31.4, py,  17.35], [31.4, py,  17.35], 0.06, ductMat);
            });
            addBeam3D([-31.4, 4.05, -17.35], [-31.4, 4.05, 17.35], 0.07, ductMat);

            [-15.0, -3.5, 11.5].forEach(ex => {
                const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.35), doorMat);
                cab.position.set(ex, 2.1, -17.25);
                scene.add(cab);
            });
            for (let hx = -24; hx <= 24; hx += 4) {
                const hook = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.22), darkSteelMat);
                hook.position.set(hx, 7.6, 17.35);
                scene.add(hook);
            }

            // Heavy Double-Leaf X-Braced Industrial Bay Doors (Open Right Pair)
            function buildBayDoorPortal(cx, cz) {
                const header = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.55, 0.42), steelMat);
                header.position.set(cx, 4.15, cz);
                scene.add(header);
                [-3.65, 3.65].forEach(dx => {
                    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.0, 0.42), darkSteelMat);
                    post.position.set(cx + dx, 2.0, cz);
                    scene.add(post);
                });

                function addDoorLeaf(hx, hz, rotY) {
                    const leaf = new THREE.Group();
                    leaf.position.set(hx, 0, hz);
                    leaf.rotation.y = rotY;
                    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.70, 2.82, 0.07), doorMat);
                    panel.position.set(0.85, 1.41, 0);
                    leaf.add(panel);
                    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.92, 0.04), glassMat);
                    glass.position.set(0.85, 3.34, 0);
                    leaf.add(glass);
                    // X-bracing bars on lower two tiers
                    [[0.08, 0.08, 1.62, 1.38], [1.62, 0.08, 0.08, 1.38], [0.08, 1.46, 1.62, 2.76], [1.62, 1.46, 0.08, 2.76]].forEach(([x0, y0, x1, y1]) => {
                        const bLen = Math.hypot(x1 - x0, y1 - y0);
                        const bar = new THREE.Mesh(new THREE.BoxGeometry(bLen, 0.055, 0.10), darkSteelMat);
                        bar.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
                        bar.rotation.z = Math.atan2(y1 - y0, x1 - x0);
                        leaf.add(bar);
                    });
                    scene.add(leaf);
                }
                // Left pair ajar, Right pair swung open 78 degrees into bay
                addDoorLeaf(cx - 3.50, cz, 0.0);
                addDoorLeaf(cx - 0.04, cz, Math.PI + 0.14);
                addDoorLeaf(cx + 0.08, cz, 1.35);
                addDoorLeaf(cx + 3.50, cz, Math.PI - 1.35);
            }
            buildBayDoorPortal(-14.0, -2.8);
            buildBayDoorPortal(10.5, 2.8);


            // 10. 2ND STORY (Y = 5.2m) + ABANDONED BASEMENT (Y = -4.5m) + EXTERIOR YARD (X: 32..54)
            const upperFloorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
            const baseConcreteMat = new THREE.MeshStandardMaterial({ color: 0x171a1f, roughness: 0.95, metalness: 0.08 });
            const rustMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85, metalness: 0.45 });
            const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.92, metalness: 0.05 });

