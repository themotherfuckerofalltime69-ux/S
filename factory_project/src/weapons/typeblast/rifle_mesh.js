            function dec16(b64, signed) {
                const bin = atob(b64);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                return signed ? new Int16Array(bytes.buffer) : new Uint16Array(bytes.buffer);
            }

            function buildTypeBlastMesh() {
                const grp = new THREE.Group();
                const mats = {
                    body:   new THREE.MeshStandardMaterial({ color: 0x1e2632, roughness: 0.35, metalness: 0.8 }),
                    steel:  new THREE.MeshStandardMaterial({ color: 0x8992a0, roughness: 0.24, metalness: 0.88 }),
                    accent: new THREE.MeshStandardMaterial({ color: 0x4fd1c5, emissive: 0x165e58, roughness: 0.25, metalness: 0.65 }),
                    shroud: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.42 })
                };
                Object.keys(TYPEBLAST_DATA).forEach(k => {
                    const d = TYPEBLAST_DATA[k];
                    const q = dec16(d.v, true);
                    const pos = new Float32Array(q.length);
                    for (let i = 0; i < q.length; i++) pos[i] = q[i] / 10000.0;
                    const geo = new THREE.BufferGeometry();
                    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
                    geo.setIndex(new THREE.BufferAttribute(dec16(d.i, false), 1));
                    geo.computeVertexNormals();
                    grp.add(new THREE.Mesh(geo, mats[k] || mats.body));
                });
                return grp;
            }


            // STELLAR Thermal / Reflex Optic Sight (Mounted on TypeBlast Upper Rail)
