/* ==========================================================================
   THE LOCKED LAB — Escape via Git Branches
   Pure vanilla JS game engine featuring:
   - Live fetch() of story.md, choice1.md, choice2.md + exact offline fallback
   - Typewriter narrative reveal with click/key-to-skip
   - Inventory items, 4 unlockable endings saved in localStorage
   - Interactive 4-digit keypad puzzle, TIMELINE CONFLICT glitch & merge choice
   - Synthesized Web Audio API sound effects (mutable)
   - Interactive Timeline Modal & Source File Viewer
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "locked_lab_git_adventure_v1";

  // ------------------------------------------------------------------------
  // 1. Real Repo Markdown Files (Offline Fallback + Live Fetch Cache)
  // ------------------------------------------------------------------------
  const OFFLINE_FILES = {
    "story.md": [
      "# Chapter 1: The Locked Lab",
      "",
      "Bhavya path: You find a secret elevator behind the bookshelf.",
      "",
      "You wait calmly until morning and win the hackathon",
    ].join("\n"),
    "choice1.md": [
      "# choice 1:plug in the USB Drive",
      "the screen flashes a secret admin password and unlocks the exit!",
    ].join("\n"),
    "choice2.md": [
      "# Choice 2: Climb Out the Window",
      "You land safely on the campus lawn and spot the guard running inside.",
    ].join("\n"),
  };

  // Exact historical opening line from commit 42ae035
  const OPENING_STORY_MD = [
    "# Chapter 1: The Locked Lab",
    "You find a glowing USB drive on the desk and a half-open window. what do you do?",
  ].join("\n");

  const CONFLICT_DIFF_MD = [
    "# Chapter 1: The Locked Lab",
    "<<<<<<< HEAD",
    "You wait calmly until morning and win the hackathon",
    "=======",
    "Bhavya path: You find a secret elevator behind the bookshelf.",
    ">>>>>>> choice-conflict",
  ].join("\n");

  const repoFiles = { ...OFFLINE_FILES };
  const fileOrigins = {
    "story.md": "offline fallback",
    "choice1.md": "offline fallback",
    "choice2.md": "offline fallback",
  };

  // ------------------------------------------------------------------------
  // 2. Branch, Item & Ending Definitions
  // ------------------------------------------------------------------------
  const BRANCH_META = {
    main: { label: "main", author: "Devayani", fullAuthor: "Devayani K Kajoor", color: "#10b981" },
    "choice-usb": { label: "choice-usb", author: "Apoorva", fullAuthor: "Apoorva S", color: "#6366f1" },
    "choice-window": { label: "choice-window", author: "Deepthi", fullAuthor: "Deepthi HM", color: "#f59e0b" },
    "choice-conflict": { label: "choice-conflict", author: "Bhavya", fullAuthor: "Bhavyashree N", color: "#f43f5e" },
  };

  const ITEMS = {
    usb: { name: "Glowing USB Drive", icon: "⬡", color: "#6366f1" },
    keycard: { name: "Lab Keycard", icon: "▭", color: "#10b981" },
    paperclip: { name: "Bent Paperclip", icon: "⟜", color: "#f59e0b" },
  };

  const ENDINGS = [
    {
      id: "usb",
      branch: "choice-usb",
      title: "Root Access",
      author: "Apoorva S",
      file: "choice1.md",
      jumpScene: "usb-intro",
      color: "#6366f1",
    },
    {
      id: "window",
      branch: "choice-window",
      title: "Midnight Sprint",
      author: "Deepthi HM",
      file: "choice2.md",
      jumpScene: "window-intro",
      color: "#f59e0b",
    },
    {
      id: "dawn",
      branch: "main",
      title: "Calm Until Dawn",
      author: "Devayani K Kajoor",
      file: "story.md",
      jumpScene: "conflict-glitch",
      color: "#10b981",
    },
    {
      id: "merged",
      branch: "choice-conflict",
      title: "TRUE ENDING: Merged Reality",
      author: "Bhavyashree N & Devayani",
      file: "story.md",
      jumpScene: "conflict-intro",
      color: "#2dd4bf",
    },
  ];

  // Helper to extract the canonical story line from a fetched .md file
  function extractProse(raw) {
    return raw
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("# "));
  }

  // ------------------------------------------------------------------------
  // 3. Persistent Save State (localStorage)
  // ------------------------------------------------------------------------
  function loadSave() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        endings: Array.isArray(parsed.endings) ? parsed.endings : [],
        muted: Boolean(parsed.muted),
      };
    } catch {
      return { endings: [], muted: false };
    }
  }

  const saved = loadSave();

  function persistSave() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          endings: state.unlockedEndings,
          muted: state.muted,
        })
      );
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }

  // ------------------------------------------------------------------------
  // 4. Game State
  // ------------------------------------------------------------------------
  const state = {
    screen: "title",
    branch: "main",
    sceneId: "chapter1",
    inventory: new Set(),
    unlockedEndings: [...saved.endings],
    muted: saved.muted,
    usbKept: true,
    usbPinUnlocked: false,
    pinInput: "",
    pinStatus: "",
    pinError: false,
    sourceOpen: false,
    typingTimer: null,
    isTyping: false,
    fullTextLines: [],
    toastTimer: null,
  };

  // ------------------------------------------------------------------------
  // 5. Web Audio API Sound Effects Engine (zero external files)
  // ------------------------------------------------------------------------
  let audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration, type = "sine", volume = 0.05, delay = 0, slideTo = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    click() {
      tone(520, 0.055, "triangle", 0.045, 0, 380);
    },
    tick() {
      tone(980 + Math.random() * 140, 0.022, "square", 0.012);
    },
    pickup() {
      tone(587.3, 0.12, "triangle", 0.055, 0);
      tone(880, 0.2, "triangle", 0.06, 0.09);
    },
    key(num) {
      tone(380 + Number(num || 0) * 32, 0.06, "sine", 0.045);
    },
    error() {
      tone(190, 0.11, "sawtooth", 0.045, 0, 145);
      tone(150, 0.16, "sawtooth", 0.045, 0.11, 110);
    },
    glitch() {
      tone(160, 0.14, "sawtooth", 0.055, 0, 420);
      tone(95, 0.18, "square", 0.045, 0.07, 260);
      tone(310, 0.16, "sawtooth", 0.04, 0.16, 70);
    },
    ending(isTrue = false) {
      const notes = isTrue ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      notes.forEach((n, i) => tone(n, 0.34, "triangle", 0.055, i * 0.095));
    },
  };

  // ------------------------------------------------------------------------
  // 6. DOM References
  // ------------------------------------------------------------------------
  const dom = {
    titleScreen: document.getElementById("title-screen"),
    titleEndingsPill: document.getElementById("title-endings-pill"),
    playBtn: document.getElementById("play-btn"),
    titleTimelineBtn: document.getElementById("title-timeline-btn"),
    quickPills: Array.from(document.querySelectorAll(".quick-pill")),

    gameShell: document.getElementById("game-shell"),
    hudHomeBtn: document.getElementById("hud-home-btn"),
    hudBranchName: document.getElementById("hud-branch-name"),
    hudBranchAuthor: document.getElementById("hud-branch-author"),
    invSlots: Array.from(document.querySelectorAll(".inv-slot")),
    hudEndingsCount: document.getElementById("hud-endings-count"),
    timelineBtn: document.getElementById("timeline-btn"),
    sourceBtn: document.getElementById("source-btn"),
    audioBtn: document.getElementById("audio-btn"),

    sourceDrawer: document.getElementById("source-drawer"),
    sourceFileName: document.getElementById("source-file-name"),
    sourceBranchInfo: document.getElementById("source-branch-info"),
    sourceAuthorInfo: document.getElementById("source-author-info"),
    sourceOriginTag: document.getElementById("source-origin-tag"),
    sourceCodeBody: document.getElementById("source-code-body"),
    sourceCloseBtn: document.getElementById("source-close-btn"),

    sceneCard: document.getElementById("scene-card"),
    sceneKicker: document.getElementById("scene-kicker"),
    sceneSkipHint: document.getElementById("scene-skip-hint"),
    sceneTitle: document.getElementById("scene-title"),
    narrativeBox: document.getElementById("narrative-box"),
    narrativeText: document.getElementById("narrative-text"),
    sceneWidget: document.getElementById("scene-widget"),
    endingBanner: document.getElementById("ending-banner"),
    endingKicker: document.getElementById("ending-kicker"),
    endingName: document.getElementById("ending-name"),
    endingSub: document.getElementById("ending-sub"),
    choicesList: document.getElementById("choices-list"),
    restartBtn: document.getElementById("restart-btn"),
    footerTimelineBtn: document.getElementById("footer-timeline-btn"),

    timelineModal: document.getElementById("timeline-modal"),
    timelineCloseBtn: document.getElementById("timeline-close-btn"),
    timelineCards: document.getElementById("timeline-cards"),
    modalProgressText: document.getElementById("modal-progress-text"),
    resetProgressBtn: document.getElementById("reset-progress-btn"),

    toast: document.getElementById("toast"),
  };

  function escapeHtml(text) {
    return text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  function grantItem(itemId) {
    if (!ITEMS[itemId] || state.inventory.has(itemId)) return;
    state.inventory.add(itemId);
    renderInventory(itemId);
    sfx.pickup();
    showToast(`Item Acquired: ${ITEMS[itemId].name}`);
  }

  function unlockEnding(endingId) {
    const isNew = !state.unlockedEndings.includes(endingId);
    if (isNew) {
      state.unlockedEndings.push(endingId);
      persistSave();
      showToast(`Ending Unlocked (${state.unlockedEndings.length}/4)!`);
    }
    sfx.ending(endingId === "merged");
    updateProgressCounters();
  }

  // ------------------------------------------------------------------------
  // 7. Live Markdown Loader (upgrades fallback when served over HTTP/Pages)
  // ------------------------------------------------------------------------
  async function loadLiveMarkdown() {
    if (window.location.protocol === "file:") return;
    const files = ["story.md", "choice1.md", "choice2.md"];
    await Promise.all(
      files.map(async (file) => {
        try {
          const res = await fetch(`./${file}`, { cache: "no-store" });
          if (!res.ok) return;
          const text = await res.text();
          if (text.trim().length > 0) {
            repoFiles[file] = text;
            fileOrigins[file] = `live fetch (./${file})`;
          }
        } catch {
          // Keep offline fallback silently
        }
      })
    );
  }

  // ------------------------------------------------------------------------
  // 8. Scene Graph (Connected Directly to Real Repo Files & Branches)
  // ------------------------------------------------------------------------
  function getSceneData(id) {
    const usbLine = extractProse(repoFiles["choice1.md"])[0] || "The screen flashes a secret admin password and unlocks the exit!";
    const winLine = extractProse(repoFiles["choice2.md"])[0] || "You land safely on the campus lawn and spot the guard running inside.";
    const mergedLines = extractProse(repoFiles["story.md"]);

    switch (id) {
      case "chapter1":
        return {
          branch: "main",
          kicker: "CHAPTER 01 // MAIN BRANCH",
          title: "The Locked Lab",
          file: "story.md",
          raw: OPENING_STORY_MD,
          origin: "baseline (commit 42ae035)",
          paragraphs: [
            "12:47 AM. The magnetic door slams shut and the corridor lights die. A low hum vibrates beneath your feet.",
            "You find a glowing USB drive on the desk and a half-open window. Behind the metal bookshelf, something scrapes softly against concrete.",
          ],
          repoQuote: {
            label: "story.md — opening prompt",
            text: "You find a glowing USB drive on the desk and a half-open window. what do you do?",
          },
          choices: [
            {
              title: "Take & inspect the glowing USB drive",
              sub: "Branch off to choice-usb (Apoorva)",
              tag: "choice-usb",
              accent: "#6366f1",
              action: () => {
                grantItem("usb");
                goTo("usb-intro");
              },
            },
            {
              title: "Slip toward the half-open window",
              sub: "Branch off to choice-window (Deepthi)",
              tag: "choice-window",
              accent: "#f59e0b",
              action: () => goTo("window-intro"),
            },
            {
              title: "Search behind the heavy bookshelf",
              sub: "Trigger anomaly on choice-conflict (Bhavya)",
              tag: "choice-conflict",
              accent: "#f43f5e",
              action: () => {
                grantItem("keycard");
                goTo("conflict-intro");
              },
            },
          ],
        };

      // ======================== USB BRANCH (Apoorva) ========================
      case "usb-intro":
        return {
          branch: "choice-usb",
          kicker: "BRANCH: choice-usb // APOORVA",
          title: "The Terminal Awakens",
          file: "choice1.md",
          raw: repoFiles["choice1.md"],
          origin: fileOrigins["choice1.md"],
          onEnter: () => {
            if (!state.inventory.has("usb")) grantItem("usb");
          },
          paragraphs: [
            "The moment the glowing USB drive clicks into the front port, the lab monitor flares indigo. A lock prompt blinks impatiently in the dark.",
            "A faded yellow sticky note clings to the bezel. Enter the 4-digit PIN to override the door terminal.",
          ],
          widget: "keypad",
          choices: state.usbPinUnlocked
            ? [
                {
                  title: "Execute admin unlock payload",
                  sub: "Continue to choice1.md outcome",
                  tag: "unlock",
                  accent: "#6366f1",
                  action: () => goTo("usb-twist"),
                },
              ]
            : [
                {
                  title: "Back away from the terminal",
                  sub: "Return to Chapter 1 on main",
                  tag: "main",
                  accent: "#10b981",
                  action: () => goTo("chapter1"),
                },
              ],
        };

      case "usb-twist":
        return {
          branch: "choice-usb",
          kicker: "TERMINAL UNLOCKED // choice1.md",
          title: "Access Granted",
          file: "choice1.md",
          raw: repoFiles["choice1.md"],
          origin: fileOrigins["choice1.md"],
          paragraphs: [
            "A soft relay clicks inside the steel doorframe. Green status lights cascade down the hallway.",
            "Before you step out, a warning flashes: SECURITY LOGS DETECTED. Do you take the USB drive as proof or wipe it clean?",
          ],
          repoQuote: {
            label: "choice1.md — live branch line",
            text: usbLine,
          },
          choices: [
            {
              title: "Pocket the USB drive & expose the lockdown",
              sub: "Keep the evidence as you escape",
              tag: "keep",
              accent: "#6366f1",
              action: () => {
                state.usbKept = true;
                goTo("ending-usb");
              },
            },
            {
              title: "Wipe & snap the USB drive",
              sub: "Leave zero trace behind you",
              tag: "destroy",
              accent: "#f43f5e",
              action: () => {
                state.usbKept = false;
                goTo("ending-usb");
              },
            },
          ],
        };

      case "ending-usb":
        return {
          branch: "choice-usb",
          kicker: "BRANCH MERGED // PR #1",
          title: "Escaped Through the Main Door",
          file: "choice1.md",
          raw: repoFiles["choice1.md"],
          origin: fileOrigins["choice1.md"],
          paragraphs: [
            state.usbKept
              ? "You slide the glowing drive into your jacket pocket. Outside, cool night air greets you—with every encrypted lab log safely in your hands."
              : "You purge the terminal and snap the drive cleanly in two. The alarm never triggers. By the time anyone unlocks the lab at dawn, there is no trace you were ever here.",
          ],
          repoQuote: {
            label: "choice1.md — Apoorva S",
            text: usbLine,
          },
          ending: {
            id: "usb",
            kicker: "ENDING 1 / 4 UNLOCKED",
            name: "Root Access",
            sub: state.usbKept
              ? "Escaped via choice-usb with the encrypted USB evidence."
              : "Escaped via choice-usb and erased every digital trace.",
          },
          choices: [
            {
              title: "Explore the window branch next",
              sub: "Jump to choice-window (Deepthi)",
              tag: "choice-window",
              accent: "#f59e0b",
              action: () => goTo("window-intro"),
            },
            {
              title: "Investigate the bookshelf conflict",
              sub: "Trigger choice-conflict (Bhavya)",
              tag: "choice-conflict",
              accent: "#f43f5e",
              action: () => goTo("conflict-intro"),
            },
          ],
        };

      // ======================== WINDOW BRANCH (Deepthi) ========================
      case "window-intro":
        return {
          branch: "choice-window",
          kicker: "BRANCH: choice-window // DEEPTHI",
          title: "The Half-Open Window",
          file: "choice2.md",
          raw: repoFiles["choice2.md"],
          origin: fileOrigins["choice2.md"],
          paragraphs: [
            "Cold midnight air rushes in off the campus lawn. A brass safety latch holds the frame stuck halfway—and a bent paperclip glints right on the sill.",
            "Below, a flashlight beam sweeps lazily across the gravel path.",
          ],
          choices: [
            {
              title: "Grab the bent paperclip & pry the latch silently",
              sub: "Quiet escape (+ Bent Paperclip)",
              tag: "stealth",
              accent: "#f59e0b",
              action: () => {
                grantItem("paperclip");
                goTo("window-lawn");
              },
            },
            {
              title: "Force the frame open & drop immediately",
              sub: "Fast escape before the beam returns",
              tag: "rush",
              accent: "#f43f5e",
              action: () => goTo("window-lawn"),
            },
          ],
        };

      case "window-lawn":
        return {
          branch: "choice-window",
          kicker: "OUTSIDE THE LAB // choice2.md",
          title: "Across the Campus Lawn",
          file: "choice2.md",
          raw: repoFiles["choice2.md"],
          origin: fileOrigins["choice2.md"],
          paragraphs: [
            "Your sneakers hit damp grass without a sound. Inside the ground-floor corridor, the night guard catches sight of the open window and sprints past the lab desk.",
            state.inventory.has("paperclip")
              ? "The window latch rests quietly behind you—your bent paperclip buys you precious seconds."
              : "The latch rattles loudly behind you! You only have one shot before the guard turns back.",
          ],
          repoQuote: {
            label: "choice2.md — live branch line",
            text: winLine,
          },
          choices: [
            {
              title: "Crouch low behind the dark oak hedge",
              sub: "Let the guard pass & slip out unseen",
              tag: "hide",
              accent: "#f59e0b",
              action: () => goTo("ending-window"),
            },
            {
              title: "Sprint straight for the south gate",
              sub: "Outrun the flashlight beam in the dark",
              tag: "sprint",
              accent: "#10b981",
              action: () => goTo("ending-window"),
            },
          ],
        };

      case "ending-window":
        return {
          branch: "choice-window",
          kicker: "BRANCH MERGED // PR #2",
          title: "Vanished Into the Night",
          file: "choice2.md",
          raw: repoFiles["choice2.md"],
          origin: fileOrigins["choice2.md"],
          paragraphs: [
            "You slip past the iron gate just as the lab lights flick back on behind you. Sirens never sound. Under the streetlights, your pulse finally slows.",
          ],
          repoQuote: {
            label: "choice2.md — Deepthi HM",
            text: winLine,
          },
          ending: {
            id: "window",
            kicker: "ENDING 2 / 4 UNLOCKED",
            name: "Midnight Sprint",
            sub: "Escaped cleanly via Deepthi's choice-window branch.",
          },
          choices: [
            {
              title: "Try the USB drive branch",
              sub: "Jump to choice-usb (Apoorva)",
              tag: "choice-usb",
              accent: "#6366f1",
              action: () => goTo("usb-intro"),
            },
            {
              title: "Discover the bookshelf conflict",
              sub: "Trigger choice-conflict (Bhavya)",
              tag: "choice-conflict",
              accent: "#f43f5e",
              action: () => goTo("conflict-intro"),
            },
          ],
        };

      // ==================== CONFLICT BRANCH (Bhavya vs Devayani) ====================
      case "conflict-intro":
        return {
          branch: "choice-conflict",
          kicker: "ANOMALY DETECTED // choice-conflict",
          title: "Behind the Bookshelf",
          file: "story.md",
          raw: [
            "# Chapter 1: The Locked Lab",
            "Bhavya path: You find a secret elevator behind the bookshelf.",
          ].join("\n"),
          origin: "branch snapshot (commit a6bb66f)",
          onEnter: () => {
            if (!state.inventory.has("keycard")) grantItem("keycard");
          },
          paragraphs: [
            "The bookshelf swings aside on oiled hinges, revealing a brushed-steel elevator panel humming with crimson light.",
            "WAIT—something feels wrong. Line 2 of this very room is flickering between two incompatible memories.",
          ],
          choices: [
            {
              title: "Press the elevator button",
              sub: "WARNING: Clashes directly with main branch",
              tag: "trigger conflict",
              accent: "#f43f5e",
              action: () => goTo("conflict-glitch"),
            },
            {
              title: "Step back to Chapter 1",
              sub: "Return safely to main",
              tag: "main",
              accent: "#10b981",
              action: () => goTo("chapter1"),
            },
          ],
        };

      case "conflict-glitch":
        return {
          branch: "choice-conflict",
          kicker: "⚠ TIMELINE CONFLICT // LINE 2 OF story.md",
          title: "TIMELINE CONFLICT!",
          file: "story.md",
          raw: CONFLICT_DIFF_MD,
          origin: "merge clash: 0bc4be2 vs a6bb66f",
          glitch: true,
          widget: "conflict",
          paragraphs: [
            "Static tears across the lab walls! Two branches rewrote line 2 of story.md at the exact same moment.",
            "Git has frozen the room. You must choose which reality becomes canon.",
          ],
          choices: [
            {
              title: "Accept HEAD (main · Devayani)",
              sub: "Wait calmly until morning and win the hackathon",
              tag: "HEAD",
              accent: "#10b981",
              action: () => goTo("ending-dawn"),
            },
            {
              title: "Accept choice-conflict (Bhavya)",
              sub: "Ride the secret elevator into the sub-level",
              tag: "incoming",
              accent: "#f43f5e",
              action: () => goTo("conflict-elevator-ride"),
            },
            {
              title: "MERGE BOTH REALITIES (Resolve Conflict)",
              sub: "Keep both storylines intact inside story.md",
              tag: "TRUE ENDING",
              accent: "#2dd4bf",
              action: () => goTo("ending-merged"),
            },
          ],
        };

      case "conflict-elevator-ride":
        return {
          branch: "choice-conflict",
          kicker: "SUB-LEVEL B2 // choice-conflict",
          title: "The Secret Elevator",
          file: "story.md",
          raw: [
            "# Chapter 1: The Locked Lab",
            "Bhavya path: You find a secret elevator behind the bookshelf.",
          ].join("\n"),
          origin: "branch snapshot (commit a6bb66f)",
          paragraphs: [
            "The doors glide shut and the shaft descends smoothly into a quiet innovation vault filled with coffee, beanbags, and glowing prototypes.",
            "You hear faint footsteps above—the morning timeline is still calling. Merge it in to unlock the true ending!",
          ],
          choices: [
            {
              title: "Merge both timelines now (Keep both lines)",
              sub: "Unlock TRUE ENDING: Merged Reality",
              tag: "TRUE ENDING",
              accent: "#2dd4bf",
              action: () => goTo("ending-merged"),
            },
            {
              title: "Return to the conflict screen",
              sub: "Re-choose HEAD vs choice-conflict",
              tag: "conflict",
              accent: "#f43f5e",
              action: () => goTo("conflict-glitch"),
            },
          ],
        };

      case "ending-dawn":
        return {
          branch: "main",
          kicker: "ACCEPTED HEAD // commit 0bc4be2",
          title: "Calm Until Dawn",
          file: "story.md",
          raw: [
            "# Chapter 1: The Locked Lab",
            "You wait calmly until morning and win the hackathon",
          ].join("\n"),
          origin: "main snapshot (commit 0bc4be2)",
          paragraphs: [
            "You set the glowing drive down, pour one last cup of lukewarm coffee, and polish your demo until sunrise.",
            "At 8:00 AM the doors unlock automatically. The judges walk straight to your table—and hand your team first place.",
          ],
          repoQuote: {
            label: "story.md — Devayani K Kajoor (HEAD)",
            text: "You wait calmly until morning and win the hackathon",
          },
          ending: {
            id: "dawn",
            kicker: "ENDING 3 / 4 UNLOCKED",
            name: "Calm Until Dawn",
            sub: "You resolved the conflict by keeping HEAD on main.",
          },
          choices: [
            {
              title: "Now try merging BOTH realities!",
              sub: "Unlock the secret True Ending",
              tag: "TRUE ENDING",
              accent: "#2dd4bf",
              action: () => goTo("ending-merged"),
            },
            {
              title: "Restart Chapter 1",
              sub: "Try another branch from the beginning",
              tag: "replay",
              accent: "#10b981",
              action: () => goTo("chapter1"),
            },
          ],
        };

      case "ending-merged":
      default:
        return {
          branch: "main",
          kicker: "CONFLICT RESOLVED // PR #3 · commit 7feb632",
          title: "All Timelines Unified",
          file: "story.md",
          raw: repoFiles["story.md"],
          origin: fileOrigins["story.md"],
          paragraphs: [
            "Instead of deleting either teammate's story, you remove the conflict markers and stitch both lines together. The walls stabilize in a brilliant emerald-cyan glow.",
            "Every branch—Apoorva's USB escape, Deepthi's midnight sprint, Bhavya's secret elevator, and Devayani's hackathon victory—now lives side by side on main.",
          ],
          repoQuote: {
            label: "story.md — final merged HEAD",
            text: mergedLines.join("  //  "),
          },
          ending: {
            id: "merged",
            kicker: "★ TRUE ENDING (4 / 4) UNLOCKED",
            name: "Merged Reality",
            sub: "You resolved the merge conflict by preserving both timelines in story.md.",
          },
          choices: [
            {
              title: "Open Branch Map & check unlocked endings",
              sub: `Endings found: ${state.unlockedEndings.length} / 4`,
              tag: "timeline",
              accent: "#2dd4bf",
              action: () => openTimeline(),
            },
            {
              title: "Play again from Chapter 1",
              sub: "Reset scene and explore another path",
              tag: "replay",
              accent: "#10b981",
              action: () => goTo("chapter1"),
            },
          ],
        };
    }
  }

  // ------------------------------------------------------------------------
  // 9. Typewriter Engine (smooth reveal with click/Space to skip)
  // ------------------------------------------------------------------------
  function stopTyping() {
    clearTimeout(state.typingTimer);
    state.typingTimer = null;
    state.isTyping = false;
  }

  function finishTypingInstant() {
    if (!state.isTyping && state.fullTextLines.length === 0) return;
    stopTyping();
    dom.narrativeText.innerHTML = state.fullTextLines
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    dom.sceneSkipHint.classList.add("is-done");
  }

  function startTypewriter(paragraphs) {
    stopTyping();
    state.fullTextLines = paragraphs;
    state.isTyping = true;
    dom.sceneSkipHint.classList.remove("is-done");

    const joined = paragraphs.join("\n\n");
    let index = 0;
    let tickCounter = 0;

    const step = () => {
      if (!state.isTyping) return;
      index += 2; // Crisp, snappy pace for live demos
      if (index >= joined.length) {
        finishTypingInstant();
        return;
      }

      const slice = joined.slice(0, index);
      const rendered = slice
        .split("\n\n")
        .map((chunk) => `<p>${escapeHtml(chunk)}</p>`)
        .join("");
      dom.narrativeText.innerHTML = rendered.replace(/<\/p>$/, '<span class="type-cursor" aria-hidden="true"></span></p>');

      tickCounter += 1;
      if (tickCounter % 3 === 0) sfx.tick();

      state.typingTimer = setTimeout(step, 20);
    };

    step();
  }

  // ------------------------------------------------------------------------
  // 10. Scene Widgets: Keypad Puzzle & Conflict Diff Box
  // ------------------------------------------------------------------------
  function renderKeypadWidget() {
    const TARGET_PIN = "4203";
    const display = (state.pinInput + "____").slice(0, 4).split("").join(" ");

    dom.sceneWidget.hidden = false;
    dom.sceneWidget.innerHTML = `
      <div class="keypad-widget">
        <div class="keypad-info">
          <span class="keypad-sticky">STICKY NOTE: Initial commit hash starts with <strong>42ae035</strong> → PIN: <strong>4203</strong></span>
          <div class="keypad-screen" aria-label="Entered PIN">${escapeHtml(display)}</div>
          <p class="keypad-feedback ${state.pinError ? "is-error" : state.usbPinUnlocked ? "is-ok" : ""}">
            ${escapeHtml(
              state.usbPinUnlocked
                ? "ACCESS GRANTED — Click Execute below!"
                : state.pinStatus || "Tap the 4-digit code to unlock the terminal."
            )}
          </p>
        </div>
        <div class="keypad-grid" role="group" aria-label="Numeric keypad">
          ${["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "OK"]
            .map((key) => {
              const cls =
                key === "CLR" ? "key-btn key-btn-clear" : key === "OK" ? "key-btn key-btn-ok" : "key-btn";
              return `<button type="button" class="${cls}" data-key="${key}">${key}</button>`;
            })
            .join("")}
        </div>
      </div>
    `;

    dom.sceneWidget.querySelectorAll(".key-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        if (key === "CLR") {
          sfx.click();
          state.pinInput = "";
          state.pinStatus = "";
          state.pinError = false;
          renderKeypadWidget();
          return;
        }
        if (key === "OK") {
          if (state.pinInput === TARGET_PIN) {
            state.usbPinUnlocked = true;
            state.pinError = false;
            sfx.pickup();
            showToast("Terminal Unlocked!");
            renderScene("usb-intro", false);
          } else {
            state.pinError = true;
            state.pinStatus = "ACCESS DENIED — Try 4203";
            state.pinInput = "";
            sfx.error();
            renderKeypadWidget();
          }
          return;
        }
        if (state.pinInput.length < 4 && !state.usbPinUnlocked) {
          sfx.key(key);
          state.pinInput += key;
          state.pinError = false;
          if (state.pinInput.length === 4 && state.pinInput === TARGET_PIN) {
            state.usbPinUnlocked = true;
            sfx.pickup();
            showToast("Terminal Unlocked!");
            renderScene("usb-intro", false);
            return;
          }
          renderKeypadWidget();
        }
      });
    });
  }

  function renderConflictWidget() {
    dom.sceneWidget.hidden = false;
    dom.sceneWidget.innerHTML = `
      <div class="conflict-box">
        <div class="conflict-banner">
          <span class="conflict-pulse" aria-hidden="true"></span>
          <span>CONFLICT (content): Merge conflict in story.md (line 2)</span>
        </div>
        <pre class="conflict-pre"><span class="c-line-head">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (Devayani · main)</span><span class="c-line-head">You wait calmly until morning and win the hackathon</span><span class="c-line-sep">=======</span><span class="c-line-inc">Bhavya path: You find a secret elevator behind the bookshelf.</span><span class="c-line-inc">&gt;&gt;&gt;&gt;&gt;&gt;&gt; choice-conflict (Bhavya)</span></pre>
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // 11. UI Rendering Functions
  // ------------------------------------------------------------------------
  function renderInventory(newlyAdded = null) {
    dom.invSlots.forEach((slot) => {
      const id = slot.dataset.item;
      const item = ITEMS[id];
      const owned = state.inventory.has(id);
      slot.classList.toggle("is-owned", owned);
      slot.classList.remove("just-added");
      if (owned && item) {
        slot.style.setProperty("--item-color", item.color);
        slot.title = item.name;
        slot.innerHTML = `<span class="inv-icon" aria-hidden="true">${item.icon}</span>`;
        if (id === newlyAdded) {
          void slot.offsetWidth;
          slot.classList.add("just-added");
        }
      } else {
        slot.title = "Empty slot";
        slot.innerHTML = `<span class="inv-icon" aria-hidden="true">·</span>`;
      }
    });
  }

  function updateProgressCounters() {
    const label = `${state.unlockedEndings.length} / ${ENDINGS.length}`;
    dom.hudEndingsCount.textContent = label;
    dom.titleEndingsPill.textContent = `${label} Endings`;
    dom.modalProgressText.textContent = `Endings unlocked: ${label}`;
  }

  function updateAudioIcon() {
    dom.audioBtn.classList.toggle("is-muted", state.muted);
    dom.audioBtn.title = state.muted ? "Unmute sound effects" : "Mute sound effects";
  }

  function renderSourcePanel(scene) {
    const meta = BRANCH_META[scene.branch] || BRANCH_META.main;
    dom.sourceFileName.textContent = scene.file;
    dom.sourceBranchInfo.textContent = `branch: ${meta.label}`;
    dom.sourceAuthorInfo.textContent = meta.fullAuthor;
    dom.sourceOriginTag.textContent = scene.origin;
    dom.sourceCodeBody.textContent = scene.raw;
  }

  function renderScene(sceneId, shouldAnimate = true) {
    state.sceneId = sceneId;
    const scene = getSceneData(sceneId);
    state.branch = scene.branch;

    if (typeof scene.onEnter === "function") {
      scene.onEnter();
    }

    // Update branch theme & HUD badge
    const meta = BRANCH_META[scene.branch] || BRANCH_META.main;
    document.body.setAttribute("data-branch", scene.branch);
    dom.hudBranchName.textContent = meta.label;
    dom.hudBranchAuthor.textContent = meta.author;

    // Scene header & typewriter
    dom.sceneKicker.textContent = scene.kicker;
    dom.sceneTitle.textContent = scene.title;
    if (shouldAnimate) {
      startTypewriter(scene.paragraphs);
    } else {
      stopTyping();
      state.fullTextLines = scene.paragraphs;
      dom.narrativeText.innerHTML = scene.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
      dom.sceneSkipHint.classList.add("is-done");
    }

    // Optional widget
    dom.sceneWidget.hidden = true;
    dom.sceneWidget.innerHTML = "";
    if (scene.widget === "keypad") {
      renderKeypadWidget();
    } else if (scene.widget === "conflict") {
      renderConflictWidget();
    } else if (scene.repoQuote) {
      dom.sceneWidget.hidden = false;
      dom.sceneWidget.innerHTML = `
        <div class="repo-quote-box">
          <span class="repo-quote-label">${escapeHtml(scene.repoQuote.label)}</span>
          <p class="repo-quote-text">“${escapeHtml(scene.repoQuote.text)}”</p>
        </div>
      `;
    }

    // Ending banner & persistence
    if (scene.ending) {
      unlockEnding(scene.ending.id);
      dom.endingBanner.hidden = false;
      dom.endingKicker.textContent = scene.ending.kicker;
      dom.endingName.textContent = scene.ending.name;
      dom.endingSub.textContent = scene.ending.sub;
    } else {
      dom.endingBanner.hidden = true;
    }

    // Decision buttons
    dom.choicesList.innerHTML = "";
    scene.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.style.setProperty("--choice-accent", choice.accent || meta.color);
      btn.innerHTML = `
        <span class="choice-main">
          <span class="choice-title">${escapeHtml(choice.title)}</span>
          <span class="choice-sub">${escapeHtml(choice.sub)}</span>
        </span>
        <span class="choice-tag">${escapeHtml(choice.tag)}</span>
      `;
      btn.addEventListener("click", () => {
        sfx.click();
        choice.action();
      });
      dom.choicesList.appendChild(btn);
    });

    // Update source drawer
    renderSourcePanel(scene);

    // Scene transition or dramatic conflict glitch effect
    dom.sceneCard.classList.remove("is-transitioning", "is-glitching");
    void dom.sceneCard.offsetWidth;
    if (scene.glitch) {
      sfx.glitch();
      dom.sceneCard.classList.add("is-glitching");
    } else if (shouldAnimate) {
      dom.sceneCard.classList.add("is-transitioning");
    }
  }

  function startGame(branch = "main") {
    state.screen = "game";
    document.body.setAttribute("data-screen", "game");
    dom.titleScreen.hidden = true;
    dom.gameShell.hidden = false;

    const map = {
      main: "chapter1",
      "choice-usb": "usb-intro",
      "choice-window": "window-intro",
      "choice-conflict": "conflict-intro",
    };

    sfx.click();
    renderScene(map[branch] || "chapter1", true);
  }

  function returnToTitle() {
    stopTyping();
    state.screen = "title";
    document.body.setAttribute("data-screen", "title");
    dom.gameShell.hidden = true;
    dom.titleScreen.hidden = false;
    updateProgressCounters();
    sfx.click();
  }

  function goTo(sceneId) {
    renderScene(sceneId, true);
  }

  // ------------------------------------------------------------------------
  // 12. Visual Branch Timeline Modal
  // ------------------------------------------------------------------------
  function renderTimelineCards() {
    dom.timelineCards.innerHTML = "";
    ENDINGS.forEach((end) => {
      const unlocked = state.unlockedEndings.includes(end.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `tl-card ${unlocked ? "is-unlocked" : ""}`;
      card.style.setProperty("--card-accent", end.color);
      card.innerHTML = `
        <div class="tl-card-top">
          <span class="tl-card-branch">${escapeHtml(end.branch)}</span>
          <span class="tl-card-status">${unlocked ? "✓ Unlocked" : "Locked"}</span>
        </div>
        <span class="tl-card-title">${escapeHtml(unlocked ? end.title : "??? — Play to Unlock")}</span>
        <span class="tl-card-author">${escapeHtml(end.author)} · ${escapeHtml(end.file)}</span>
      `;
      card.addEventListener("click", () => {
        closeTimeline();
        if (state.screen === "title") {
          state.screen = "game";
          document.body.setAttribute("data-screen", "game");
          dom.titleScreen.hidden = true;
          dom.gameShell.hidden = false;
        }
        sfx.click();
        renderScene(end.jumpScene, true);
      });
      dom.timelineCards.appendChild(card);
    });
  }

  function openTimeline() {
    renderTimelineCards();
    updateProgressCounters();
    dom.timelineModal.hidden = false;
    sfx.click();
  }

  function closeTimeline() {
    dom.timelineModal.hidden = true;
  }

  // ------------------------------------------------------------------------
  // 13. Events & Init
  // ------------------------------------------------------------------------
  function bindEvents() {
    dom.playBtn.addEventListener("click", () => startGame("main"));
    dom.titleTimelineBtn.addEventListener("click", openTimeline);

    dom.quickPills.forEach((pill) => {
      pill.addEventListener("click", () => startGame(pill.dataset.branch));
    });

    dom.hudHomeBtn.addEventListener("click", returnToTitle);
    dom.timelineBtn.addEventListener("click", openTimeline);
    dom.footerTimelineBtn.addEventListener("click", openTimeline);
    dom.timelineCloseBtn.addEventListener("click", closeTimeline);

    dom.timelineModal.addEventListener("click", (ev) => {
      if (ev.target === dom.timelineModal) closeTimeline();
    });

    // Inline 2-click confirm for Reset Progress (no browser popup)
    let resetArmed = false;
    dom.resetProgressBtn.addEventListener("click", () => {
      if (!resetArmed) {
        resetArmed = true;
        dom.resetProgressBtn.textContent = "Click again to confirm";
        setTimeout(() => {
          resetArmed = false;
          dom.resetProgressBtn.textContent = "Reset Progress";
        }, 3000);
        return;
      }
      resetArmed = false;
      dom.resetProgressBtn.textContent = "Reset Progress";
      state.unlockedEndings = [];
      state.inventory.clear();
      state.usbPinUnlocked = false;
      state.pinInput = "";
      state.pinStatus = "";
      persistSave();
      renderInventory();
      updateProgressCounters();
      renderTimelineCards();
      showToast("Progress reset");
      sfx.click();
    });

    // Restart Chapter 1
    dom.restartBtn.addEventListener("click", () => {
      sfx.click();
      renderScene("chapter1", true);
    });

    // Source File toggle
    const toggleSource = (forceOpen = null) => {
      state.sourceOpen = forceOpen === null ? !state.sourceOpen : forceOpen;
      dom.sourceDrawer.hidden = !state.sourceOpen;
      dom.sourceBtn.setAttribute("aria-expanded", String(state.sourceOpen));
      sfx.click();
    };
    dom.sourceBtn.addEventListener("click", () => toggleSource());
    dom.sourceCloseBtn.addEventListener("click", () => toggleSource(false));

    // Audio Mute / Unmute
    dom.audioBtn.addEventListener("click", () => {
      state.muted = !state.muted;
      persistSave();
      updateAudioIcon();
      if (!state.muted) sfx.click();
    });

    // Click narrative box or press Space/Enter to skip typewriter
    dom.narrativeBox.addEventListener("click", () => {
      if (state.isTyping) finishTypingInstant();
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !dom.timelineModal.hidden) {
        closeTimeline();
      } else if (
        state.screen === "game" &&
        state.isTyping &&
        (ev.key === " " || ev.key === "Enter") &&
        ev.target.tagName !== "BUTTON"
      ) {
        ev.preventDefault();
        finishTypingInstant();
      }
    });
  }

  async function init() {
    renderInventory();
    updateProgressCounters();
    updateAudioIcon();
    bindEvents();
    await loadLiveMarkdown();
  }

  init();
})();
