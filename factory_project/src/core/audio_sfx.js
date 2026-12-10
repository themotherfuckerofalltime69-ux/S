      // Audio Synthesizer (Web Audio API)
            let audioCtx = null;
            let muted = false;
            function ensureAudio() {
                if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                if (audioCtx.state === 'suspended') audioCtx.resume();
            }
            function playSFX(type) {
                if (muted || !audioCtx) return;
                const now = audioCtx.currentTime;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                if (type === 'shoot') {
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(520, now);
                    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
                    gain.gain.setValueAtTime(0.16, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.start(now); osc.stop(now + 0.1);
                } else if (type === 'hit') {
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(1100, now);
                    osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
                    gain.gain.setValueAtTime(0.12, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                    osc.start(now); osc.stop(now + 0.06);
                } else if (type === 'reload') {
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(240, now);
                    osc.frequency.setValueAtTime(380, now + 0.12);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                    osc.start(now); osc.stop(now + 0.22);
                } else if (type === 'jump') {
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(140, now);
                    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                    osc.start(now); osc.stop(now + 0.09);
                } else if (type === 'doorwarp') {
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(320, now);
                    osc.frequency.setValueAtTime(220, now + 0.08);
                    osc.frequency.setValueAtTime(480, now + 0.16);
                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
                    osc.start(now); osc.stop(now + 0.26);
                } else if (type === 'land') {
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(110, now);
                    osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    osc.start(now); osc.stop(now + 0.12);
                } else if (type === 'kill') {
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(440, now);
                    osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                    osc.start(now); osc.stop(now + 0.18);
                }
            }

            // Renderer & Scene
            const canvas = document.getElementById('game-canvas');
            const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.shadowMap.enabled = true;
            renderer.autoClear = false;

            const scene = new THREE.Scene();
            scene.fog = new THREE.FogExp2(0x05070a, 0.025);
            const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 120);

            // Second-pass depth-cleared FPS Viewmodel Scene (prevents wall clipping)
            const vmScene = new THREE.Scene();
            const vmCamera = new THREE.PerspectiveCamera(56, 1, 0.01, 10);

            [scene, vmScene].forEach(s => {
                s.add(new THREE.AmbientLight(0x94a3b8, 0.65));
                const kl = new THREE.DirectionalLight(0xfff4e0, 1.3);
                kl.position.set(6, 10, 6);
                s.add(kl);
                const rl = new THREE.DirectionalLight(0x4fd1c5, 1.3);
                rl.position.set(-5, 4, -5);
                s.add(rl);
            });

            // Arena Environment — CNC Industrial Facility (from Floorplan & Elevation Blueprints)
            scene.fog = new THREE.FogExp2(0x060a10, 0.014);
            camera.far = 240;
            camera.updateProjectionMatrix();

            // Additional industrial ceiling & bay fill lights
            const hemiLight = new THREE.HemisphereLight(0x8fa8ff, 0x1a202c, 0.55);
            scene.add(hemiLight);
            [[-22, 7.5, -9], [0, 7.5, 0], [18, 7.5, -9], [-22, 7.5, 9], [18, 7.5, 9]].forEach(([lx, ly, lz]) => {
                const pl = new THREE.PointLight(0xa5f3fc, 0.75, 26, 1.5);
                pl.position.set(lx, ly, lz);
                scene.add(pl);
            });

            // Procedural Concrete & Safety Lane Floor Texture
