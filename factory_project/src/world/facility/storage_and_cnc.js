            // 1. STORAGE RACKS (North-West: x -30 to -21, z -16 to -4.5)
            const crateColors = [0xd4a373, 0xf472b6, 0x38bdf8, 0xeab308];
            function buildStorageRack(rx, rz, lengthZ) {
                addBoxObstacle(rx, 2.6, rz, 1.4, 5.2, lengthZ, darkSteelMat, true, false);
                // Uprights & orange horizontal shelf beams + crates
                for (let lv = 0; lv < 4; lv++) {
                    const sy = 0.6 + lv * 1.35;
                    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, lengthZ + 0.1), yellowMat);
                    shelf.position.set(rx, sy, rz);
                    scene.add(shelf);
                    for (let cz = rz - lengthZ / 2 + 1.0; cz <= rz + lengthZ / 2 - 1.0; cz += 2.0) {
                        const cMat = new THREE.MeshStandardMaterial({
                            color: crateColors[(Math.abs(Math.round(rx + cz + lv))) % crateColors.length],
                            roughness: 0.7
                        });
                        const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.3), cMat);
                        box.position.set(rx, sy + 0.48, cz);
                        box.castShadow = true;
                        scene.add(box);
                    }
                }
            }
            buildStorageRack(-29.2, -10.5, 11.0);
            buildStorageRack(-24.8, -10.5, 11.0);

            // 2. CNC MACHINE CELLS (North-West & South-West)
            function buildCNCMachine(cx, cz, rotY = 0) {
                const grp = new THREE.Group();
                grp.position.set(cx, 0, cz);
                grp.rotation.y = rotY;
                // Main enclosure
                const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.7, 2.6), steelMat);
                body.position.y = 1.35;
                body.castShadow = true; body.receiveShadow = true;
                grp.add(body);
                // Illuminated machining bay window
                const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.12), glassMat);
                win.position.set(-0.3, 1.55, 1.31);
                grp.add(win);
                // Spindle head inside
                const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.8, 8), yellowMat);
                spindle.position.set(-0.3, 1.65, 0.6);
                grp.add(spindle);
                // Operator control console
                const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.4, 0.45), darkSteelMat);
                consoleBox.position.set(1.2, 0.9, 1.42);
                grp.add(consoleBox);
                const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.38), trimMat);
                screen.position.set(1.2, 1.25, 1.66);
                grp.add(screen);
                scene.add(grp);

                const hw = (rotY === 0 || Math.abs(rotY - Math.PI) < 0.1) ? 1.85 : 1.55;
                const hd = (rotY === 0 || Math.abs(rotY - Math.PI) < 0.1) ? 1.55 : 1.85;
                solidMeshes.push(body);
                obstacles.push({ x: cx, z: cz, hw, hd });
            }
            // North CNC Machine Cell
            buildCNCMachine(-17.5, -12.5, 0);
            buildCNCMachine(-17.5, -6.8, 0);
            // South-West CNC Machine Cells
            buildCNCMachine(-26.5, 8.5, Math.PI);
            buildCNCMachine(-26.5, 14.0, Math.PI);
            buildCNCMachine(-18.5, 11.2, Math.PI / 2);
            // South-Central CNC & Inspection Cells
            buildCNCMachine(-6.0, 9.5, Math.PI);
            buildCNCMachine(3.5, 9.5, Math.PI);

