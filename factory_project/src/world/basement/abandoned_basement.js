            // --- B. ABANDONED BASEMENT (Y = -4.5m) & STAIRWELL (X: 12..18, Z: 11.5..14.5) ---
            addFloorSlab(-12.0, 24.0, 2.0, 16.5, -4.5, baseConcreteMat);
            walkableSurfaces.push({ x0: -12.0, x1: 24.0, z0: 2.0, z1: 16.5, y0: -4.5, y1: -4.5, type: 'flat' });

            // Basement Staircase descending East -> West from (18, 0) down to (12, -4.5)
            for (let s = 0; s < 14; s++) {
                const t = (s + 0.5) / 14;
                const tr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.10, 2.8), baseConcreteMat);
                tr.position.set(18.0 - t * 6.0, -t * 4.5, 13.0);
                scene.add(tr);
            }
            addBeam3D([18.0, 1.05, 11.6], [12.0, -3.45, 11.6], 0.05, rustMat);
            addBeam3D([18.0, 1.05, 14.4], [12.0, -3.45, 14.4], 0.05, rustMat);
            walkableSurfaces.push({ x0: 12.0, x1: 18.0, z0: 11.6, z1: 14.4, y0: -4.5, y1: 0.0, type: 'rampX' });

            // Basement Perimeter Walls (Y: -4.5 to -0.15)
            addBoxObstacle(-12.0, -2.3, 9.25, 0.5, 4.4, 14.5, baseConcreteMat, true);
            addBoxObstacle(6.0, -2.3, 2.0, 36.0, 4.4, 0.5, baseConcreteMat, true);
            addBoxObstacle(6.0, -2.3, 16.5, 36.0, 4.4, 0.5, baseConcreteMat, true);
            // East basement wall with open exit tunnel doorway at Z:[8.5..12.5]
            addBoxObstacle(24.0, -2.3, 5.25, 0.5, 4.4, 6.5, baseConcreteMat, true);
            addBoxObstacle(24.0, -2.3, 14.5, 0.5, 4.4, 4.0, baseConcreteMat, true);

            // Abandoned Basement Props, Rusted Pillars, Pipes & Dim Emergency Lights
            [-4, 4, 12].forEach(bx => {
                addBoxObstacle(bx, -2.3, 7.5, 0.7, 4.4, 0.7, baseConcreteMat, true);
                const eLight = new THREE.PointLight(0xf59e0b, 0.75, 14, 1.8);
                eLight.position.set(bx, -0.8, 10.0);
                scene.add(eLight);
            });
            addBoxObstacle(-6.0, -3.8, 12.0, 2.2, 1.4, 1.2, rustMat, true);
            addBoxObstacle(2.0, -3.9, 5.0, 1.8, 1.2, 1.8, rustMat, true);

            addTerminal(-8.0, 10.0, '[E] Restart Basement Generator (+30 Armor)', () => {
                player.hp = Math.min(100, player.hp + 30);
                updateHUD();
                addFeed('BASEMENT GENERATOR ONLINE · +30 ARMOR');
            });
            interactiveTerminals[interactiveTerminals.length - 1].beacon.position.y = -2.75;
            interactiveTerminals[interactiveTerminals.length - 1].y = -4.5;

