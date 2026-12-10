            // 6. Deserted Gas Station Canopy & Pumps (X: 62..70, Z: -36..-27)
            const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.45, 9.0), darkRoofMat);
            canopy.position.set(66.0, 4.6, -32.0);
            scene.add(canopy);
            [[62.5, -35.5], [69.5, -35.5], [62.5, -28.5], [69.5, -28.5]].forEach(([px, pz]) => {
                addBoxObstacle(px, 2.3, pz, 0.35, 4.6, 0.35, steelMat, true);
            });
            addBoxObstacle(66.0, 0.85, -32.0, 1.2, 1.7, 3.6, yellowMat, true);

            // Streetlamps casting dim amber/sodium pools along Main Avenue & Cross Street
            const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
            [[-28, 43.2], [-10, 43.2], [10, 43.2], [28, 43.2], [-20, 55.2], [20, 55.2]].forEach(([lz, lx]) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.2, 8), darkSteelMat);
                pole.position.set(lx, 3.1, lz);
                scene.add(pole);
                const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.35), lampGlowMat);
                head.position.set(lx + (lx < 49 ? 0.5 : -0.5), 6.15, lz);
                scene.add(head);
                const sLight = new THREE.PointLight(0xfbbf24, 0.85, 22, 1.6);
                sLight.position.set(lx + (lx < 49 ? 1.2 : -1.2), 5.6, lz);
                scene.add(sLight);
            });

            // Abandoned Vehicles, Concrete Barriers & Town Extraction Terminal
            [[46.0, -14.0, 0.25], [51.5, 18.0, -0.4], [74.0, 2.5, 1.4]].forEach(([vx, vz, rot]) => {
                const car = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 4.3), rustMat);
                car.position.set(vx, 0.68, vz);
                car.rotation.y = rot;
                scene.add(car);
                obstacles.push({ x: vx, z: vz, hw: 1.5, hd: 2.2, minY: 0, maxY: 1.6 });
            });
            addBoxObstacle(42.0, 0.6, 5.5, 1.2, 1.2, 3.4, steelMat, true);
            addBoxObstacle(42.0, 0.6, 15.5, 1.2, 1.2, 3.4, steelMat, true);

            // Town Radio Extraction Terminal in front of Municipal Station
            addTerminal(78.0, 8.0, '[E] Activate Town Radio Extraction (+300 Score)', () => {
                player.score += 300;
                document.getElementById('ui-score').textContent = player.score;
                addFeed('TOWN RADIO EXTRACTION SIGNAL SENT · +300');
            });

            // Moonlit Sky Floodlight
            const moonLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
            moonLight.position.set(70, 40, -25);
            scene.add(moonLight);

            function getFactoryZone(px, pz) {
                if (px > 32.0) {
                    if (px > 100.0 || Math.abs(pz) > 42.0) return 'OPEN DESERT OUTSKIRTS';
                    if (px < 56.0) return 'DESERT TOWN — MAIN AVE';
                    return pz < 0 ? 'DESERT TOWN — NORTH BLOCK' : 'DESERT TOWN — SOUTH BLOCK';
                }
                if (player.pos.y > 4.8) return '2ND STORY COMMAND';
                if (player.pos.y < -0.5) return px > 23.5 ? 'BASEMENT EXIT TUNNEL' : 'ABANDONED BASEMENT';
                if (Math.abs(pz) <= 3.0) return 'CENTRAL PASSAGE';
                if (pz < -3.0) {
                    if (px < -20.5) return 'STORAGE RACKS';
                    if (px < -12.5) return 'CNC MACHINE CELL (N)';
                    if (px < 14.0) return 'CONVEYOR BAY';
                    return 'GANTRY & LOADING (NE)';
                } else {
                    if (px < -12.5) return 'CNC MACHINE CELLS (SW)';
                    if (px < 14.0) return 'MACHINING FLOOR (S)';
                    return 'FORKLIFT LOADING DOCK';
                }
            }

            function interactNearestTerminal() {
                if (!player.active) return;
                for (const dw of doorWarps) {
                    if (Math.hypot(player.pos.x - dw.x, player.pos.z - dw.z) < 2.6 && Math.abs((player.pos.y - 1.65) - dw.y) < 1.2) {
                        triggerDoorWarp(dw);
                        return;
                    }
                }
                for (const t of interactiveTerminals) {
                    const dist = Math.hypot(player.pos.x - t.x, player.pos.z - t.z);
                    if (dist < 2.8 && Math.abs((player.pos.y - 1.65) - (t.y || 0)) < 1.8 && !t.used) {
                        t.used = true;
                        t.beaconMat.color.setHex(0x64748b);
                        playSFX('kill');
                        t.actionFn();
                        break;
                    }
                }
            }

