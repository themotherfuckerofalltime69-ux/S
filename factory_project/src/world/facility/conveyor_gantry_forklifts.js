            // 3. CONVEYOR SYSTEM (North-Central L-Shaped & Straight Runs + Animated Crates)
            function buildConveyorRun(x, z, len, dirX, dirZ) {
                const w = dirX !== 0 ? len : 1.3;
                const d = dirZ !== 0 ? len : 1.3;
                addBoxObstacle(x, 0.55, z, w, 1.1, d, darkSteelMat, true, true);
                // Rollers
                const steps = Math.floor(len / 0.7);
                for (let i = 0; i < steps; i++) {
                    const offset = -len / 2 + 0.35 + i * 0.7;
                    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), steelMat);
                    if (dirX !== 0) {
                        roller.rotation.x = Math.PI / 2;
                        roller.position.set(x + offset, 1.12, z);
                    } else {
                        roller.rotation.z = Math.PI / 2;
                        roller.position.set(x, 1.12, z + offset);
                    }
                    scene.add(roller);
                }
            }
            // North Conveyor System
            buildConveyorRun(-2.0, -14.2, 18.0, 1, 0);
            buildConveyorRun(-11.0, -9.8, 7.6, 0, 1);
            // East Loading Dock Conveyor
            buildConveyorRun(27.5, 9.5, 10.5, 0, 1);

            // Animated crates gliding on the main North conveyor
            for (let i = 0; i < 6; i++) {
                const cMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), i % 2 === 0 ? yellowMat : wallMat);
                cMesh.position.set(-10 + i * 3.0, 1.42, -14.2);
                cMesh.castShadow = true;
                scene.add(cMesh);
                conveyorCrates.push({ mesh: cMesh, t: i / 6 });
            }

            // 4. WORKTABLES (North & South Bays)
            [[-4.0, -7.2], [4.5, -7.2], [11.0, 8.5], [11.0, 13.5]].forEach(([wx, wz]) => {
                addBoxObstacle(wx, 0.5, wz, 2.8, 1.0, 1.2, steelMat, true, false);
                const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.08), trimMat);
                monitor.position.set(wx - 0.6, 1.25, wz);
                scene.add(monitor);
            });

            // 5. OVERHEAD GANTRY CRANE (Animated Bridge Crane spanning North Bay)
            const craneRailsZ = [-16.2, -3.4];
            craneRailsZ.forEach(rz => {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 0.4), darkSteelMat);
                rail.position.set(8, 7.6, rz);
                scene.add(rail);
            });
            const gantryGroup = new THREE.Group();
            gantryGroup.position.set(6, 7.9, -9.8);
            const girder1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 13.2), yellowMat);
            girder1.position.x = -0.6;
            const girder2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 13.2), yellowMat);
            girder2.position.x = 0.6;
            const trolley = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.8), darkSteelMat);
            trolley.position.set(0, -0.3, 0);
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), steelMat);
            cable.position.set(0, -2.0, 0);
            const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), yellowMat);
            hookBlock.position.set(0, -3.6, 0);
            gantryGroup.add(girder1, girder2, trolley, cable, hookBlock);
            scene.add(gantryGroup);

            // 6. INDUSTRIAL FORKLIFTS (East Bay & North-East Staging)
            function buildForklift(fx, fz, rotY) {
                const fl = new THREE.Group();
                fl.position.set(fx, 0, fz);
                fl.rotation.y = rotY;
                const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 2.2), yellowMat);
                body.position.y = 0.7; body.castShadow = true; fl.add(body);
                const cage = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.2), darkSteelMat);
                cage.position.set(0, 1.75, -0.2); fl.add(cage);
                const mast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 0.2), darkSteelMat);
                mast.position.set(0, 1.4, 1.2); fl.add(mast);
                const forkL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.3), steelMat);
                forkL.position.set(-0.35, 0.22, 1.85); fl.add(forkL);
                const forkR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.3), steelMat);
                forkR.position.set(0.35, 0.22, 1.85); fl.add(forkR);
                [[-0.75, 0.8], [0.75, 0.8], [-0.75, -0.8], [0.75, -0.8]].forEach(([wx, wz]) => {
                    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 10), darkSteelMat);
                    wh.rotation.z = Math.PI / 2;
                    wh.position.set(wx, 0.35, wz);
                    fl.add(wh);
                });
                scene.add(fl);
                solidMeshes.push(body);
                obstacles.push({ x: fx, z: fz, hw: 1.2, hd: 1.6 });
            }
            buildForklift(23.5, 9.5, -Math.PI * 0.15);
            buildForklift(21.5, -8.5, Math.PI * 0.65);

