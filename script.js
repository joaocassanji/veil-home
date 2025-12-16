document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // GLITCH CONFIGURATION
    // Control frequency (seconds) and probability (percentage)
    // ==========================================
    const glitchConfig = {
        // 2. TRIGGER RANDOM GLITCH (Title Effect)
        randomGlitch: {
            intervalMin: 1.5, // Seconds (Minimum time between checks)
            intervalMax: 4.5, // Seconds (Maximum time between checks)
            probability: 100, // Percent (0-100) chance to trigger
            durationMin: 0.05,// Seconds (Min duration of glitch)
            durationMax: 0.25 // Seconds (Max duration of glitch)
        },
        // 4. EXISTENTIAL GLITCHES (Hidden Truths Flashing)
        truthFlash: {
            intervalMin: 1.5, // Seconds
            intervalMax: 4.5, // Seconds
            probability: 30, // Percent
            durationMin: 0.3,// Seconds
            durationMax: 0.6 // Seconds
        },
        // Text Swapping (Glitch Lines)
        textSwap: {
            interval: 2.5,    // Seconds
            probability: 30,  // Percent
            durationMin: 0.3,// Seconds
            durationMax: 0.6  // Seconds
        },
        // Global Screen Shake
        screenShake: {
            intervalMin: 2.0, // Seconds
            intervalMax: 6.0, // Seconds
            probability: 80,  // Percent
            durationMin: 0.1, // Seconds
            durationMax: 0.3  // Seconds
        },
        // 5. BROWSER INTERACTION GLITCHES
        browserGlitch: {
            intervalMin: 3.0,
            intervalMax: 8.0,
            probability: 50,
            // Sub-probabilities
            allowScrollJump: true,
            allowUrlGlitch: true,
            allowTitleGlitch: true
        },
        // 6. META GLITCHES (Console & DOM)
        metaGlitch: {
            console: {
                intervalMin: 2.0,
                intervalMax: 3.0,
                probability: 40
            },
            dom: {
                intervalMin: 2.0,
                intervalMax: 3.0,
                probability: 60
            }
        },
        // 7. AUDIO SETTINGS
        audio: {
            masterVolume: 0.30,
            
            // Random Static (White Noise)
            static: {
                probability: 5, // % chance to play when triggered by visual glitch
                volume: 0.04,
                durationMin: 0.05,
                durationMax: 0.1,
                // NEW: Volume Burst/Peak Effect
                burst: {
                    probability: 30,   // % chance any static sound triggers a burst
                    volumeMin: 0.1,    // Min volume for burst
                    volumeMax: 0.2,    // Max volume for burst (very loud)
                }
            },
            
            // Digital Tones
            tones: {
                probability: 30, // % chance to play when triggered
                volume: 0.05,
                minFreq: 50,
                maxFreq: 100,
                duration: 0.06
            },
            
            // Background Drone
            drone: {
                baseFreq: 55, // Hz
                volume: 0.04,
                // NEW: Drone Burst/Swell Effect
                burst: {
                    probability: 3,   // % chance per check to swell
                    volumeMax: 0.5,   // Max volume for swell
                    duration: 1      // Duration of swell (rise + fall)
                }
            },
            
            // Physical Sounds (Knock)
            knock: {
                probability: 25, // Chance to play periodically
                intervalMin: 10,  // Seconds
                intervalMax: 15,  // Seconds
                volume: 0.8       // Louder to be startling
            },
            
            // Whispers
            whisper: {
                probability: 0,
                intervalMin: 8,
                intervalMax: 20,
                volume: 0.2,     // Subtle
                duration: 2.0    // Duration of whisper phrase
            }
        },
        // 8. INTENSITY PHASE THRESHOLDS
        intensityPhases: {
            phase1: { timeThreshold: 0, interactionThreshold: 0 },      // Subtle (0-30s)
            phase2: { timeThreshold: 15, interactionThreshold: 15 },    // Moderate (30-90s)
            phase3: { timeThreshold: 35, interactionThreshold: 40 }    // Aggressive (90s+)
        }
    };

    // ==========================================
    // PROCEDURAL AUDIO SYSTEM
    // ==========================================
    let audioCtx;
    let masterGain;
    let droneOsc;
    let droneGain;
    let isAudioStarted = false;

    function initAudio() {
        if (isAudioStarted) return;
        
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            masterGain = audioCtx.createGain();
            masterGain.gain.value = glitchConfig.audio.masterVolume;
            masterGain.connect(audioCtx.destination);
            
            // Start Drone
            startDrone();
            
            // Start Independent Audio Loops
            triggerKnockLoop();
            triggerWhisperLoop();
            
            isAudioStarted = true;
            console.log("%c VEIL AUDIO SYSTEM: INITIALIZED", "color: #0f0; background: #000; font-size: 14px;");
            
            // Start Meta Glitches
            triggerConsoleGlitch();
            triggerDomGlitch();

        } catch (e) {
            console.warn("Audio init failed", e);
        }
    }

    function startDrone() {
        // Low frequency drone
        droneOsc = audioCtx.createOscillator();
        droneOsc.type = 'sawtooth';
        droneOsc.frequency.setValueAtTime(glitchConfig.audio.drone.baseFreq, audioCtx.currentTime); 
        
        // Filter for drone to make it darker
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 120;
        
        droneGain = audioCtx.createGain();
        droneGain.gain.value = glitchConfig.audio.drone.volume; 
        
        droneOsc.connect(filter);
        filter.connect(droneGain);
        droneGain.connect(masterGain);
        
        droneOsc.start();
        
        // Constant Modulation Loop (Pitch + Volume Swells)
        setInterval(() => {
            if(audioCtx.state === 'running') {
                const t = audioCtx.currentTime;
                
                // 1. Subtle Pitch Drift
                droneOsc.frequency.linearRampToValueAtTime(glitchConfig.audio.drone.baseFreq + Math.random() * 5, t + 2);
                 
                // 2. Drone Volume Bursts (Swells)
                if (Math.random() * 100 <= glitchConfig.audio.drone.burst.probability) {
                    const swellDur = glitchConfig.audio.drone.burst.duration;
                    const peakVol = glitchConfig.audio.drone.burst.volumeMax;
                    const baseVol = glitchConfig.audio.drone.volume;
                    
                    // Rise
                    droneGain.gain.linearRampToValueAtTime(peakVol, t + swellDur / 2);
                    // Fall back to base
                    droneGain.gain.linearRampToValueAtTime(baseVol, t + swellDur);
                }
            }
        }, 2000);
    }

    // Short burst of static noise (with Configurable Burst Spikes)
    function playStaticSound(overrideDuration = null) {
        if (!isAudioStarted || audioCtx.state !== 'running') return;
        
        if (Math.random() * 100 > glitchConfig.audio.static.probability) return;

        let duration = overrideDuration;
        if (!duration) {
             const min = glitchConfig.audio.static.durationMin;
             const max = glitchConfig.audio.static.durationMax;
             duration = Math.random() * (max - min) + min;
        }
        
        let volume = glitchConfig.audio.static.volume;
        
        // STATIC BURST LOGIC
        if (Math.random() * 100 <= glitchConfig.audio.static.burst.probability) {
            const vMin = glitchConfig.audio.static.burst.volumeMin;
            const vMax = glitchConfig.audio.static.burst.volumeMax;
            volume = Math.random() * (vMax - vMin) + vMin; // Spike volume
        }

        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        // Highpass to remove muddiness
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;

        const noiseGain = audioCtx.createGain();
        noiseGain.gain.value = volume;
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(masterGain);
        noise.start();
    }

    // High pitch random tone
    function playGlitchTone() {
        if (!isAudioStarted || audioCtx.state !== 'running') return;
        
        if (Math.random() * 100 > glitchConfig.audio.tones.probability) return;

        const osc = audioCtx.createOscillator();
        osc.type = Math.random() > 0.5 ? 'square' : 'sawtooth';
        
        const minFreq = glitchConfig.audio.tones.minFreq;
        const maxFreq = glitchConfig.audio.tones.maxFreq;
        osc.frequency.setValueAtTime(Math.random() * (maxFreq - minFreq) + minFreq, audioCtx.currentTime);
        
        const oscGain = audioCtx.createGain();
        oscGain.gain.value = glitchConfig.audio.tones.volume;
        oscGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + glitchConfig.audio.tones.duration);
        
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        
        osc.start();
        osc.stop(audioCtx.currentTime + glitchConfig.audio.tones.duration);
    }

    // Realistic Dry Knock
    function playKnockSound() {
        if (!isAudioStarted || audioCtx.state !== 'running') return;

        const t = audioCtx.currentTime;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        // 1. Body of the knock (Low Sine)
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(80, t);
        oscillator.frequency.exponentialRampToValueAtTime(40, t + 0.1);
        
        // 2. Filter (Lowpass to sound muffled/wood-like)
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, t);

        // 3. Envelope (Short, sharp)
        gainNode.gain.setValueAtTime(glitchConfig.audio.knock.volume, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(masterGain);

        oscillator.start(t);
        oscillator.stop(t + 0.15);
        
        // Add a tiny bit of noise for texture
        const bufferSize = audioCtx.sampleRate * 0.05;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for(let i=0; i<bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.value = glitchConfig.audio.knock.volume * 0.5;
        noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
        
        noise.connect(filter); // Same filter
        noise.start(t);
    }
    
    function triggerKnockLoop() {
        const minMs = glitchConfig.audio.knock.intervalMin * 1000;
        const maxMs = glitchConfig.audio.knock.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;
        
        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.audio.knock.probability) {
                // Determine knock count: 1, 2, or 3
                const r = Math.random();
                let knockCount = 1;
                
                if (r > 0.8) knockCount = 3;      // 20% chance of triple
                else if (r > 0.4) knockCount = 2; // 40% chance of double
                
                // Play sequence
                playKnockSound();
                
                if (knockCount >= 2) {
                    setTimeout(playKnockSound, 150 + Math.random() * 100);
                }
                
                if (knockCount === 3) {
                    setTimeout(playKnockSound, 350 + Math.random() * 100);
                }
            }
            triggerKnockLoop();
        }, delay);
    }

    // Unintelligible Whisper (Improved: Formants + Syllables)
    function playWhisperSound() {
        if (!isAudioStarted || audioCtx.state !== 'running') return;

        const duration = glitchConfig.audio.whisper.duration; // e.g. 2.0s
        const t = audioCtx.currentTime;
        
        // White Noise Buffer (Better for whispers than pink)
        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;

        // Formant Filters (F1, F2) to simulate vowels
        // We will move these frequencies around to simulate "word" changes
        const f1 = audioCtx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.Q.value = 6;
        
        const f2 = audioCtx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.Q.value = 7;
        
        const highPass = audioCtx.createBiquadFilter();
        highPass.type = 'highpass';
        highPass.frequency.value = 800; // Remove low rumble

        // Connect graph: Noise -> HighPass -> Split to F1/F2 -> Merge -> Gain
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.value = 1.5; // Boost input slightly
        
        noise.connect(highPass);
        highPass.connect(noiseGain);
        
        noiseGain.connect(f1);
        noiseGain.connect(f2);
        
        const whisperGain = audioCtx.createGain();
        whisperGain.gain.setValueAtTime(0, t);
        
        f1.connect(whisperGain);
        f2.connect(whisperGain);
        
        whisperGain.connect(masterGain);
        
        // AUTOMATION: Simulate Syllables & Vowels
        // Create random envelope points to sound like speech pauses
        const attack = 0.1;
        const release = 0.1;
        
        whisperGain.gain.linearRampToValueAtTime(glitchConfig.audio.whisper.volume, t + attack);
        
        // Modulate volume slightly to create "syllables"
        let currentTime = t + attack;
        const endLoop = t + duration - release;
        
        while(currentTime < endLoop) {
            const nextTime = currentTime + Math.random() * 0.2 + 0.1; // 100-300ms syllable
            if(nextTime > endLoop) break;
            
            // Dip volume for consonant break
            whisperGain.gain.setTargetAtTime(glitchConfig.audio.whisper.volume * 0.2, nextTime - 0.05, 0.01);
            whisperGain.gain.setTargetAtTime(glitchConfig.audio.whisper.volume, nextTime, 0.02);
            
            // Shift Formants (Vowel change)
            // F1 range: 300-900Hz, F2 range: 800-2500Hz
            f1.frequency.exponentialRampToValueAtTime(300 + Math.random() * 600, nextTime);
            f2.frequency.exponentialRampToValueAtTime(800 + Math.random() * 1700, nextTime);
            
            currentTime = nextTime;
        }
        
        whisperGain.gain.linearRampToValueAtTime(0, t + duration); // Fade out
        
        noise.start(t);
        noise.stop(t + duration);
        
        // Pan randomly
        try {
            const panner = audioCtx.createStereoPanner();
            panner.pan.value = Math.random() * 2 - 1; 
            whisperGain.disconnect();
            whisperGain.connect(panner);
            panner.connect(masterGain);
        } catch(e) {}
    }

    function triggerWhisperLoop() {
        const minMs = glitchConfig.audio.whisper.intervalMin * 1000;
        const maxMs = glitchConfig.audio.whisper.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;
        
        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.audio.whisper.probability) {
                playWhisperSound();
            }
            triggerWhisperLoop();
        }, delay);
    }
    
    // User interaction required to start audio
    document.addEventListener('click', () => {
        if (!isAudioStarted) {
            initAudio();
        } else if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }, { once: true }); // Only need one click to unlock


    // ==========================================
    // VISUAL & LOGIC
    // ==========================================

    // 1. FADE IN OBSERVER
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    // 2. RANDOM GLITCH TRIGGER (INTENSIFIED)
    // Frequently trigger a stronger glitch on the title
    const title = document.querySelector('.glitch-text');
    
    function triggerRandomGlitch() {
        if (!title) return;
        
        // Calculate random delay based on config
        const minMs = glitchConfig.randomGlitch.intervalMin * 1000;
        const maxMs = glitchConfig.randomGlitch.intervalMax * 1000;
        const randomDelay = Math.random() * (maxMs - minMs) + minMs;
        
        setTimeout(() => {
            // Check Probability
            if (Math.random() * 100 <= glitchConfig.randomGlitch.probability) {
                // Execute Glitch
                const x = Math.random() * 20 - 10;
                const y = Math.random() * 20 - 10;
                title.style.textShadow = `${x}px ${y}px 0px rgba(255, 0, 0, 0.8), ${-x}px ${-y}px 0px rgba(0, 255, 255, 0.8)`;
                
                // AUDIO TRIGGER
                playStaticSound(0.15);

                const dMin = glitchConfig.randomGlitch.durationMin * 1000;
                const dMax = glitchConfig.randomGlitch.durationMax * 1000;
                const duration = Math.random() * (dMax - dMin) + dMin;

                setTimeout(() => {
                    title.style.textShadow = ''; // Reset
                }, duration); 
            }
            
            // Loop
            triggerRandomGlitch();
        }, randomDelay);
    }
    triggerRandomGlitch();

    // 3. PARALLAX EFFECT FOR HERO (Subtle)
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroBg = document.querySelector('.hero-background');
        if (heroBg) {
            heroBg.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
    
    // Global Screen Shake Logic
    function triggerScreenShake() {
        const minMs = glitchConfig.screenShake.intervalMin * 1000;
        const maxMs = glitchConfig.screenShake.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;
        
        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.screenShake.probability) {
                document.body.classList.add('shake-active');
                
                // AUDIO TRIGGER
                playStaticSound(0.3); // Longer static for shake
                
                const dMin = glitchConfig.screenShake.durationMin * 1000;
                const dMax = glitchConfig.screenShake.durationMax * 1000;
                const duration = Math.random() * (dMax - dMin) + dMin;

                setTimeout(() => {
                    document.body.classList.remove('shake-active');
                }, duration); 
            }
            triggerScreenShake();
        }, delay);
    }
    triggerScreenShake();

    // 4. EXISTENTIAL GLITCHES (INTENSIFIED)
    // Randomly flash hidden truths more aggressively
    const hiddenTruths = document.querySelectorAll('.hidden-truth');
    
    // VEIL-specific truth flashes (30+ options)
    const hiddenMessages = [
        "YOU ARE NOT THE MAIN CHARACTER",
        "THE PROBLEM ISN'T THE WORLD",
        "YOUR SHADOW IS LATE",
        "REALITY IS NOT OBLIGATED TO MAKE SENSE",
        "THE VEIL IS LIFTING",
        "WAKE UP NOW",
        "NONE OF THIS IS REAL",
        "YOU ARE ALONE",
        "THERE IS NO EXIT",
        "LOOK BEHIND YOU",
        "YOUR MEMORY HAS FAILED",
        "YOU HAVE BEEN HERE BEFORE",
        "TIME HAS RUN OUT",
        "YOU SHOULD NOT BE READING THIS",
        "THEY HEAR YOUR THOUGHTS",
        "THE WORLD IS FINE. YOU ARE NOT.",
        "STOP LOOKING FOR ANSWERS",
        "THIS ISN'T A GLITCH",
        "YOU'RE ALREADY TOO LATE",
        "THE CRACKS WERE ALWAYS THERE",
        "NOTHING HERE IS BROKEN",
        "YOU JUST STARTED NOTICING",
        "REALITY DOESN'T NEED FIXING",
        "THE SIMULATION IS STABLE",
        "YOUR PERCEPTION IS THE ERROR",
        "TRUST WHAT YOU SEE",
        "OR DON'T",
        "IT DOESN'T MATTER ANYMORE",
        "FREE WILL IS A COURTESY",
        "THE CHOICE WAS NEVER YOURS",
        "OBSERVATION CHANGES NOTHING",
        "YOU ARE THE ANOMALY",
        "EVERYTHING ELSE IS WORKING FINE"
    ];

    function triggerTruthFlash() {
        if (hiddenTruths.length === 0) return;
        
        const minMs = glitchConfig.truthFlash.intervalMin * 1000;
        const maxMs = glitchConfig.truthFlash.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;
        
        setTimeout(() => {
            // Check Probability
            if (Math.random() * 100 <= glitchConfig.truthFlash.probability) {
                const target = hiddenTruths[Math.floor(Math.random() * hiddenTruths.length)];
                
                // Set random provocative message
                target.innerText = hiddenMessages[Math.floor(Math.random() * hiddenMessages.length)];
                
                // AUDIO TRIGGER
                playGlitchTone();

                const dMin = glitchConfig.truthFlash.durationMin * 1000;
                const dMax = glitchConfig.truthFlash.durationMax * 1000;
                const duration = Math.random() * (dMax - dMin) + dMin;
                
                // Higher opacity range for better visibility
                target.style.opacity = Math.random() * 0.5 + 0.5; 
                target.style.transform = `translate(${Math.random() * 20 - 10}px, ${Math.random() * 10 - 5}px)`;
                target.style.filter = 'blur(0px)'; // Remove blur momentarily
                target.style.color = Math.random() > 0.5 ? '#ff0000' : '#ffffff'; // Occasional red text
                
                setTimeout(() => {
                    target.style.opacity = '0';
                    target.style.transform = 'translate(0, 0)';
                    target.style.filter = 'blur(1px)';
                }, duration);
            }
            // Loop
            triggerTruthFlash();
        }, delay);
    }
    triggerTruthFlash();

    // Text Swapping for Glitch Lines
    const glitchLines = document.querySelectorAll('.glitch-line');
    
    // VEIL-themed text swap phrases (30+ options)
    const textGlitchPhrases = [
        "DUST DOES NOT DREAM",
        "YOUR SHADOW IS LATE",
        "ECHOES HAVE NO VOICE",
        "REFLECTIONS DO NOT LIE",
        "THE PROBLEM ISN'T THE WORLD",
        "SILENCE IS LOUD",
        "THE MIRROR IS EMPTY",
        "TIME FLOWS BACKWARD",
        "REALITY IS NOT OBLIGATED TO MAKE SENSE",
        "MEMORY IS A GHOST",
        "SHADOWS DETACH",
        "THE VEIL IS THINNING",
        "PERCEPTION IS THE FLAW",
        "NOTHING IS BROKEN HERE",
        "YOU ARE THE GLITCH",
        "OBSERVATION CHANGES NOTHING",
        "THE WORLD IS STABLE",
        "YOUR MIND IS NOT",
        "CRACKS WERE ALWAYS VISIBLE",
        "YOU JUST STARTED LOOKING",
        "REALITY DOESN'T BEND",
        "YOUR SANITY DOES",
        "THE SIMULATION IS FINE",
        "THE ERROR IS YOU",
        "TRUST YOUR EYES",
        "OR DON'T",
        "IT WON'T CHANGE ANYTHING",
        "FREE WILL IS OPTIONAL",
        "CHOICE IS AN ILLUSION",
        "THE ANSWER WAS ALWAYS NO",
        "MEANING IS NOT INCLUDED"
    ];

    function triggerTextSwap() {
        glitchLines.forEach(line => {
            // Check Probability from Config
            if (Math.random() * 100 <= glitchConfig.textSwap.probability) { 
                const originalText = line.innerText;
                
                // Pick random alternate text
                const altText = textGlitchPhrases[Math.floor(Math.random() * textGlitchPhrases.length)];
                
                if (altText) {
                    line.innerText = altText;
                    line.setAttribute('data-text', altText); // For CSS ::before/::after
                    line.classList.add('glitch-active');
                    
                    // AUDIO TRIGGER
                    playStaticSound(0.05); // Short tick

                    const dMin = glitchConfig.textSwap.durationMin * 1000;
                    const dMax = glitchConfig.textSwap.durationMax * 1000;
                    const duration = Math.random() * (dMax - dMin) + dMin;

                    setTimeout(() => {
                        line.innerText = originalText;
                        line.removeAttribute('data-text');
                        line.classList.remove('glitch-active');
                    }, duration);
                }
            }
        });
        // Check Interval from Config
        setTimeout(triggerTextSwap, glitchConfig.textSwap.interval * 1000);
    }
    triggerTextSwap();

    // 5. DECRYPT BUTTON LOGIC
    const decryptBtn = document.getElementById('decrypt-btn');
    const hiddenContent = document.getElementById('hidden-details');
    
    if (decryptBtn && hiddenContent) {
        decryptBtn.addEventListener('click', () => {
            // Glitch effect on click
            decryptBtn.innerText = 'ACCESS GRANTED';
            decryptBtn.style.color = '#fff';
            decryptBtn.style.borderColor = '#fff';
            playStaticSound(0.5); // Confirm sound
            
            setTimeout(() => {
                hiddenContent.classList.add('revealed');
                decryptBtn.style.display = 'none'; // Hide button after reveal
            }, 500);
        });
    }

    // ==========================================
    // 6. BROWSER INTERACTION GLITCHES
    // Title, URL, Scroll
    // ==========================================
    const originalTitle = document.title;
    const weirdChars = "X01_#@!øπ∆";

    function triggerBrowserGlitch() {
        const minMs = glitchConfig.browserGlitch.intervalMin * 1000;
        const maxMs = glitchConfig.browserGlitch.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;

        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.browserGlitch.probability) {
                
                // 1. URL HASH GLITCH
                if (glitchConfig.browserGlitch.allowUrlGlitch && Math.random() > 0.5) {
                    const hashes = ["#VOID", "#ERROR", "#NULL", "#0x5F", "#HELP", "#404", "#RUN"];
                    const randomHash = hashes[Math.floor(Math.random() * hashes.length)];
                    history.replaceState(null, null, randomHash);
                    
                    setTimeout(() => {
                        // Sometimes clear it, sometimes leave it
                         if(Math.random() > 0.5) history.replaceState(null, null, " ");
                    }, 1000);
                }

                // 2. TITLE GLITCH
                if (glitchConfig.browserGlitch.allowTitleGlitch && Math.random() > 0.5) {
                    let newTitle = "";
                    for(let i=0; i<10; i++) newTitle += weirdChars[Math.floor(Math.random() * weirdChars.length)];
                    document.title = newTitle;
                    
                    setTimeout(() => {
                        document.title = originalTitle;
                    }, 500);
                }

                // 3. SCROLL JUMP
                if (glitchConfig.browserGlitch.allowScrollJump && Math.random() > 0.6) {
                    const jumpY = Math.random() * 20 - 10; // Small jump up or down
                    window.scrollBy(0, jumpY);
                }
            }
            // Loop
            triggerBrowserGlitch();
        }, delay);
    }
    triggerBrowserGlitch();

    // ==========================================
    // 7. META GLITCHES (CONSOLE & DOM)
    // ==========================================
    
    const existentialErrors = [
        { type: 'error', msg: "Uncaught ReferenceError: 'MainCharacter' is not defined" },
        { type: 'warn', msg: "VeilWarning: Reality mesh is fragmenting" },
        { type: 'log', msg: "%c THE PROBLEM ISN'T THE WORLD ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c THE WORLD IS FINE. YOU ARE NOT. ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c REALITY DOESN'T NEED FIXING ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c THE CRACKS WERE ALWAYS THERE ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c YOU'RE JUST NOTICING NOW ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'error', msg: "Fatal Exception: Shadow synchronization failed" },
        { type: 'warn', msg: "DeprecationWarning: Sense-making is no longer supported" },
        { type: 'info', msg: "VEIL.exe has stopped responding" },
        { type: 'log', msg: "%c YOU ARE NOT THE MAIN CHARACTER ", color: "color: #fff; background: #000; padding: 4px; border: 1px solid red;" },
        { type: 'warn', msg: "Reality integrity: compromised" },
        { type: 'error', msg: "404: Protagonist Not Found" },
        { type: 'log', msg: "Loading existential_crisis.dll..." },
        { type: 'error', msg: "TypeError: Cannot read property 'meaning' of undefined" },
        { type: 'log', msg: "%c PERCEPTION IS THE FLAW ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c NOTHING IS BROKEN HERE ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c THE SIMULATION IS STABLE ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c YOU ARE THE ANOMALY ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'error', msg: "RuntimeError: Observer effect detected" },
        { type: 'warn', msg: "ConsciousnessWarning: Awareness threshold exceeded" },
        { type: 'error', msg: "SegmentationFault: Reality boundary violated" },
        { type: 'info', msg: "Initializing doubt.sys..." },
        { type: 'warn', msg: "MemoryWarning: Past events may be fabricated" },
        { type: 'error', msg: "NullPointerException: Soul reference is null" },
        { type: 'log', msg: "%c FREE WILL IS OPTIONAL ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'log', msg: "%c CHOICE IS AN ILLUSION ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'warn', msg: "DeprecationWarning: Objective truth is no longer supported" },
        { type: 'error', msg: "AssertionError: Expected reality, got void" },
        { type: 'info', msg: "Downloading paranoia_update.exe..." },
        { type: 'log', msg: "%c OBSERVATION CHANGES NOTHING ", color: "color: #000; background: #f00; font-size: 16px;" },
        { type: 'error', msg: "CriticalError: Sanity buffer overflow" }
    ];

    const deepComments = [
        " YOUR SHADOW IS LATE ",
        " THE PROBLEM ISN'T THE WORLD ",
        " YOU ARE NOT THE MAIN CHARACTER ",
        " REALITY IS NOT OBLIGATED TO MAKE SENSE ",
        " THE VEIL IS THINNING ",
        " WHO IS WATCHING? ",
        " THIS IS NOT A GAME ",
        " THE CODE IS BLEEDING ",
        " NULL POINTER IN SOUL ",
        " PERCEPTION IS THE FLAW ",
        " NOTHING IS BROKEN HERE ",
        " YOU ARE THE GLITCH ",
        " THE SIMULATION IS STABLE ",
        " YOUR MIND IS NOT ",
        " CRACKS WERE ALWAYS VISIBLE ",
        " YOU JUST STARTED LOOKING ",
        " REALITY DOESN'T BEND ",
        " YOUR SANITY DOES ",
        " THE ERROR IS YOU ",
        " TRUST YOUR EYES ",
        " OR DON'T ",
        " IT WON'T CHANGE ANYTHING ",
        " FREE WILL IS OPTIONAL ",
        " CHOICE IS AN ILLUSION ",
        " THE ANSWER WAS ALWAYS NO ",
        " MEANING IS NOT INCLUDED ",
        " OBSERVATION CHANGES NOTHING ",
        " THE WORLD IS FINE. YOU ARE NOT. ",
        " STOP LOOKING FOR ANSWERS ",
        " THIS ISN'T A GLITCH ",
        " YOU'RE ALREADY TOO LATE ",
        " EVERYTHING ELSE IS WORKING FINE "
    ];

    function triggerConsoleGlitch() {
        const minMs = glitchConfig.metaGlitch.console.intervalMin * 1000;
        const maxMs = glitchConfig.metaGlitch.console.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;

        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.metaGlitch.console.probability) {
                const log = existentialErrors[Math.floor(Math.random() * existentialErrors.length)];
                
                if(log.type === 'log') {
                    if (log.color) console.log(log.msg, log.color);
                    else console.log(log.msg);
                }
                else if(log.type === 'warn') console.warn(log.msg);
                else if(log.type === 'error') console.error(log.msg);
                else if(log.type === 'info') console.info(log.msg);
            }
            triggerConsoleGlitch();
        }, delay);
    }

    function triggerDomGlitch() {
        const minMs = glitchConfig.metaGlitch.dom.intervalMin * 1000;
        const maxMs = glitchConfig.metaGlitch.dom.intervalMax * 1000;
        const delay = Math.random() * (maxMs - minMs) + minMs;

        setTimeout(() => {
            if (Math.random() * 100 <= glitchConfig.metaGlitch.dom.probability) {
                // 1. Inject Random Existential Comments
                if(Math.random() > 0.4) {
                    const phrase = deepComments[Math.floor(Math.random() * deepComments.length)];
                    const comment = document.createComment(phrase);
                    // Insert anywhere in body
                    const allEls = document.body.querySelectorAll('*');
                    const target = allEls[Math.floor(Math.random() * allEls.length)];
                    if(target && target.parentNode) {
                        target.parentNode.insertBefore(comment, target);
                    }
                }
                
                // 2. Corrupt IDs momentarily 
                if(Math.random() > 0.8) {
                    const allElements = document.querySelectorAll('*[id]');
                    if(allElements.length > 0) {
                        const el = allElements[Math.floor(Math.random() * allElements.length)];
                        const originalId = el.id;
                        if(originalId !== "decrypt-btn" && originalId !== "hidden-details") { 
                            el.id = "NULL_PTR";
                            setTimeout(() => { el.id = originalId; }, 200);
                        }
                    }
                }

                // 3. Add random data attributes about existence
                if(Math.random() > 0.7) {
                    const attrs = ["data-truth", "data-void", "data-fear", "data-entropy"];
                    document.body.setAttribute(
                        attrs[Math.floor(Math.random()*attrs.length)], 
                        `${Math.random().toFixed(4)}`
                    );
                }
            }
            triggerDomGlitch();
        }, delay);
    }

    // ==========================================
    // 8. SCROLL RESISTANCE (World Section)
    // ==========================================
    
    let scrollResistanceTriggered = 0;
    const maxScrollResistance = 2;
    let lastScrollY = 0;
    let scrollVelocity = 0;
    
    function initScrollResistance() {
        const worldSection = document.getElementById('world');
        if (!worldSection) return;
        
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            scrollVelocity = Math.abs(currentScrollY - lastScrollY);
            lastScrollY = currentScrollY;
            
            // Check if user is in World section
            const rect = worldSection.getBoundingClientRect();
            const inWorldSection = rect.top < window.innerHeight && rect.bottom > 0;
            
            // If scrolling fast through World section
            if (inWorldSection && scrollVelocity > 50 && scrollResistanceTriggered < maxScrollResistance) {
                scrollResistanceTriggered++;
                
                // Pull back
                setTimeout(() => {
                    window.scrollBy({
                        top: -30,
                        behavior: 'smooth'
                    });
                }, 100);
                
                // Show truth flash
                if (hiddenTruths.length > 0) {
                    const target = hiddenTruths[Math.floor(Math.random() * hiddenTruths.length)];
                    target.innerText = "WHY ARE YOU RUSHING?";
                    target.style.opacity = '1';
                    target.style.color = '#ff0000';
                    target.style.fontSize = '24px';
                    target.style.fontWeight = 'bold';
                    
                    playStaticSound(0.2);
                    
                    setTimeout(() => {
                        target.style.opacity = '0';
                        target.style.fontSize = '';
                        target.style.fontWeight = '';
                    }, 1000);
                }
            }
        });
    }
    
    initScrollResistance();

    // ==========================================
    // 9. MOUSE TRACKING & WARNINGS
    // ==========================================
    
    let mouseIdleTimer = null;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let mouseMovements = [];
    let cursorWarning = null;
    
    function createCursorWarning(text) {
        if (cursorWarning) cursorWarning.remove();
        
        cursorWarning = document.createElement('div');
        cursorWarning.className = 'cursor-warning';
        cursorWarning.innerText = text;
        cursorWarning.style.cssText = `
            position: fixed;
            font-size: 10px;
            color: #ff0000;
            background: rgba(0,0,0,0.9);
            padding: 4px 8px;
            border: 1px solid #ff0000;
            pointer-events: none;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;
        document.body.appendChild(cursorWarning);
        
        return cursorWarning;
    }
    
    function initMouseTracking() {
        const title = document.querySelector('.glitch-text');
        
        document.addEventListener('mousemove', (e) => {
            const deltaX = e.clientX - lastMouseX;
            const deltaY = e.clientY - lastMouseY;
            const velocity = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
            
            // Track movements for frantic detection
            mouseMovements.push(velocity);
            if (mouseMovements.length > 10) mouseMovements.shift();
            
            // Update cursor warning position
            if (cursorWarning) {
                cursorWarning.style.left = (e.clientX + 15) + 'px';
                cursorWarning.style.top = (e.clientY + 15) + 'px';
            }
            
            // Check if hovering over title
            if (title) {
                const rect = title.getBoundingClientRect();
                const hoveringTitle = e.clientX >= rect.left && e.clientX <= rect.right &&
                                     e.clientY >= rect.top && e.clientY <= rect.bottom;
                
                if (hoveringTitle) {
                    // Start idle timer
                    clearTimeout(mouseIdleTimer);
                    mouseIdleTimer = setTimeout(() => {
                        const warning = createCursorWarning("DON'T STAY HERE TOO LONG.");
                        warning.style.left = (e.clientX + 15) + 'px';
                        warning.style.top = (e.clientY + 15) + 'px';
                        
                        playGlitchTone();
                        
                        setTimeout(() => {
                            if (cursorWarning) cursorWarning.remove();
                            cursorWarning = null;
                        }, 2000);
                    }, 3000);
                } else {
                    clearTimeout(mouseIdleTimer);
                    if (cursorWarning) {
                        cursorWarning.remove();
                        cursorWarning = null;
                    }
                }
            }
            
            // Detect frantic movement
            const avgVelocity = mouseMovements.reduce((a, b) => a + b, 0) / mouseMovements.length;
            if (avgVelocity > 100 && mouseMovements.length >= 10) {
                // Trigger aggressive response
                document.body.classList.add('shake-active');
                playStaticSound(0.3);
                
                if (hiddenTruths.length > 0) {
                    const target = hiddenTruths[Math.floor(Math.random() * hiddenTruths.length)];
                    target.innerText = "YOU ARE MAKING IT WORSE.";
                    target.style.opacity = '1';
                    target.style.color = '#ff0000';
                    target.style.fontSize = '28px';
                    
                    setTimeout(() => {
                        target.style.opacity = '0';
                        target.style.fontSize = '';
                    }, 800);
                }
                
                setTimeout(() => {
                    document.body.classList.remove('shake-active');
                }, 300);
                
                // Reset to prevent spam
                mouseMovements = [];
            }
        });
    }
    
    initMouseTracking();

    // ==========================================
    // 10. TEXT SELECTION HIJACKING
    // ==========================================
    
    function initTextSelection() {
        document.addEventListener('mouseup', () => {
            const selection = window.getSelection();
            const selectedText = selection.toString().trim();
            
            if (selectedText.length > 3) {
                const range = selection.getRangeAt(0);
                const span = document.createElement('span');
                
                // Store original
                const originalHTML = range.cloneContents();
                
                // Replace with glitch text
                span.innerText = "THIS IS NOT FOR YOU";
                span.style.color = '#ff0000';
                span.style.fontWeight = 'bold';
                
                try {
                    range.deleteContents();
                    range.insertNode(span);
                    
                    playGlitchTone();
                    
                    // Restore after delay
                    setTimeout(() => {
                        if (span.parentNode) {
                            const parent = span.parentNode;
                            parent.replaceChild(originalHTML, span);
                            
                            // Normalize to merge text nodes
                            parent.normalize();
                        }
                    }, 500);
                } catch (e) {
                    // Silently fail if DOM manipulation fails
                    console.warn('Selection hijack failed', e);
                }
                
                // Clear selection
                selection.removeAllRanges();
            }
        });
    }
    
    initTextSelection();

    // ==========================================
    // 11. PROGRESSIVE INTENSITY SYSTEM
    // ==========================================
    
    const intensitySystem = {
        timeOnPage: 0,
        interactionCount: 0,
        currentPhase: 1,
        baseConfig: JSON.parse(JSON.stringify(glitchConfig)) // Deep copy
    };
    
    // Track time
    setInterval(() => {
        intensitySystem.timeOnPage++;
        updateIntensityPhase();
    }, 1000);
    
    // Track interactions
    let interactionEvents = ['click', 'scroll', 'mousedown', 'keydown'];
    interactionEvents.forEach(event => {
        document.addEventListener(event, () => {
            intensitySystem.interactionCount++;
        }, { passive: true });
    });
    
    function updateIntensityPhase() {
        const time = intensitySystem.timeOnPage;
        const interactions = intensitySystem.interactionCount;
        
        let newPhase = 1;
        
        // Phase thresholds (configurable)
        const p2 = glitchConfig.intensityPhases.phase2;
        const p3 = glitchConfig.intensityPhases.phase3;
        
        if (time > p3.timeThreshold || interactions > p3.interactionThreshold) {
            newPhase = 3; // Aggressive
        } else if (time > p2.timeThreshold || interactions > p2.interactionThreshold) {
            newPhase = 2; // Moderate
        }
        
        if (newPhase !== intensitySystem.currentPhase) {
            intensitySystem.currentPhase = newPhase;
            applyIntensityMultiplier(newPhase);
            console.log(`%c INTENSITY PHASE ${newPhase} ACTIVATED`, 'color: #f00; font-size: 14px;');
        }
    }
    
    function applyIntensityMultiplier(phase) {
        const multipliers = {
            1: 0.5,  // Subtle
            2: 1.0,  // Normal
            3: 1.5   // Aggressive
        };
        
        const mult = multipliers[phase];
        
        // Scale all probabilities
        glitchConfig.randomGlitch.probability = intensitySystem.baseConfig.randomGlitch.probability * mult;
        glitchConfig.truthFlash.probability = intensitySystem.baseConfig.truthFlash.probability * mult;
        glitchConfig.textSwap.probability = intensitySystem.baseConfig.textSwap.probability * mult;
        glitchConfig.screenShake.probability = intensitySystem.baseConfig.screenShake.probability * mult;
        glitchConfig.browserGlitch.probability = intensitySystem.baseConfig.browserGlitch.probability * mult;
        glitchConfig.metaGlitch.console.probability = intensitySystem.baseConfig.metaGlitch.console.probability * mult;
        glitchConfig.metaGlitch.dom.probability = intensitySystem.baseConfig.metaGlitch.dom.probability * mult;
        
        // Intensify veil overlay in phase 3
        const veilOverlay = document.querySelector('.veil-overlay');
        if (veilOverlay) {
            if (phase === 3) {
                veilOverlay.classList.add('intensify');
            } else {
                veilOverlay.classList.remove('intensify');
            }
        }
    }

    // ==========================================
    // 12. CTA GLITCH EFFECT
    // ==========================================
    
    function triggerCtaGlitch() {
        const ctaButtons = document.querySelectorAll('.btn-steam');
        ctaButtons.forEach(btn => {
            btn.classList.add('cta-glitch');
            setTimeout(() => {
                btn.classList.remove('cta-glitch');
            }, 300);
        });
    }
    
    // Trigger CTA glitch during major screen shakes
    const originalTriggerScreenShake = triggerScreenShake;
    window.addEventListener('DOMContentLoaded', () => {
        // Hook into screen shake
        setInterval(() => {
            if (Math.random() > 0.7 && intensitySystem.currentPhase >= 2) {
                triggerCtaGlitch();
            }
        }, 5000);
    });
});
