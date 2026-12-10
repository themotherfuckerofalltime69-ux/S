            const vmPivot = new THREE.Group();
            vmScene.add(vmPivot);

            const vmRifle = buildTypeBlastMesh();
            vmRifle.position.set(0.18, -0.19, -0.34);
            vmRifle.rotation.set(0, Math.PI, 0); // +Z barrel points -Z into screen
            const vmSight = buildStellarSightMesh();
            vmSight.position.set(0, 0.189, 0.02); // Mounted cleanly atop upper receiver rail (maxY=0.1894)
            vmRifle.add(vmSight);
            vmPivot.add(vmRifle);

            const vmMuzzleLight = new THREE.PointLight(0x4fd1c5, 0, 3);
            vmMuzzleLight.position.set(0.18, -0.14, -0.70);
            vmPivot.add(vmMuzzleLight);
            const vmMuzzleFlash = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.045, 0),
                new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })
            );
            vmMuzzleFlash.position.set(0.18, -0.13, -0.68);
            vmMuzzleFlash.visible = false;
            vmPivot.add(vmMuzzleFlash);

            // Attach KINETIX Forearm & Hand meshes onto the viewmodel
            const kinMats = {
                'Armor_Matte_White': new THREE.MeshStandardMaterial({ color: 0xdce2ea, roughness: 0.36, metalness: 0.45 }),
                'Frame_Dark_Titanium': new THREE.MeshStandardMaterial({ color: 0x222a36, roughness: 0.45, metalness: 0.72 }),
                'Gear_Brushed_Steel': new THREE.MeshStandardMaterial({ color: 0x8992a0, roughness: 0.25, metalness: 0.85 }),
                'Piston_Chrome': new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.15, metalness: 0.95 }),
                'Joint_Gunmetal': new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.38, metalness: 0.78 }),
                'Accent_Teal': new THREE.MeshStandardMaterial({ color: 0x4fd1c5, emissive: 0x165e58, roughness: 0.25, metalness: 0.65 })
            };
            const rArmGroup = new THREE.Group();
            rArmGroup.position.set(0.24, -0.25, -0.12);
            rArmGroup.rotation.set(0.18, 2.95, 0.12);
            const lArmGroup = new THREE.Group();
            lArmGroup.position.set(-0.20, -0.26, -0.22);
            lArmGroup.rotation.set(0.22, -2.55, -0.28);

            KINETIX_MESH_DATA.forEach(batch => {
                if (!batch.bone.includes('elbow') && !batch.bone.includes('wrist')) return;
                const mat = kinMats[batch.mat] || kinMats.Frame_Dark_Titanium;
                const lGeo = new THREE.BufferGeometry();
                lGeo.setAttribute('position', new THREE.Float32BufferAttribute(batch.pos, 3));
                lGeo.computeVertexNormals();
                const offZ = batch.bone === 'l_wrist' ? 0.42 : 0;
                const lm = new THREE.Mesh(lGeo, mat);
                lm.position.z = offZ;
                lArmGroup.add(lm);

                const src = batch.pos;
                const rPos = new Float32Array(src.length);
                for (let i = 0; i < src.length; i += 9) {
                    rPos[i] = -src[i]; rPos[i+1] = src[i+1]; rPos[i+2] = src[i+2];
                    rPos[i+3] = -src[i+6]; rPos[i+4] = src[i+7]; rPos[i+5] = src[i+8];
                    rPos[i+6] = -src[i+3]; rPos[i+7] = src[i+4]; rPos[i+8] = src[i+5];
                }
                const rGeo = new THREE.BufferGeometry();
                rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
                rGeo.computeVertexNormals();
                const rm = new THREE.Mesh(rGeo, mat);
                rm.position.z = offZ;
                rArmGroup.add(rm);
            });
            vmPivot.add(rArmGroup, lArmGroup);

            // Enemy NPC Soldiers (FPS Mannequin Cage-Rig [v.2.0] + TypeBlast)
            const enemies = [];
            const enemyShots = [];
            const playerShots = [];
            const fxParticles = [];
            const fxGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
