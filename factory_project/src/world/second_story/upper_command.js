            // --- A. 2ND STORY (Y = 5.2m) ---
            // North Wing 2nd Story Deck (X: -31.5 to +14.0, Z: -17.5 to -3.2) & West Wing (X: -31.5 to -16.0, Z: -3.2 to +17.5)
            addFloorSlab(-31.5, 14.0, -17.5, -3.2, 5.2, upperFloorMat);
            addFloorSlab(-31.5, -16.0, -3.2, 17.5, 5.2, upperFloorMat);
            walkableSurfaces.push({ x0: -31.5, x1: 14.0, z0: -17.5, z1: -3.2, y0: 5.2, y1: 5.2, type: 'flat' });
            walkableSurfaces.push({ x0: -31.5, x1: -16.0, z0: -3.2, z1: 17.5, y0: 5.2, y1: 5.2, type: 'flat' });

            // Bridge connecting 4.2m Mezzanine Upper Platform (X: 7.8..12.6, Z: -8.2) up to 2nd Story (5.2m)
            addBeam3D([10.5, 4.2, -8.2], [10.5, 5.2, -10.2], 0.12, darkSteelMat);
            for (let s = 0; s < 4; s++) {
                const t = (s + 0.5) / 4;
                const tr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.48), grateMat);
                tr.position.set(10.5, 4.2 + t * 1.0, -8.2 - t * 2.0);
                scene.add(tr);
            }
            walkableSurfaces.push({ x0: 9.6, x1: 11.4, z0: -10.2, z1: -8.2, y0: 5.2, y1: 4.2, type: 'rampZ' });

            // Dedicated Main 2nd-Story Staircase in South-West (X: -16.0 to -8.0, Z: 4.5..6.3)
            for (let s = 0; s < 16; s++) {
                const t = (s + 0.5) / 16;
                const tr = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 1.8), grateMat);
                tr.position.set(-8.0 - t * 8.0, t * 5.2, 5.4);
                scene.add(tr);
            }
            addBeam3D([-8.0, 0, 4.5], [-16.0, 5.2, 4.5], 0.14, darkSteelMat);
            addBeam3D([-8.0, 0, 6.3], [-16.0, 5.2, 6.3], 0.14, darkSteelMat);
            addBeam3D([-8.0, 1.05, 4.5], [-16.0, 6.25, 4.5], 0.05, railMat);
            addBeam3D([-8.0, 1.05, 6.3], [-16.0, 6.25, 6.3], 0.05, railMat);
            walkableSurfaces.push({ x0: -16.0, x1: -8.0, z0: 4.5, z1: 6.3, y0: 5.2, y1: 0.0, type: 'rampX' });

            // 2nd-Story Safety Railings overlooking the open Atrium
            [[[-31.5, -3.2], [14.0, -3.2]], [[14.0, -17.5], [14.0, -3.2]], [[-16.0, -3.2], [-16.0, 4.5]], [[-16.0, 6.3], [-16.0, 17.5]]].forEach(([p0, p1]) => {
                addBeam3D([p0[0], 6.25, p0[1]], [p1[0], 6.25, p1[1]], 0.05, railMat);
                addBeam3D([p0[0], 5.75, p0[1]], [p1[0], 5.75, p1[1]], 0.04, railMat);
            });

            // 2nd-Story Control Office Desks & Tactical Terminal
            addBoxObstacle(-22.0, 5.7, -10.0, 4.5, 1.0, 1.4, steelMat, true, true);
            addBoxObstacle(-24.0, 5.7, 10.0, 3.6, 1.0, 1.4, steelMat, true, true);
            addTerminal(-22.0, -8.5, '[E] Sync 2nd-Floor Command (+200 Score)', () => {
                player.score += 200;
                document.getElementById('ui-score').textContent = player.score;
                addFeed('2ND STORY COMMAND SYNCED · +200');
            });
            // Raise 2nd-story terminal beacon height
            interactiveTerminals[interactiveTerminals.length - 1].beacon.position.y = 6.95;
            interactiveTerminals[interactiveTerminals.length - 1].y = 5.2;

