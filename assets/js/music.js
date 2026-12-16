/* ==========================================================================
   A Little Note — for Nanda
   Rich Studio-Volume Felt Piano, Warm Strings & Celesta Web Audio Engine
   (Also supports optional custom MP3 via NOTE_CONFIG.music.customTrackUrl)
   ========================================================================== */
(function () {
  'use strict';

  var AudioCtx = window.AudioContext || window.webkitAudioContext;

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* ========================================================================
     3 ORIGINAL COMPOSITIONS (MIDI: C4=60, D4=62, F4=65, G4=67, A4=69)
     ======================================================================== */
  var TRACKS = [
    {
      id: 'felt-piano',
      title: 'Sederhana, Tapi Berarti',
      subtitle: 'Felt Piano & Warm Strings',
      bpm: 66,
      bars: [
        /* Bar 1–4: Warm Intro — Dadd9 -> A/C# -> Bm9 -> Gmaj9 */
        {
          arp: [50, 57, 62, 64, 66, 64, 62, 57],
          melody: [[0, 66, 0.72, 3.2], [6, 69, 0.66, 2.4]],
          pad: [50, 57, 66]
        },
        {
          arp: [49, 57, 61, 64, 69, 64, 61, 57],
          melody: [[0, 64, 0.7, 3.4], [6, 66, 0.64, 2.2]],
          pad: [49, 57, 64]
        },
        {
          arp: [47, 54, 59, 61, 62, 61, 59, 54],
          melody: [[0, 62, 0.74, 3.2], [4, 66, 0.7, 2.4], [6, 64, 0.64, 2.0]],
          pad: [47, 54, 62]
        },
        {
          arp: [43, 50, 54, 57, 59, 57, 54, 50],
          melody: [[0, 62, 0.72, 3.6], [6, 61, 0.64, 2.0]],
          pad: [43, 54, 59]
        },

        /* Bar 5–8: Singing Theme — Dadd9 -> F#m7 -> Em9 -> A13sus4 */
        {
          arp: [50, 57, 62, 66, 64, 62, 57, 50],
          melody: [[0, 66, 0.82, 2.6], [3, 69, 0.78, 1.8], [5, 71, 0.85, 2.8]],
          pad: [50, 57, 66]
        },
        {
          arp: [42, 49, 54, 57, 61, 57, 54, 49],
          melody: [[0, 69, 0.8, 2.6], [4, 66, 0.75, 2.4], [6, 64, 0.68, 2.0]],
          pad: [42, 54, 61]
        },
        {
          arp: [40, 47, 52, 54, 55, 59, 62, 59],
          melody: [[0, 62, 0.78, 2.4], [3, 64, 0.74, 2.0], [5, 66, 0.82, 2.8]],
          pad: [40, 52, 59]
        },
        {
          arp: [45, 52, 55, 57, 62, 61, 57, 52],
          melody: [[0, 64, 0.76, 3.4], [6, 66, 0.7, 2.0]],
          pad: [45, 55, 61]
        },

        /* Bar 9–12: Emotional Peak — Gmaj9 -> D/F# -> Em9 -> A7sus4 */
        {
          arp: [43, 50, 55, 57, 59, 62, 59, 57],
          melody: [[0, 74, 0.88, 2.8], [3, 73, 0.82, 1.8], [5, 71, 0.85, 2.6]],
          celesta: [[0, 86, 0.45], [5, 83, 0.38]],
          pad: [43, 55, 62, 66]
        },
        {
          arp: [42, 50, 54, 57, 62, 57, 54, 50],
          melody: [[0, 69, 0.84, 2.8], [4, 66, 0.78, 2.6], [6, 69, 0.76, 2.0]],
          celesta: [[0, 81, 0.42]],
          pad: [42, 54, 62, 69]
        },
        {
          arp: [40, 47, 52, 55, 59, 62, 59, 55],
          melody: [[0, 71, 0.86, 2.4], [3, 69, 0.78, 1.8], [5, 66, 0.8, 2.6]],
          celesta: [[0, 83, 0.42], [5, 78, 0.36]],
          pad: [40, 55, 62, 66]
        },
        {
          arp: [45, 52, 57, 59, 61, 64, 61, 57],
          melody: [[0, 64, 0.78, 3.0], [5, 69, 0.76, 2.6]],
          pad: [45, 57, 64]
        },

        /* Bar 13–16: Peaceful Resolution — Bm9 -> F#m7 -> Gmaj9 -> Dadd9 */
        {
          arp: [47, 54, 59, 61, 62, 66, 62, 59],
          melody: [[0, 71, 0.8, 2.6], [4, 69, 0.74, 2.4], [6, 66, 0.7, 2.2]],
          celesta: [[4, 81, 0.36]],
          pad: [47, 59, 66]
        },
        {
          arp: [42, 49, 54, 57, 61, 57, 54, 49],
          melody: [[0, 64, 0.74, 2.6], [4, 66, 0.72, 2.4]],
          pad: [42, 54, 61]
        },
        {
          arp: [43, 50, 54, 57, 59, 57, 54, 50],
          melody: [[0, 66, 0.74, 2.6], [4, 64, 0.68, 2.6]],
          celesta: [[0, 78, 0.38]],
          pad: [43, 54, 59]
        },
        {
          arp: [50, 57, 62, 64, 66, 64, 62, 57],
          melody: [[0, 62, 0.74, 4.4]],
          celesta: [[0, 74, 0.36], [4, 78, 0.32]],
          pad: [50, 57, 66]
        }
      ]
    },
    {
      id: 'midnight-celesta',
      title: 'Langkah Pelan',
      subtitle: 'Evening Piano & Celesta',
      bpm: 60,
      bars: [
        /* Key of F Major: Fmaj9 -> Am7 -> Dm9 -> Bbmaj9 -> Gm9 -> C9sus4 -> Fmaj9 -> C/E */
        {
          arp: [41, 48, 53, 55, 57, 60, 57, 55],
          melody: [[0, 69, 0.76, 3.2], [5, 72, 0.72, 2.6]],
          celesta: [[0, 81, 0.42], [6, 84, 0.36]],
          pad: [41, 53, 60]
        },
        {
          arp: [45, 52, 55, 57, 60, 57, 55, 52],
          melody: [[0, 67, 0.74, 3.0], [4, 69, 0.72, 2.4]],
          celesta: [[2, 79, 0.38]],
          pad: [45, 55, 60]
        },
        {
          arp: [38, 45, 50, 52, 53, 57, 53, 50],
          melody: [[0, 65, 0.78, 3.2], [4, 67, 0.72, 2.2], [6, 69, 0.74, 2.2]],
          celesta: [[0, 77, 0.4], [5, 81, 0.34]],
          pad: [38, 50, 57]
        },
        {
          arp: [46, 53, 57, 60, 62, 60, 57, 53],
          melody: [[0, 69, 0.76, 2.8], [4, 67, 0.7, 2.8]],
          celesta: [[0, 81, 0.38]],
          pad: [46, 57, 62]
        },
        {
          arp: [43, 50, 53, 57, 58, 62, 58, 53],
          melody: [[0, 65, 0.78, 2.6], [3, 67, 0.74, 2.2], [5, 69, 0.8, 2.8]],
          celesta: [[5, 81, 0.38]],
          pad: [43, 53, 58]
        },
        {
          arp: [48, 55, 58, 60, 62, 64, 60, 55],
          melody: [[0, 67, 0.78, 3.4], [6, 65, 0.72, 2.2]],
          celesta: [[2, 79, 0.36]],
          pad: [48, 58, 64]
        },
        {
          arp: [41, 48, 53, 57, 60, 64, 60, 57],
          melody: [[0, 69, 0.8, 3.0], [4, 67, 0.72, 2.4]],
          celesta: [[0, 81, 0.44], [4, 79, 0.36]],
          pad: [41, 57, 64]
        },
        {
          arp: [40, 48, 52, 55, 60, 55, 52, 48],
          melody: [[0, 65, 0.76, 4.2]],
          celesta: [[0, 77, 0.38], [4, 81, 0.32]],
          pad: [40, 52, 60]
        }
      ]
    },
    {
      id: 'golden-horizon',
      title: 'Tenang Sebentar',
      subtitle: 'Warm Cello & Acoustic Keys',
      bpm: 68,
      bars: [
        /* Key of G Major: Gmaj9 -> D/F# -> Em9 -> Cmaj9 -> Am9 -> D13sus4 -> Em9 -> Cmaj9 */
        {
          arp: [43, 50, 55, 57, 59, 62, 59, 57],
          melody: [[0, 71, 0.8, 2.8], [4, 74, 0.78, 2.4], [6, 71, 0.72, 2.0]],
          pad: [43, 50, 59, 66]
        },
        {
          arp: [42, 50, 54, 57, 62, 57, 54, 50],
          melody: [[0, 69, 0.78, 3.2], [5, 71, 0.74, 2.4]],
          pad: [42, 50, 57, 66]
        },
        {
          arp: [40, 47, 52, 54, 55, 59, 62, 59],
          melody: [[0, 67, 0.8, 2.8], [3, 69, 0.76, 2.0], [5, 71, 0.82, 2.8]],
          celesta: [[5, 83, 0.36]],
          pad: [40, 47, 55, 62]
        },
        {
          arp: [48, 55, 59, 60, 62, 64, 62, 59],
          melody: [[0, 64, 0.76, 3.4], [5, 67, 0.74, 2.4]],
          celesta: [[0, 76, 0.34]],
          pad: [48, 55, 64]
        },
        {
          arp: [45, 52, 55, 57, 59, 60, 59, 55],
          melody: [[0, 72, 0.82, 2.6], [3, 71, 0.78, 2.0], [5, 69, 0.8, 2.8]],
          celesta: [[0, 84, 0.38]],
          pad: [45, 52, 60]
        },
        {
          arp: [50, 57, 60, 62, 66, 62, 60, 57],
          melody: [[0, 69, 0.78, 3.4], [6, 71, 0.74, 2.2]],
          pad: [50, 57, 66]
        },
        {
          arp: [40, 47, 52, 55, 59, 62, 59, 55],
          melody: [[0, 74, 0.82, 2.8], [4, 71, 0.76, 2.6]],
          celesta: [[0, 86, 0.36]],
          pad: [40, 52, 59]
        },
        {
          arp: [48, 55, 59, 62, 64, 62, 59, 55],
          melody: [[0, 67, 0.78, 4.2]],
          celesta: [[0, 79, 0.34], [4, 83, 0.3]],
          pad: [48, 55, 62, 64]
        }
      ]
    }
  ];

  /* ========================================================================
     REVERB IMPULSE GENERATOR (Warm Wooden Concert Room)
     ======================================================================== */
  function createWarmHallImpulse(ctx, seconds) {
    var rate = ctx.sampleRate;
    var length = Math.floor(rate * seconds);
    var preDelaySamples = Math.floor(rate * 0.018);
    var impulse = ctx.createBuffer(2, length, rate);

    for (var ch = 0; ch < 2; ch++) {
      var data = impulse.getChannelData(ch);
      var lp = 0;
      for (var i = 0; i < length; i++) {
        if (i < preDelaySamples) {
          data[i] = 0;
          continue;
        }
        var t = (i - preDelaySamples) / (length - preDelaySamples);
        var decay = Math.pow(1 - t, 2.6);
        var white = Math.random() * 2 - 1;
        lp = lp * 0.82 + white * 0.18;
        data[i] = lp * decay * 0.92;
      }
    }
    return impulse;
  }

  /* ========================================================================
     ENGINE FACTORY
     ======================================================================== */
  function createMusicEngine(options) {
    var opts = options || {};
    var customUrl = (opts.customTrackUrl || '').trim();
    var customTitle = opts.customTrackTitle || 'Special Song for Nanda';

    var ctx = null;
    var masterGain = null;
    var dryBus = null;
    var wetBus = null;
    var audioEl = null;
    var rainEnabled = false;
    var rainGain = null;
    var rainSource = null;
    var rainLfo = null;

    var isPlaying = false;
    var trackIndex = 0;
    var currentBar = 0;
    var currentStep = 0;
    var nextNoteTime = 0;
    var schedulerTimer = null;
    var listeners = [];
    /* 0 = Normal (loud & clear), 1 = Boosted (extra full), 2 = Soft */
    var volumeLevels = [1.28, 1.65, 0.65];
    var volumeIndex = 0;

    function notify() {
      var state = getState();
      listeners.forEach(function (fn) {
        try {
          fn(state);
        } catch (_err) {
          /* ignore */
        }
      });
    }

    function getState() {
      if (customUrl) {
        return {
          isPlaying: isPlaying,
          title: customTitle,
          subtitle: 'Custom Soundtrack',
          canSwitchTrack: false,
          volumeLevel: volumeIndex,
          rainEnabled: rainEnabled
        };
      }
      var track = TRACKS[trackIndex] || TRACKS[0];
      return {
        isPlaying: isPlaying,
        title: track.title,
        subtitle: track.subtitle,
        canSwitchTrack: TRACKS.length > 1,
        volumeLevel: volumeIndex,
        rainEnabled: rainEnabled
      };
    }

    function ensureAudioContext() {
      if (ctx) return true;
      if (!AudioCtx) return false;

      try {
        ctx = new AudioCtx();

        /* Mastering safety limiter so louder mix stays warm & distortion-free */
        var limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -7;
        limiter.knee.value = 10;
        limiter.ratio.value = 10;
        limiter.attack.value = 0.005;
        limiter.release.value = 0.16;

        var warmth = ctx.createBiquadFilter();
        warmth.type = 'lowshelf';
        warmth.frequency.value = 200;
        warmth.gain.value = 3.2;

        var presence = ctx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 1250;
        presence.Q.value = 0.9;
        presence.gain.value = 2.0;

        var feltRollOff = ctx.createBiquadFilter();
        feltRollOff.type = 'lowpass';
        feltRollOff.frequency.value = 5200;
        feltRollOff.Q.value = 0.5;

        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;

        dryBus = ctx.createGain();
        dryBus.gain.value = 0.92;

        wetBus = ctx.createGain();
        wetBus.gain.value = 0.52;

        var convolver = ctx.createConvolver();
        convolver.buffer = createWarmHallImpulse(ctx, 3.2);

        dryBus.connect(warmth);
        wetBus.connect(convolver);
        convolver.connect(warmth);
        warmth.connect(presence);
        presence.connect(feltRollOff);
        feltRollOff.connect(limiter);
        limiter.connect(masterGain);
        masterGain.connect(ctx.destination);

        return true;
      } catch (_err) {
        return false;
      }
    }

    function routeWithPan(node, panVal) {
      if (ctx.createStereoPanner) {
        var panner = ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.48, Math.min(0.48, panVal));
        node.connect(panner);
        panner.connect(dryBus);
        panner.connect(wetBus);
      } else {
        node.connect(dryBus);
        node.connect(wetBus);
      }
    }

    /**
     * Full, expressive Felt Piano voice (loud, clear, warm harmonic body).
     */
    function playPianoNote(midi, time, velocity, duration) {
      if (!ctx) return;
      var freq = midiToFreq(midi);
      var vel = Math.min(1.0, Math.max(0.2, velocity));
      var dur = duration || 3.4;

      var noteGain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.7;

      var brightStart = Math.min(3900, freq * (2.6 + vel * 2.5));
      var warmEnd = Math.max(440, freq * 1.45);
      filter.frequency.setValueAtTime(brightStart, time);
      filter.frequency.exponentialRampToValueAtTime(warmEnd, time + Math.min(1.5, dur * 0.52));

      /* Substantially richer peak gain (~3x previous) */
      var peak = 0.42 * vel;
      noteGain.gain.setValueAtTime(0.0001, time);
      noteGain.gain.linearRampToValueAtTime(peak, time + 0.014);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.46, time + 0.55);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      var osc1 = ctx.createOscillator();
      var g1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);
      g1.gain.value = 0.55;
      osc1.connect(g1);
      g1.connect(filter);

      var osc2 = ctx.createOscillator();
      var g2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 1.0014, time);
      g2.gain.value = 0.36;
      osc2.connect(g2);
      g2.connect(filter);

      var osc3 = ctx.createOscillator();
      var g3 = ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 2, time);
      g3.gain.value = 0.18 * vel;
      osc3.connect(g3);
      g3.connect(filter);

      var osc4 = ctx.createOscillator();
      var g4 = ctx.createGain();
      osc4.type = 'sine';
      osc4.frequency.setValueAtTime(freq * 3, time);
      g4.gain.value = 0.055 * vel;
      osc4.connect(g4);
      g4.connect(filter);

      filter.connect(noteGain);

      var pan = ((midi - 60) / 36) * 0.26;
      routeWithPan(noteGain, pan);

      osc1.start(time);
      osc2.start(time);
      osc3.start(time);
      osc4.start(time);
      osc1.stop(time + dur + 0.06);
      osc2.stop(time + dur + 0.06);
      osc3.stop(time + dur + 0.06);
      osc4.stop(time + dur + 0.06);
    }

    /**
     * Lush Chamber Strings / Cello pad.
     */
    function playStringPad(notes, time, duration) {
      if (!ctx || !notes || !notes.length) return;
      var dur = duration || 4.0;
      var padGain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.Q.value = 0.65;

      var perNote = 0.115 / Math.sqrt(notes.length);
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.linearRampToValueAtTime(perNote, time + 1.3);
      padGain.gain.setValueAtTime(perNote, time + Math.max(1.5, dur - 1.1));
      padGain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 1.3);

      filter.connect(padGain);
      padGain.connect(wetBus);
      padGain.connect(dryBus);

      notes.forEach(function (midi) {
        var f = midiToFreq(midi);
        var s1 = ctx.createOscillator();
        var s2 = ctx.createOscillator();
        s1.type = 'sawtooth';
        s2.type = 'sawtooth';
        s1.frequency.setValueAtTime(f * 0.997, time);
        s2.frequency.setValueAtTime(f * 1.003, time);
        s1.connect(filter);
        s2.connect(filter);
        s1.start(time);
        s2.start(time);
        s1.stop(time + dur + 1.4);
        s2.stop(time + dur + 1.4);
      });
    }

    /**
     * Clear Celesta / Music Box sparkle.
     */
    function playCelestaNote(midi, time, velocity) {
      if (!ctx) return;
      var freq = midiToFreq(midi);
      var vel = velocity || 0.35;
      var dur = 2.6;

      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.18 * vel, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var g2 = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2, time);
      g2.gain.value = 0.24;

      o1.connect(gain);
      o2.connect(g2);
      g2.connect(gain);

      routeWithPan(gain, 0.24);
      o1.start(time);
      o2.start(time);
      o1.stop(time + dur + 0.05);
      o2.stop(time + dur + 0.05);
    }

    function scheduleStep(barIdx, stepIdx, time) {
      var track = TRACKS[trackIndex] || TRACKS[0];
      var bar = track.bars[barIdx % track.bars.length];
      var stepSec = 60 / track.bpm / 2;
      var barSec = stepSec * 8;
      var humanize = (Math.random() - 0.5) * 0.016;
      var t = Math.max(ctx.currentTime + 0.01, time + humanize);

      if (bar.arp && bar.arp[stepIdx] != null) {
        var arpVel = stepIdx === 0 ? 0.68 : stepIdx === 4 ? 0.56 : 0.44;
        var arpDur = stepIdx === 0 ? barSec * 1.06 : 2.8;
        playPianoNote(bar.arp[stepIdx], t, arpVel, arpDur);
      }

      if (bar.melody) {
        for (var m = 0; m < bar.melody.length; m++) {
          var note = bar.melody[m];
          if (note[0] === stepIdx) {
            playPianoNote(note[1], t + 0.006, note[2], note[3]);
          }
        }
      }

      if (bar.celesta) {
        for (var c = 0; c < bar.celesta.length; c++) {
          var cn = bar.celesta[c];
          if (cn[0] === stepIdx) {
            playCelestaNote(cn[1], t + 0.012, cn[2]);
          }
        }
      }

      if (stepIdx === 0 && bar.pad) {
        playStringPad(bar.pad, t, barSec);
      }
    }

    function schedulerLoop() {
      if (!ctx || !isPlaying) return;
      var track = TRACKS[trackIndex] || TRACKS[0];
      var stepSec = 60 / track.bpm / 2;

      while (nextNoteTime < ctx.currentTime + 0.22) {
        scheduleStep(currentBar, currentStep, nextNoteTime);
        nextNoteTime += stepSec;
        currentStep += 1;
        if (currentStep >= 8) {
          currentStep = 0;
          currentBar = (currentBar + 1) % track.bars.length;
        }
      }
    }

    function applyVolume() {
      var target = volumeLevels[volumeIndex] || 1.28;
      if (customUrl && audioEl) {
        audioEl.volume = volumeIndex === 2 ? 0.45 : volumeIndex === 1 ? 1.0 : 0.85;
        return;
      }
      if (ctx && masterGain && isPlaying) {
        var now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(target, now + 0.35);
      }
    }

    function startCustomAudio() {
      if (!audioEl) {
        audioEl = new Audio(customUrl);
        audioEl.loop = true;
        audioEl.volume = 0.85;
      }
      var playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          isPlaying = false;
          notify();
        });
      }
      isPlaying = true;
      notify();
    }

    function stopCustomAudio() {
      if (audioEl) audioEl.pause();
      isPlaying = false;
      notify();
    }

    function play() {
      if (isPlaying) return;

      if (customUrl) {
        startCustomAudio();
        return;
      }

      if (!ensureAudioContext()) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }

      isPlaying = true;
      var now = ctx.currentTime;
      var targetVol = volumeLevels[volumeIndex] || 1.28;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(targetVol, now + 1.4);

      nextNoteTime = now + 0.06;
      if (schedulerTimer) window.clearInterval(schedulerTimer);
      schedulerTimer = window.setInterval(schedulerLoop, 60);
      schedulerLoop();
      notify();
    }

    function pause() {
      if (!isPlaying) return;

      if (customUrl) {
        stopCustomAudio();
        return;
      }

      isPlaying = false;
      if (schedulerTimer) {
        window.clearInterval(schedulerTimer);
        schedulerTimer = null;
      }
      if (ctx && masterGain) {
        var now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      }
      notify();
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
    }

    function nextTrack() {
      if (customUrl || TRACKS.length <= 1) return;
      trackIndex = (trackIndex + 1) % TRACKS.length;
      currentBar = 0;
      currentStep = 0;

      if (isPlaying && ctx) {
        nextNoteTime = ctx.currentTime + 0.12;
      } else {
        play();
        return;
      }
      notify();
    }

    function cycleVolume() {
      volumeIndex = (volumeIndex + 1) % volumeLevels.length;
      applyVolume();
      notify();
    }

    function createSoftRainBuffer(audioCtx) {
      var rate = audioCtx.sampleRate;
      var length = Math.floor(rate * 4.5);
      var buf = audioCtx.createBuffer(2, length, rate);
      for (var ch = 0; ch < 2; ch++) {
        var data = buf.getChannelData(ch);
        var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (var i = 0; i < length; i++) {
          var white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          var pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
          var droplet = Math.random() < 0.00055 ? (Math.random() - 0.5) * 0.22 : 0;
          data[i] = Math.max(-1, Math.min(1, pink + droplet));
        }
      }
      return buf;
    }

    function ensureRainBus() {
      if (rainGain && rainSource) return true;
      if (!ensureAudioContext() || !ctx) return false;
      try {
        var src = ctx.createBufferSource();
        src.buffer = createSoftRainBuffer(ctx);
        src.loop = true;

        var hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 180;

        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1750;
        lp.Q.value = 0.45;

        var lfo = ctx.createOscillator();
        var lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 0.11;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain);
        lfoGain.connect(lp.frequency);

        var gain = ctx.createGain();
        gain.gain.value = 0.0001;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);

        src.start();
        lfo.start();
        rainSource = src;
        rainLfo = lfo;
        rainGain = gain;
        return true;
      } catch (_err) {
        return false;
      }
    }

    function toggleRain() {
      if (!ensureRainBus() || !ctx || !rainGain) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      rainEnabled = !rainEnabled;
      var now = ctx.currentTime;
      rainGain.gain.cancelScheduledValues(now);
      rainGain.gain.setValueAtTime(Math.max(0.0001, rainGain.gain.value), now);
      if (rainEnabled) {
        rainGain.gain.linearRampToValueAtTime(0.24, now + 1.1);
      } else {
        rainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      }
      notify();
    }

    function onStateChange(fn) {
      if (typeof fn === 'function') listeners.push(fn);
    }

    return {
      play: play,
      pause: pause,
      toggle: toggle,
      nextTrack: nextTrack,
      cycleVolume: cycleVolume,
      toggleRain: toggleRain,
      getState: getState,
      onStateChange: onStateChange
    };
  }

  window.createNoteMusic = createMusicEngine;
})();
