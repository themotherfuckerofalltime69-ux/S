            // 7. INTERACTIVE FACILITY TERMINALS (Exploration Objectives)
            function addTerminal(tx, tz, label, actionFn) {
                const ped = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.6), darkSteelMat);
                ped.position.set(tx, 0.65, tz);
                scene.add(ped);
                const beaconMat = new THREE.MeshBasicMaterial({ color: 0x4ef5b8 });
                const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), beaconMat);
                beacon.position.set(tx, 1.75, tz);
                scene.add(beacon);
                interactiveTerminals.push({ x: tx, z: tz, label, beacon, beaconMat, used: false, actionFn });
            }
            addTerminal(-20.5, -4.2, '[E] Scan Storage Manifest (+15 Armor)', () => {
                player.hp = Math.min(100, player.hp + 15);
                updateHUD();
                addFeed('STORAGE MANIFEST SYNCED · +15 ARMOR');
            });
            addTerminal(-14.2, -4.2, '[E] Overclock CNC Cell (Instant Reload)', () => {
                player.ammo = 30; player.reloading = 0;
                updateHUD();
                addFeed('CNC CELL OVERCLOCKED · MAG FULL');
            });
            addTerminal(11.5, -4.2, '[E] Override Gantry Crane (+100 Score)', () => {
                player.score += 100;
                document.getElementById('ui-score').textContent = player.score;
                addFeed('GANTRY CRANE OVERRIDDEN · +100');
            });
            addTerminal(20.5, 4.2, '[E] Restore Dock Power (+25 Armor)', () => {
                player.hp = Math.min(100, player.hp + 25);
                updateHUD();
                addFeed('DOCK POWER RESTORED · +25 ARMOR');
            });


