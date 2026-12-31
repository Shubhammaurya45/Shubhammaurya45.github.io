/* ==========================================================================
   PORTFOLIO DATA — Shubham Maurya
   --------------------------------------------------------------------------
   Everything you see in the QUESTS and DEV LOG sections renders from here.
   Edit this file to update projects or add dev-log entries permanently.
   (Entries added in the browser live in localStorage and can be exported
   from the Dev Log section as a ready-to-paste replacement for this file.)
   ========================================================================== */
window.PORTFOLIO_DATA = {
  "meta": {
    "version": "2.0",
    "owner": "Shubham Maurya",
    "role": "Unity Game Developer (C#)",
    "email": "shubhammaurya4500@gmail.com",
    "phone": "+91-8009254357",
    "location": "Faizabad, Uttar Pradesh, India"
  },

  "logTypes": {
    "release":  { "label": "Release",  "glyph": "▲" },
    "feature":  { "label": "Feature",  "glyph": "✦" },
    "fix":      { "label": "Fix",      "glyph": "✚" },
    "learning": { "label": "Learning", "glyph": "◈" }
  },

  "projects": [
    {
      "id": "my-farmland",
      "num": "01",
      "title": "My Farmland",
      "tagline": "Cozy 3D farming, built for low-end Android phones.",
      "blurb": "Sow, water and harvest crops, shake fruit from trees, sell the harvest at the market, then spend your coins unlocking new land chunk by chunk — a complete v0.1.0 loop in Unity 6 and URP.",
      "state": "playable",
      "stateLabel": "Playable · v0.1.0",
      "platform": "Android",
      "filters": ["android", "playable"],
      "accent": "#c8ff3d",
      "cover": "assets/img/myfarmland-cover.jpg",
      "coverAlt": "My Farmland title art — a sunny cartoon farm with a red barn, windmill, crops and a wooden play button.",
      "tags": ["Unity 6", "URP", "C#", "Android"],
      "primaryLink": { "label": "Play on itch.io", "url": "https://shubhammaurya45.itch.io/myfarmland" },
      "details": {
        "role": "Design, code & polish (solo)",
        "platform": "Android (portrait) · API 25+",
        "engine": "Unity 6000.3.25f1 · URP",
        "status": "v0.1.0 — playable on itch.io",
        "genre": "Cozy 3D farming",
        "cover": "assets/img/myfarmland-cover.jpg",
        "overview": [
          "You start with a small plot of farmland and grow it piece by piece. Plant Corn and Tomato seeds, water them, harvest when ripe, then stand under an Apple, Lemon or Pear tree and hold Shake to drop its fruit.",
          "Everything you collect goes to your inventory — carry it to the market stand, sell it for coins, and spend those coins on the price tags hanging on the locked, fenced-off chunks of land around you. The farm → sell → unlock loop is playable start to finish in v0.1.0."
        ],
        "built": [
          { "title": "Farm-to-market loop", "text": "Sow, water and harvest Corn and Tomato crops; shake Apple, Lemon and Pear trees; sell the whole harvest for coins in one go." },
          { "title": "Data-driven crops & fruit", "text": "ScriptableObject crop and fruit data feeding tile-based crop-field states — new crops are data, not new code." },
          { "title": "Chunk-based land unlocking", "text": "A grid of land chunks with per-chunk prices; paying off a chunk updates the fences and world rendering around it." },
          { "title": "Touch controls for portrait", "text": "A floating on-screen joystick plus big Sow / Water / Harvest / Shake buttons — no menus to learn." },
          { "title": "Event-driven UI & inventory", "text": "Coin and inventory UI subscribe to events instead of polling every frame, with no per-frame allocations in the hot paths." },
          { "title": "Debounced JSON auto-save", "text": "Coins, inventory, crop-field states and unlocked land persist across sessions — writes are debounced, flushed to a temp file, then replaced, and forced on pause/quit." },
          { "title": "Low-end Android optimization", "text": "Separate Mobile/PC URP assets, HDR and extra lights off, 40 m shadow distance, ASTC-compressed UI textures, streamed audio, cached lookups and a 60 FPS cap in builds." },
          { "title": "Offline & player-friendly", "text": "Plays fully offline after install — roughly 50 MB, with no ads and no in-app purchases." }
        ],
        "gallery": [
          { "src": "assets/img/myfarmland-shot-4.jpg", "alt": "My Farmland title screen with the wooden game logo and the Play and Exit buttons over a sunny farm scene", "caption": "Title screen" },
          { "src": "assets/img/myfarmland-shot-1.jpg", "alt": "My Farmland gameplay — the player between tilled plots and fruit trees, with a 239 coin counter and coin price tags for locked land", "caption": "Tilled plots, fruit trees and the coin HUD" },
          { "src": "assets/img/myfarmland-shot-2.jpg", "alt": "My Farmland gameplay — the player tending leafy crops beside locked land priced at 25 and 15 coins, with the sickle tool selected", "caption": "Tending crops beside locked land priced in coins" },
          { "src": "assets/img/myfarmland-shot-3.jpg", "alt": "My Farmland gameplay — the player next to a plot of fruit-bearing crops under a fruit tree, with the seed tool selected and a 25 coin price tag nearby", "caption": "Crops growing beside a fruit tree, seed tool in hand" }
        ],
        "tech": ["Unity 6000.3.25f1", "URP", "C#", "ScriptableObjects", "Input System", "TextMeshPro", "Cinemachine", "PrimeTween", "NaughtyAttributes", "JSON save system", "Android 7.1+"],
        "links": [
          { "label": "Play on itch.io", "url": "https://shubhammaurya45.itch.io/myfarmland", "primary": true },
          { "label": "Source on GitHub", "url": "https://github.com/Shubhammaurya45/Farmland" }
        ]
      }
    },

    {
      "id": "temple-quest",
      "num": "02",
      "title": "Temple Quest",
      "tagline": "A 3D endless runner through ancient ruins.",
      "blurb": "Switch lanes, jump over traps and collect coins while procedural temple segments recycle ahead of you. A reusable player state machine and a full menu, pause and game-over flow — built in Unity 6 with URP.",
      "state": "indev",
      "stateLabel": "In development · playable build",
      "platform": "Windows",
      "filters": ["windows", "indev"],
      "accent": "#ff8a3c",
      "cover": "assets/img/templequest-cover.jpg",
      "coverAlt": "Temple Quest key art — a golden temple entrance in a jungle with glowing torches.",
      "tags": ["Unity 6", "URP", "C#", "Windows"],
      "primaryLink": { "label": "Play on itch.io", "url": "https://shubhammaurya45.itch.io/temple-quest" },
      "details": {
        "role": "Design, code & polish (solo)",
        "platform": "Windows (PC)",
        "engine": "Unity 6 · URP",
        "status": "In development — playable build on itch.io",
        "genre": "3D endless runner",
        "cover": "assets/img/templequest-cover.jpg",
        "overview": [
          "The player runs forward automatically through a procedurally generated temple filled with obstacles and collectible coins. React fast: switch between three lanes to dodge incoming obstacles, jump over traps and grab coins to grow your score.",
          "The project focuses on the 3D fundamentals I wanted to master: player state management, procedural generation, collision detection, UI systems, audio management and persistent game data."
        ],
        "built": [
          { "title": "3-lane endless running", "text": "CharacterController-based movement with automatic forward run, lane switching and jump/slide mechanics." },
          { "title": "Reusable player state machine", "text": "BaseState / StateMachine / PlayerContext architecture managing Running, Hitting and Death states cleanly." },
          { "title": "Procedural level generation", "text": "Ground segments spawn and recycle dynamically ahead of the player, so the temple never runs out." },
          { "title": "Coins, traps & obstacles", "text": "Coin collection feeds the score, while dangerous obstacles and traps are placed along the generated path." },
          { "title": "Complete game flow", "text": "Main menu, settings system, pause/resume system and game-over screen for smooth flow control." },
          { "title": "Rising difficulty", "text": "Speed ramps up over the run, keeping every attempt tense without changing the controls." }
        ],
        "gallery": [
          { "src": "assets/img/templequest-shot-1.jpg", "alt": "Temple Quest main menu with PLAY, SETTINGS and EXIT buttons in front of a temple gate", "caption": "Main menu" },
          { "src": "assets/img/templequest-shot-2.jpg", "alt": "Temple Quest settings screen with quality, resolution and fullscreen options", "caption": "Settings screen" },
          { "src": "assets/img/templequest-shot-3.jpg", "alt": "Temple Quest gameplay — the runner on a fenced forest path with a coin and score HUD", "caption": "Running the path — score and coin HUD in the corner" },
          { "src": "assets/img/templequest-shot-4.jpg", "alt": "Temple Quest pause menu with Resume, Options, Restart and Quit", "caption": "Pause menu" }
        ],
        "tech": ["Unity 6", "URP", "C#", "CharacterController", "State machine pattern", "Procedural generation", "TextMeshPro", "Audio management", "Persistent game data", "Windows (PC)"],
        "links": [
          { "label": "Play on itch.io", "url": "https://shubhammaurya45.itch.io/temple-quest", "primary": true },
          { "label": "Source on GitHub", "url": "https://github.com/Shubhammaurya45/Temple_Quest" }
        ]
      }
    },

    {
      "id": "human-vs-orcs",
      "num": "03",
      "title": "Human vs Orcs",
      "tagline": "2D strategy / tower defense with systems under the hood.",
      "blurb": "Defend a human base from orc waves with grid-snapped towers, a custom A* pathfinding service, an enemy AI state machine, pooled projectiles and PlayFab player identity — my biggest systems project.",
      "state": "playable",
      "stateLabel": "Playable build · GitHub",
      "platform": "PC",
      "filters": ["pc", "playable"],
      "accent": "#5de4ff",
      "cover": "assets/img/human-vs-orcs-cover.svg",
      "coverAlt": "Human vs Orcs key art — an isometric battlefield at dusk with a human castle on the left, an orc camp on the right and a glowing path between them.",
      "coverNote": "Key art illustration — no gameplay screenshot is included in this build.",
      "tags": ["Unity 2D", "C#", "A* Pathfinding", "PlayFab"],
      "primaryLink": { "label": "View source on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs" },
      "details": {
        "role": "Design, code & polish (solo)",
        "platform": "PC (2D)",
        "engine": "Unity (2D) · C#",
        "status": "Playable build — source on GitHub",
        "genre": "Strategy / tower defense",
        "cover": "assets/img/human-vs-orcs-cover.svg",
        "coverNote": "Key art illustration — no gameplay screenshot is included in this build.",
        "overview": [
          "Humans defend their base against waves of orcs using towers, unit placement and tactical positioning. Buildings snap to a grid with center-anchored placement, multi-cell footprints and real-time green/red validity feedback, so placing a tower always feels precise.",
          "This was my biggest project — the one where I moved from writing scripts to designing systems: a pathfinding service shared by every unit, an AI that reacts through a decentralized alert system, and pools that keep projectiles allocation-free."
        ],
        "built": [
          { "title": "Building-placement pipeline", "text": "Menu → Placement → Confirm → Construction, with center-anchored grid snapping, multi-cell highlights and real-time validity feedback." },
          { "title": "Custom A* pathfinding", "text": "Node, GridSystem and Pathfinder classes on a Tilemap grid, shared across enemy and worker units — plus a unit-separation system that prevents stacking." },
          { "title": "Enemy AI state machine", "text": "Idle / Moving / Attacking states with timer-based detection and a decentralized alert system, so any unit can trigger a colony-wide attack response." },
          { "title": "Object pooling", "text": "Projectiles and worker units are pooled to cut runtime allocations, with edge cases handled: collision-triggered release and double-release guards." },
          { "title": "PlayFab backend", "text": "Guest login, Google Sign-In and a persistent random-username generator for cross-session player identity." },
          { "title": "Supporting systems", "text": "Resource-gated gold mining with coroutine-driven progress and cooldown UI, an audio mixer with persisted volume, and a settings menu for resolution, V-Sync and brightness." },
          { "title": "Camera controls", "text": "WASD movement, right-click drag and scroll zoom — plus touch support with pan and pinch-to-zoom." }
        ],
        "gallery": [
          { "src": "assets/img/hvo-pathfinding.svg", "alt": "Diagram of A* pathfinding on a 12 by 7 tile grid showing the open frontier, closed set, walls and the final 14-node path", "caption": "How the shared A* service searches the Tilemap", "wide": true },
          { "src": "assets/img/hvo-placement.svg", "alt": "Diagram of the building placement pipeline showing a valid 2 by 2 tower footprint and a blocked placement over a rock and tree", "caption": "Building placement: snap, validate live, confirm", "wide": true }
        ],
        "diagramNote": "System diagrams redrawn for this portfolio from the project's described architecture.",
        "tech": ["Unity (2D)", "C#", "Tilemap", "A* pathfinding", "Object pooling", "State machines", "PlayFab", "TextMeshPro", "Audio mixer", "ScriptableObjects"],
        "controls": [
          { "key": "WASD", "action": "Move camera" },
          { "key": "Right-drag", "action": "Pan" },
          { "key": "Scroll / pinch", "action": "Zoom" },
          { "key": "Left-click", "action": "Place building" }
        ],
        "links": [
          { "label": "Source on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs", "primary": true },
          { "label": "More repositories", "url": "https://github.com/Shubhammaurya45?tab=repositories" }
        ]
      }
    }
  ],

  "devLog": [
    {
      "id": "log-2026-12-31-portfolio",
      "date": "2026-12-31",
      "type": "release",
      "project": "Portfolio",
      "title": "Portfolio v2.0 built — a portfolio you can play",
      "body": "Rebuilt my portfolio from scratch as a retro arcade quest log: a playable canvas mini-game called DEV RUNNER, filterable project dossiers, a live dev log (add an entry and export it as data.js to publish it), and a character-sheet loadout. No templates, no frameworks — hand-written HTML, CSS and JavaScript.",
      "refs": []
    },
    {
      "id": "log-2026-12-30-temple-quest",
      "date": "2026-12-30",
      "type": "release",
      "project": "Temple Quest",
      "title": "Temple Quest — full project pushed to GitHub",
      "body": "Pushed the complete Unity 6 project, configured Git LFS for the large binary assets, fixed the UI texture import settings, and wrote the README. The repo is marked in development; a playable Windows build is already up on itch.io.",
      "refs": [
        { "label": "Temple_Quest on GitHub", "url": "https://github.com/Shubhammaurya45/Temple_Quest" },
        { "label": "Playable build on itch.io", "url": "https://shubhammaurya45.itch.io/temple-quest" }
      ]
    },
    {
      "id": "log-2026-12-28-farmland",
      "date": "2026-12-28",
      "type": "feature",
      "project": "My Farmland",
      "title": "Farmland — optimization pass, README and Android download",
      "body": "Went through My Farmland with an optimization pass aimed at low-end phones, then wrote the README and put the Android build up as a free itch.io download.",
      "refs": [
        { "label": "Farmland on GitHub", "url": "https://github.com/Shubhammaurya45/Farmland" },
        { "label": "My Farmland on itch.io", "url": "https://shubhammaurya45.itch.io/myfarmland" }
      ]
    },
    {
      "id": "log-2026-12-27-farmland-proto",
      "date": "2026-12-27",
      "type": "release",
      "project": "My Farmland",
      "title": "My Farmland prototype committed — v0.1.0 loop is playable",
      "body": "The first playable slice of My Farmland landed: crops, fruit trees, a market, save data and chunk-by-chunk land unlocking — the full farm → sell → unlock loop running in a Unity 6 URP Android build.",
      "refs": [
        { "label": "Farmland on GitHub", "url": "https://github.com/Shubhammaurya45/Farmland" }
      ]
    },
    {
      "id": "log-2026-07-30-mining",
      "date": "2026-07-30",
      "type": "feature",
      "project": "Human vs Orcs",
      "title": "Mining system merged + object pooling improvements",
      "body": "Merged the resource-gated gold mining system into the main branch and improved object pooling for worker units and projectiles.",
      "refs": [
        { "label": "Humans_VS_Orcs on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs" }
      ]
    },
    {
      "id": "log-2026-07-27-tree-chop",
      "date": "2026-07-27",
      "type": "feature",
      "project": "Human vs Orcs",
      "title": "Tree chopping system added",
      "body": "Workers can now chop trees for resources — the second resource loop alongside gold mining, wired into the existing worker task and alert systems.",
      "refs": [
        { "label": "Humans_VS_Orcs on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs" }
      ]
    },
    {
      "id": "log-2026-06-15-attack",
      "date": "2026-06-15",
      "type": "feature",
      "project": "Human vs Orcs",
      "title": "Attack system for humanoid units",
      "body": "Gave humanoid units a proper attack state: timer-based detection, moving into range, attacking, and re-entering the idle/seek loop — the core of the Idle / Moving / Attacking AI state machine.",
      "refs": [
        { "label": "Humans_VS_Orcs on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs" }
      ]
    },
    {
      "id": "log-2026-06-13-repo",
      "date": "2026-06-13",
      "type": "release",
      "project": "Human vs Orcs",
      "title": "Human vs Orcs repository created — project kickoff",
      "body": "First commit on the project that became my systems playground: generated the Unity project and started planning the Tilemap grid, A* pathfinding service and building-placement flow.",
      "refs": [
        { "label": "Humans_VS_Orcs on GitHub", "url": "https://github.com/Shubhammaurya45/Humans_VS_Orcs" }
      ]
    }
  ]
};
