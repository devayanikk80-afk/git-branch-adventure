/* ==========================================================================
   Choose Your Own Adventure Story Via Git Branches — Interactive Logic
   Pure vanilla JavaScript (zero dependencies; works offline via file:// and
   when hosted on GitHub Pages).
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. Branch & Story Dataset (faithful to the real git-branch-adventure repo)
  // ------------------------------------------------------------------------
  const BRANCH_COLORS = {
    main: {
      accent: "#059669",
      soft: "#ecfdf5",
      border: "#a7f3d0",
      dark: "#047857",
    },
    "choice-usb": {
      accent: "#4f46e5",
      soft: "#eef2ff",
      border: "#c7d2fe",
      dark: "#4338ca",
    },
    "choice-window": {
      accent: "#d97706",
      soft: "#fffbeb",
      border: "#fde68a",
      dark: "#b45309",
    },
    "choice-conflict": {
      accent: "#e11d48",
      soft: "#fff1f2",
      border: "#fecdd3",
      dark: "#be123c",
    },
  };

  const STORY_NODES = [
    {
      id: "main",
      stepLabel: "Start · Ch. 1",
      branch: "main",
      colorKey: "main",
      cardTitle: "The Locked Lab",
      cardDesc: "Opening scene on main with two mysterious exits waiting.",
      author: "Devayani K Kajoor",
      role: "Repo Owner",
      file: "story.md",
      commit: "42ae035",
      prLabel: "Initial commit",
      kicker: "Chapter 1 · Opening Scene (main branch)",
      heading: "The Locked Lab",
      proseParagraphs: [
        "You find a glowing USB drive on the desk and a half-open window. What do you do?",
      ],
      rawMarkdown: [
        "# Chapter 1: The Locked Lab",
        "You find a glowing USB drive on the desk and a half-open window. what do you do?",
      ].join("\n"),
      contextNote:
        "This opening commit establishes the shared baseline on main. Every collaborator branches off from commit 42ae035 so they can write their own storyline safely in parallel.",
      takeaway:
        "Keeping main stable as the baseline lets teammates experiment freely on feature branches without overwriting Chapter 1.",
      commandsSubtitle: "Initializing the repo and committing Chapter 1 on main",
      commands: [
        { comment: "Initialize the repository locally" },
        { cmd: "git init" },
        { cmd: "git branch -M main" },
        { comment: "Stage and commit the opening scene" },
        { cmd: "git add story.md" },
        { cmd: 'git commit -m "Add Chapter 1 opening scene"' },
        { comment: "Connect to GitHub and push main" },
        { cmd: "git remote add origin https://github.com/devayanikk80-afk/git-branch-adventure.git" },
        { cmd: "git push -u origin main" },
      ],
      snapshot: {
        Commit: "42ae035 — Add Chapter 1 opening scene",
        Author: "Devayani K Kajoor",
        Branch: "main (baseline)",
        File: "story.md (2 lines added)",
        Status: "Clean starting point for all branches",
      },
      activeEdges: ["e-init"],
      activeNodes: ["42ae035"],
    },
    {
      id: "choice-usb",
      stepLabel: "Path A · PR #1",
      branch: "choice-usb",
      colorKey: "choice-usb",
      cardTitle: "Plug in the USB Drive",
      cardDesc: "Inspect the glowing drive on the lab terminal (choice1.md).",
      author: "Apoorva S",
      role: "Contributor",
      file: "choice1.md",
      commit: "938e6b4",
      prLabel: "PR #1 → 9552f24",
      kicker: "Parallel Branch · choice-usb",
      heading: "Choice 1: Plug in the USB Drive",
      proseParagraphs: [
        "The screen flashes a secret admin password and unlocks the exit!",
      ],
      rawMarkdown: [
        "# choice 1:plug in the USB Drive",
        "the screen flashes a secret admin password and unlocks the exit!",
      ].join("\n"),
      contextNote:
        "Apoorva created a brand-new file (choice1.md) on the choice-usb branch. Because nobody else modified choice1.md on main, GitHub merged Pull Request #1 cleanly with zero conflicts.",
      takeaway:
        "Adding a separate file on a feature branch produces a clean, automatic merge when opened as a Pull Request.",
      commandsSubtitle: "Creating, pushing, and merging choice-usb via PR #1",
      commands: [
        { comment: "Clone the repo and create a new branch" },
        { cmd: "git clone https://github.com/devayanikk80-afk/git-branch-adventure.git" },
        { cmd: "git checkout -b choice-usb" },
        { comment: "Add choice1.md and commit the USB storyline" },
        { cmd: "git add choice1.md" },
        { cmd: 'git commit -m "add USB drive storyline branch"' },
        { comment: "Push the branch to GitHub for review" },
        { cmd: "git push -u origin choice-usb" },
        { comment: "After PR #1 is merged, sync local main" },
        { cmd: "git checkout main && git pull origin main" },
      ],
      snapshot: {
        Commit: "938e6b4 — add USB drive storyline branch",
        Author: "Apoorva S",
        Branch: "choice-usb → merged via PR #1 (9552f24)",
        File: "choice1.md (new file)",
        Status: "Auto-merged cleanly (no conflict)",
      },
      activeEdges: ["e-usb-out", "e-usb-in"],
      activeNodes: ["42ae035", "938e6b4", "9552f24"],
    },
    {
      id: "choice-window",
      stepLabel: "Path B · PR #2",
      branch: "choice-window",
      colorKey: "choice-window",
      cardTitle: "Climb Out the Window",
      cardDesc: "Slip past the lock onto the campus lawn (choice2.md).",
      author: "Deepthi HM",
      role: "Contributor",
      file: "choice2.md",
      commit: "c86a679",
      prLabel: "PR #2 → 728f55f",
      kicker: "Parallel Branch · choice-window",
      heading: "Choice 2: Climb Out the Window",
      proseParagraphs: [
        "You land safely on the campus lawn and spot the guard running inside.",
      ],
      rawMarkdown: [
        "# Choice 2: Climb Out the Window",
        "You land safely on the campus lawn and spot the guard running inside.",
      ].join("\n"),
      contextNote:
        "Even though Deepthi branched off from the exact same Chapter 1 commit (42ae035) as Apoorva, her branch added choice2.md—so PR #2 also merged smoothly into main right after PR #1.",
      takeaway:
        "Multiple contributors can branch off the same commit simultaneously and merge in sequence without blocking each other.",
      commandsSubtitle: "Creating, pushing, and merging choice-window via PR #2",
      commands: [
        { comment: "Start a separate branch from main" },
        { cmd: "git checkout -b choice-window" },
        { comment: "Stage and commit choice2.md" },
        { cmd: "git add choice2.md" },
        { cmd: 'git commit -m "Add window escape storyline branch"' },
        { comment: "Publish branch to GitHub" },
        { cmd: "git push -u origin choice-window" },
        { comment: "Merged into main via Pull Request #2 (728f55f)" },
        { cmd: "git checkout main && git pull origin main" },
      ],
      snapshot: {
        Commit: "c86a679 — Add window escape storyline branch",
        Author: "Deepthi HM",
        Branch: "choice-window → merged via PR #2 (728f55f)",
        File: "choice2.md (new file)",
        Status: "Auto-merged cleanly (no conflict)",
      },
      activeEdges: ["e-win-out", "e-win-in"],
      activeNodes: ["42ae035", "c86a679", "728f55f"],
    },
    {
      id: "choice-conflict",
      stepLabel: "Path C · Conflict",
      branch: "choice-conflict",
      colorKey: "choice-conflict",
      cardTitle: "The Secret Elevator",
      cardDesc: "Clashes on line 2 of story.md — toggle conflict simulation!",
      author: "Bhavya",
      role: "Contributor",
      file: "story.md (line 2)",
      commit: "a6bb66f",
      prLabel: "PR #3 → dcd5627",
      kicker: "Merge Conflict Demo · choice-conflict",
      heading: "Bhavya Path: Secret Elevator (Merge Conflict)",
      proseParagraphs: [
        "Bhavya path: You find a secret elevator behind the bookshelf.",
      ],
      rawMarkdown: [
        "# Chapter 1: The Locked Lab",
        "Bhavya path: You find a secret elevator behind the bookshelf.",
      ].join("\n"),
      contextNote:
        "Unlike choice1.md and choice2.md, Bhavya edited line 2 of story.md while main was also edited on line 2 (commit 0bc4be2). Git paused the merge so a human could decide which storyline to keep—or preserve both.",
      takeaway:
        "Merge conflicts aren't errors—they are Git's safety guardrail preventing silent data loss when two branches edit the exact same line.",
      hasConflictSimulator: true,
      commandsSubtitle: "Triggering, inspecting, and resolving the story.md conflict",
      commands: [
        { comment: "Bhavya edits line 2 of story.md on her branch" },
        { cmd: "git checkout -b choice-conflict" },
        { cmd: "git add story.md" },
        { cmd: 'git commit -m "Add Bhavya conflicting storyline"' },
        { cmd: "git push -u origin choice-conflict" },
        { comment: "Attempt merge after main (0bc4be2) also edited line 2" },
        { cmd: "git checkout main" },
        { cmd: "git merge choice-conflict" },
        { comment: "CONFLICT (content): Merge conflict in story.md" },
        { comment: "Edit story.md to remove markers and keep both lines" },
        { cmd: "git add story.md" },
        { cmd: 'git commit -m "Merge branch \'main\' into choice-conflict"' },
      ],
      snapshot: {
        Commit: "a6bb66f vs 0bc4be2 → resolved at dcd5627",
        Author: "Bhavya & Devayani K Kajoor",
        Branch: "choice-conflict ↔ main",
        File: "story.md (line 2 clash)",
        Status: "Resolved by keeping both endings",
      },
      activeEdges: ["e-conf-out", "e-conf-clash", "e-conf-in"],
      activeNodes: ["42ae035", "a6bb66f", "0bc4be2", "dcd5627", "7feb632"],
    },
    {
      id: "main-final",
      stepLabel: "Ending · HEAD",
      branch: "main",
      colorKey: "main",
      cardTitle: "Final Merged Ending",
      cardDesc: "All 3 PRs unified cleanly into HEAD on main (7feb632).",
      author: "All 4 Collaborators",
      role: "Merged main",
      file: "story.md + choice1.md + choice2.md",
      commit: "7feb632",
      prLabel: "PR #3 · HEAD",
      kicker: "Final Timeline · main (HEAD · commit 7feb632)",
      heading: "All Story Timelines Converge on main",
      proseParagraphs: [
        "Bhavya path: You find a secret elevator behind the bookshelf.",
        "You wait calmly until morning and win the hackathon",
      ],
      rawMarkdown: [
        "# Chapter 1: The Locked Lab",
        "",
        "Bhavya path: You find a secret elevator behind the bookshelf.",
        "",
        "You wait calmly until morning and win the hackathon",
      ].join("\n"),
      contextNote:
        "After resolving the line-2 conflict and merging Pull Request #3 (commit 7feb632), the main branch now contains every teammate's contribution—with a complete, auditable history of who wrote each path.",
      takeaway:
        "Run git log --oneline --graph --all to see the complete story map: three parallel branches diverging from Chapter 1 and converging back into main.",
      hasMergedOverview: true,
      commandsSubtitle: "Pulling final main and inspecting the full commit graph",
      commands: [
        { comment: "Switch back to main and pull PR #3 merge" },
        { cmd: "git checkout main" },
        { cmd: "git pull origin main" },
        { comment: "Inspect the visual branch history in Git Bash" },
        { cmd: "git log --oneline --graph --all" },
        { comment: "Expected HEAD commit at the top:" },
        { comment: "*   7feb632 Merge pull request #3 (choice-conflict)" },
        { comment: "|\\  dcd5627 Merge branch 'main' into choice-conflict" },
        { comment: "* | 0bc4be2 Update story.md" },
      ],
      snapshot: {
        Commit: "7feb632 (HEAD → main, origin/main)",
        Author: "Merged by Devayani K Kajoor",
        "PRs Merged": "#1 choice-usb, #2 choice-window, #3 choice-conflict",
        "Story Files": "story.md, choice1.md, choice2.md",
        Status: "Working tree clean & up to date",
      },
      activeEdges: [
        "e-main-1",
        "e-main-2",
        "e-main-3",
        "e-main-4",
        "e-usb-out",
        "e-usb-in",
        "e-win-out",
        "e-win-in",
        "e-conf-out",
        "e-conf-base",
        "e-conf-clash",
        "e-conf-in",
      ],
      activeNodes: [
        "42ae035",
        "938e6b4",
        "9552f24",
        "c86a679",
        "728f55f",
        "a6bb66f",
        "0bc4be2",
        "dcd5627",
        "7feb632",
      ],
    },
  ];

  // Merged story files overview (exact content from repository files)
  const MERGED_FILES = [
    {
      name: "story.md",
      color: BRANCH_COLORS["choice-conflict"].accent,
      snippet:
        "Bhavya path: You find a secret elevator behind the bookshelf. You wait calmly until morning and win the hackathon.",
      owner: "Devayani & Bhavya · main + choice-conflict",
    },
    {
      name: "choice1.md",
      color: BRANCH_COLORS["choice-usb"].accent,
      snippet:
        "the screen flashes a secret admin password and unlocks the exit!",
      owner: "Apoorva S · choice-usb (PR #1)",
    },
    {
      name: "choice2.md",
      color: BRANCH_COLORS["choice-window"].accent,
      snippet:
        "You land safely on the campus lawn and spot the guard running inside.",
      owner: "Deepthi HM · choice-window (PR #2)",
    },
  ];

  // Git Bash Command Reference entries (9 requested commands)
  const GIT_REFERENCE = [
    {
      command: "git init",
      category: "Setup",
      desc: "Creates a new local Git repository inside the current project folder.",
    },
    {
      command: "git clone <repo-url>",
      category: "Setup",
      desc: "Downloads a complete copy of a remote GitHub repository to your computer.",
    },
    {
      command: "git checkout -b <branch>",
      category: "Branching",
      desc: "Creates a brand-new branch and immediately switches onto it.",
    },
    {
      command: "git add <file>",
      category: "Snapshot",
      desc: "Stages your edited file so Git includes it in the next commit.",
    },
    {
      command: 'git commit -m "message"',
      category: "Snapshot",
      desc: "Saves staged changes as a permanent checkpoint with a short note.",
    },
    {
      command: "git push -u origin <branch>",
      category: "Sync",
      desc: "Uploads your local branch and commits to GitHub for review or backup.",
    },
    {
      command: "git pull origin main",
      category: "Sync",
      desc: "Fetches the latest commits from GitHub and merges them into your local branch.",
    },
    {
      command: "git merge <branch>",
      category: "Branching",
      desc: "Combines another branch's commits into your currently checked-out branch.",
    },
    {
      command: "git log --oneline --graph --all",
      category: "History",
      desc: "Prints a compact visual ASCII branch graph of every commit across all branches.",
    },
  ];

  // ------------------------------------------------------------------------
  // 2. SVG Git Branch Graph Coordinates & Topology
  // ------------------------------------------------------------------------
  const GRAPH_LANES = [
    { key: "choice-window", label: "choice-window", y: 50, color: BRANCH_COLORS["choice-window"].accent },
    { key: "choice-usb", label: "choice-usb", y: 102, color: BRANCH_COLORS["choice-usb"].accent },
    { key: "main", label: "main", y: 154, color: BRANCH_COLORS.main.accent },
    { key: "choice-conflict", label: "choice-conflict", y: 206, color: BRANCH_COLORS["choice-conflict"].accent },
  ];

  const GRAPH_EDGES = [
    // Main trunk
    { id: "e-main-1", d: "M 162 154 L 415 154", color: BRANCH_COLORS.main.accent },
    { id: "e-main-2", d: "M 415 154 L 585 154", color: BRANCH_COLORS.main.accent },
    { id: "e-main-3", d: "M 585 154 L 680 154", color: BRANCH_COLORS.main.accent },
    { id: "e-main-4", d: "M 680 154 L 870 154", color: BRANCH_COLORS.main.accent },

    // choice-usb fork & PR #1 merge
    { id: "e-usb-out", d: "M 162 154 C 205 154, 212 102, 255 102 L 305 102", color: BRANCH_COLORS["choice-usb"].accent },
    { id: "e-usb-in", d: "M 305 102 L 350 102 C 382 102, 382 154, 415 154", color: BRANCH_COLORS["choice-usb"].accent },

    // choice-window fork & PR #2 merge (rises early above choice-usb so lines stay distinct)
    { id: "e-win-out", d: "M 162 154 C 194 154, 194 50, 245 50 L 475 50", color: BRANCH_COLORS["choice-window"].accent },
    { id: "e-win-in", d: "M 475 50 L 520 50 C 552 50, 552 154, 585 154", color: BRANCH_COLORS["choice-window"].accent },

    // choice-conflict fork, line-2 clash merge from main, and PR #3 merge back to main
    { id: "e-conf-out", d: "M 162 154 C 208 154, 222 206, 270 206 L 525 206", color: BRANCH_COLORS["choice-conflict"].accent },
    { id: "e-conf-clash", d: "M 680 154 C 714 154, 722 206, 760 206", color: BRANCH_COLORS["choice-conflict"].accent, dashed: true },
    { id: "e-conf-base", d: "M 525 206 L 760 206", color: BRANCH_COLORS["choice-conflict"].accent },
    { id: "e-conf-in", d: "M 760 206 L 802 206 C 836 206, 836 154, 870 154", color: BRANCH_COLORS["choice-conflict"].accent },
  ];

  const GRAPH_NODES = [
    {
      id: "42ae035",
      x: 162,
      y: 154,
      color: BRANCH_COLORS.main.accent,
      hash: "42ae035",
      note: "Ch. 1 Start",
      labelPos: "below",
      targetBranch: "main",
      title: "42ae035 — Add Chapter 1 opening scene (main)",
    },
    {
      id: "938e6b4",
      x: 305,
      y: 102,
      color: BRANCH_COLORS["choice-usb"].accent,
      hash: "938e6b4",
      note: "choice1.md",
      labelPos: "above",
      targetBranch: "choice-usb",
      title: "938e6b4 — add USB drive storyline branch (Apoorva S)",
    },
    {
      id: "9552f24",
      x: 415,
      y: 154,
      color: BRANCH_COLORS.main.accent,
      hash: "9552f24",
      note: "Merge PR #1",
      labelPos: "below",
      targetBranch: "choice-usb",
      title: "9552f24 — Merge pull request #1 from choice-usb",
    },
    {
      id: "c86a679",
      x: 475,
      y: 50,
      color: BRANCH_COLORS["choice-window"].accent,
      hash: "c86a679",
      note: "choice2.md",
      labelPos: "above",
      targetBranch: "choice-window",
      title: "c86a679 — Add window escape storyline branch (Deepthi HM)",
    },
    {
      id: "728f55f",
      x: 585,
      y: 154,
      color: BRANCH_COLORS.main.accent,
      hash: "728f55f",
      note: "Merge PR #2",
      labelPos: "below",
      targetBranch: "choice-window",
      title: "728f55f — Merge pull request #2 from choice-window",
    },
    {
      id: "a6bb66f",
      x: 525,
      y: 206,
      color: BRANCH_COLORS["choice-conflict"].accent,
      hash: "a6bb66f",
      note: "Bhavya L2",
      labelPos: "below",
      targetBranch: "choice-conflict",
      title: "a6bb66f — Add Bhavya conflicting storyline (choice-conflict)",
    },
    {
      id: "0bc4be2",
      x: 680,
      y: 154,
      color: BRANCH_COLORS.main.accent,
      hash: "0bc4be2",
      note: "Edit story L2",
      labelPos: "above",
      targetBranch: "choice-conflict",
      title: "0bc4be2 — Update story.md on main (causes line 2 conflict)",
    },
    {
      id: "dcd5627",
      x: 760,
      y: 206,
      color: BRANCH_COLORS["choice-conflict"].accent,
      hash: "dcd5627",
      note: "Resolved",
      labelPos: "below",
      targetBranch: "choice-conflict",
      title: "dcd5627 — Merge branch 'main' into choice-conflict (conflict resolved)",
    },
    {
      id: "7feb632",
      x: 870,
      y: 154,
      color: BRANCH_COLORS.main.accent,
      hash: "7feb632",
      note: "HEAD · PR #3",
      labelPos: "above",
      targetBranch: "main-final",
      title: "7feb632 — Merge pull request #3 from choice-conflict (HEAD)",
    },
  ];

  // ------------------------------------------------------------------------
  // 3. UI State & DOM Elements
  // ------------------------------------------------------------------------
  const state = {
    activeNodeId: "main",
    viewMode: "rendered", // 'rendered' | 'markdown'
    conflictResolved: false,
  };

  const dom = {
    svg: document.getElementById("git-graph"),
    decisionGrid: document.getElementById("decision-grid"),
    collabPills: Array.from(document.querySelectorAll(".collab-pill")),
    prevBtn: document.getElementById("prev-step"),
    nextBtn: document.getElementById("next-step"),
    stepCounter: document.getElementById("step-counter"),

    storyPanel: document.getElementById("story-panel"),
    branchBadge: document.getElementById("active-branch-badge"),
    fileChip: document.getElementById("active-file-chip"),
    commitChip: document.getElementById("active-commit-chip"),
    viewRenderedBtn: document.getElementById("view-rendered-btn"),
    viewMarkdownBtn: document.getElementById("view-markdown-btn"),
    storyBody: document.getElementById("story-body"),

    conflictSim: document.getElementById("conflict-simulator"),
    conflictBtnBefore: document.getElementById("conflict-btn-before"),
    conflictBtnAfter: document.getElementById("conflict-btn-after"),
    conflictDiffBox: document.getElementById("conflict-diff-box"),
    conflictCaption: document.getElementById("conflict-caption"),

    mergedOverview: document.getElementById("merged-files-overview"),
    mergedFilesGrid: document.getElementById("merged-files-grid"),
    takeawayText: document.getElementById("takeaway-text"),

    commandsSubtitle: document.getElementById("commands-subheading"),
    commandsCode: document.getElementById("commands-code"),
    copyCommandsBtn: document.getElementById("copy-commands-btn"),
    snapshotList: document.getElementById("snapshot-list"),

    refToggle: document.getElementById("reference-toggle"),
    refContent: document.getElementById("reference-content"),
    refGrid: document.getElementById("reference-grid"),
  };

  // Helper to create SVG elements cleanly
  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  // Helper to safely escape HTML text
  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  // Helper to copy text with fallback for older/local file contexts
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  // ------------------------------------------------------------------------
  // 4. Render Static Components (SVG Graph, Decision Cards, Merged Grid, Ref)
  // ------------------------------------------------------------------------
  function renderGraph() {
    dom.svg.innerHTML = "";

    const guidesGroup = svgEl("g", { "aria-hidden": "true" });
    const edgesGroup = svgEl("g");
    const nodesGroup = svgEl("g");

    // Draw subtle swimlane guides and left-hand branch labels
    for (const lane of GRAPH_LANES) {
      guidesGroup.appendChild(
        svgEl("line", {
          x1: 128,
          y1: lane.y,
          x2: 928,
          y2: lane.y,
          class: "graph-lane-guide",
        })
      );

      // Small colored pill dot beside lane name
      guidesGroup.appendChild(
        svgEl("circle", {
          cx: 18,
          cy: lane.y,
          r: 4,
          fill: lane.color,
        })
      );

      const label = svgEl("text", {
        x: 28,
        y: lane.y,
        fill: lane.color,
        class: "graph-lane-label",
      });
      label.textContent = lane.label;
      guidesGroup.appendChild(label);
    }

    // Draw branch path curves
    for (const edge of GRAPH_EDGES) {
      const classes = ["graph-edge"];
      if (edge.dashed) classes.push("graph-edge-conflict");
      edgesGroup.appendChild(
        svgEl("path", {
          id: `graph-${edge.id}`,
          d: edge.d,
          stroke: edge.color,
          class: classes.join(" "),
        })
      );
    }

    // Draw clickable commit nodes
    for (const node of GRAPH_NODES) {
      const g = svgEl("g", {
        id: `graph-node-${node.id}`,
        class: "graph-node-group",
        tabindex: "0",
        role: "button",
        "aria-label": node.title,
      });

      const title = svgEl("title");
      title.textContent = node.title;
      g.appendChild(title);

      // Outer halo highlight
      g.appendChild(
        svgEl("circle", {
          cx: node.x,
          cy: node.y,
          r: 15,
          fill: node.color,
          class: "graph-node-halo",
        })
      );

      // Crisp white ring with branch-colored stroke
      g.appendChild(
        svgEl("circle", {
          cx: node.x,
          cy: node.y,
          r: 8,
          stroke: node.color,
          class: "graph-node-ring",
        })
      );

      // Inner dot for HEAD / merge commits
      if (node.id === "7feb632" || node.id === "9552f24" || node.id === "728f55f" || node.id === "dcd5627") {
        g.appendChild(
          svgEl("circle", {
            cx: node.x,
            cy: node.y,
            r: node.id === "7feb632" ? 3.8 : 2.6,
            fill: node.color,
            class: "graph-node-core",
          })
        );
      }

      // Label placement above or below node for zero overlap
      const isAbove = node.labelPos === "above";
      const hashY = isAbove ? node.y - 24 : node.y + 22;
      const noteY = isAbove ? node.y - 13 : node.y + 33;

      const hashText = svgEl("text", {
        x: node.x,
        y: hashY,
        "text-anchor": "middle",
        class: "graph-commit-hash",
      });
      hashText.textContent = node.hash;
      g.appendChild(hashText);

      const noteText = svgEl("text", {
        x: node.x,
        y: noteY,
        "text-anchor": "middle",
        class: "graph-commit-note",
      });
      noteText.textContent = node.note;
      g.appendChild(noteText);

      g.addEventListener("click", () => selectNode(node.targetBranch));
      g.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectNode(node.targetBranch);
        }
      });

      nodesGroup.appendChild(g);
    }

    dom.svg.append(guidesGroup, edgesGroup, nodesGroup);
  }

  function renderDecisionCards() {
    dom.decisionGrid.innerHTML = "";
    STORY_NODES.forEach((node) => {
      const palette = BRANCH_COLORS[node.colorKey];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "decision-card";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.dataset.nodeId = node.id;
      btn.style.setProperty("--card-accent", palette.accent);
      btn.style.setProperty("--card-soft", palette.soft);
      btn.style.setProperty("--card-border", palette.border);
      btn.style.setProperty("--card-dark", palette.dark);

      btn.innerHTML = `
        <div class="card-top-row">
          <span class="card-step-tag">${escapeHtml(node.stepLabel)}</span>
          <span class="card-branch-tag">${escapeHtml(node.branch)}</span>
        </div>
        <h3 class="card-title">${escapeHtml(node.cardTitle)}</h3>
        <p class="card-desc">${escapeHtml(node.cardDesc)}</p>
        <span class="card-author">${escapeHtml(node.author)}</span>
      `;

      btn.addEventListener("click", () => selectNode(node.id));
      dom.decisionGrid.appendChild(btn);
    });
  }

  function renderMergedOverview() {
    dom.mergedFilesGrid.innerHTML = MERGED_FILES.map(
      (f) => `
        <div class="merged-file-card" style="--file-accent: ${f.color}">
          <div class="merged-file-name">${escapeHtml(f.name)}</div>
          <p class="merged-file-snippet">“${escapeHtml(f.snippet)}”</p>
          <p class="merged-file-owner">${escapeHtml(f.owner)}</p>
        </div>
      `
    ).join("");
  }

  function renderReferenceGrid() {
    dom.refGrid.innerHTML = "";
    GIT_REFERENCE.forEach((item) => {
      const card = document.createElement("div");
      card.className = "ref-card";
      card.innerHTML = `
        <div class="ref-card-top">
          <span class="ref-category">${escapeHtml(item.category)}</span>
          <button type="button" class="ref-copy-mini" aria-label="Copy ${escapeHtml(item.command)}">Copy</button>
        </div>
        <div class="ref-command">${escapeHtml(item.command)}</div>
        <p class="ref-desc">${escapeHtml(item.desc)}</p>
      `;

      const copyBtn = card.querySelector(".ref-copy-mini");
      copyBtn.addEventListener("click", async () => {
        const ok = await copyText(item.command);
        if (ok) {
          copyBtn.textContent = "Copied";
          copyBtn.classList.add("is-copied");
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("is-copied");
          }, 1400);
        }
      });

      dom.refGrid.appendChild(card);
    });
  }

  // ------------------------------------------------------------------------
  // 5. Conflict Simulator Diff Renderer
  // ------------------------------------------------------------------------
  function renderConflictSimulator() {
    const isResolved = state.conflictResolved;

    dom.conflictBtnBefore.classList.toggle("is-active", !isResolved);
    dom.conflictBtnBefore.setAttribute("aria-pressed", String(!isResolved));
    dom.conflictBtnAfter.classList.toggle("is-active", isResolved);
    dom.conflictBtnAfter.setAttribute("aria-pressed", String(isResolved));

    if (!isResolved) {
      dom.conflictDiffBox.innerHTML = [
        `<div class="diff-line"><span class="diff-ln">1</span><span># Chapter 1: The Locked Lab</span></div>`,
        `<div class="diff-line diff-marker-head"><span class="diff-ln">2</span><span>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</span></div>`,
        `<div class="diff-line diff-content-head"><span class="diff-ln">3</span><span>You wait calmly until morning and win the hackathon</span></div>`,
        `<div class="diff-line diff-marker-sep"><span class="diff-ln">4</span><span>=======</span></div>`,
        `<div class="diff-line diff-content-incoming"><span class="diff-ln">5</span><span>Bhavya path: You find a secret elevator behind the bookshelf.</span></div>`,
        `<div class="diff-line diff-marker-incoming"><span class="diff-ln">6</span><span>&gt;&gt;&gt;&gt;&gt;&gt;&gt; choice-conflict</span></div>`,
      ].join("");

      dom.conflictCaption.innerHTML =
        "<strong>Conflict paused on line 2 of <code>story.md</code>:</strong> <code>HEAD</code> (<code>main</code> commit <code>0bc4be2</code>) and <code>choice-conflict</code> (commit <code>a6bb66f</code>) both rewrote line 2. Git adds these markers so you can choose which version to keep—click <strong>Resolved in <code>main</code></strong> to see the fix.";
    } else {
      dom.conflictDiffBox.innerHTML = [
        `<div class="diff-line"><span class="diff-ln">1</span><span># Chapter 1: The Locked Lab</span></div>`,
        `<div class="diff-line"><span class="diff-ln">2</span><span></span></div>`,
        `<div class="diff-line diff-resolved"><span class="diff-ln">3</span><span>Bhavya path: You find a secret elevator behind the bookshelf.</span></div>`,
        `<div class="diff-line"><span class="diff-ln">4</span><span></span></div>`,
        `<div class="diff-line diff-resolved"><span class="diff-ln">5</span><span>You wait calmly until morning and win the hackathon</span></div>`,
      ].join("");

      dom.conflictCaption.innerHTML =
        "<strong>Conflict resolved (commit <code>dcd5627</code> → PR #3 <code>7feb632</code>):</strong> All three conflict markers were removed and <em>both</em> creative endings were preserved cleanly inside <code>story.md</code> on <code>main</code>.";
    }
  }

  // ------------------------------------------------------------------------
  // 6. Active Branch View Updater
  // ------------------------------------------------------------------------
  function updateView(animate = true) {
    const idx = STORY_NODES.findIndex((n) => n.id === state.activeNodeId);
    const node = STORY_NODES[idx] || STORY_NODES[0];
    const palette = BRANCH_COLORS[node.colorKey];

    // Update CSS custom properties for active branch color
    document.documentElement.style.setProperty("--active-color", palette.accent);
    document.documentElement.style.setProperty("--active-soft", palette.soft);
    document.documentElement.style.setProperty("--active-border", palette.border);

    // Update step counter & Prev/Next controls
    dom.stepCounter.textContent = `${idx + 1} / ${STORY_NODES.length}`;
    dom.prevBtn.disabled = idx <= 0;
    dom.nextBtn.disabled = idx >= STORY_NODES.length - 1;

    // Highlight active decision card
    dom.decisionGrid.querySelectorAll(".decision-card").forEach((card) => {
      const isActive = card.dataset.nodeId === node.id;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-selected", String(isActive));
    });

    // Highlight matching collaborator pill in header
    dom.collabPills.forEach((pill) => {
      const pillBranch = pill.dataset.branch;
      const matches =
        pillBranch === node.id || (pillBranch === "main" && node.id === "main-final");
      pill.classList.toggle("is-active", matches);
    });

    // Highlight active SVG graph path & nodes
    const isOverviewAll = node.id === "main-final";
    const activeEdgeIds = new Set(node.activeEdges);
    const activeNodeIds = new Set(node.activeNodes);

    // Include main's connecting base segment when inspecting conflict
    if (node.id === "choice-conflict") {
      activeEdgeIds.add("e-conf-base");
    }

    GRAPH_EDGES.forEach((edge) => {
      const el = document.getElementById(`graph-${edge.id}`);
      if (!el) return;
      const isActive = activeEdgeIds.has(edge.id);
      el.classList.toggle("is-active", isActive);
      el.classList.toggle("is-dimmed", !isOverviewAll && !isActive);
    });

    GRAPH_NODES.forEach((gn) => {
      const el = document.getElementById(`graph-node-${gn.id}`);
      if (!el) return;
      const isActive = activeNodeIds.has(gn.id);
      el.classList.toggle("is-active", isActive && (!isOverviewAll || gn.id === "7feb632"));
      el.classList.toggle("is-dimmed", !isOverviewAll && !isActive);
    });

    // Update story metadata badges
    dom.branchBadge.textContent = node.branch;
    dom.fileChip.textContent = node.file;
    dom.commitChip.textContent = `${node.commit} · ${node.prLabel}`;

    // Update Story View vs Raw Markdown toggle buttons
    dom.viewRenderedBtn.classList.toggle("is-active", state.viewMode === "rendered");
    dom.viewMarkdownBtn.classList.toggle("is-active", state.viewMode === "markdown");

    // Populate story content
    if (state.viewMode === "rendered") {
      const paragraphs = node.proseParagraphs
        .map((p) => `<p class="story-quote">${escapeHtml(p)}</p>`)
        .join("");

      dom.storyBody.innerHTML = `
        <p class="story-kicker">${escapeHtml(node.kicker)}</p>
        <h3 class="story-heading">${escapeHtml(node.heading)}</h3>
        <div class="story-prose-box">${paragraphs}</div>
        <p class="story-context-note">${escapeHtml(node.contextNote)}</p>
      `;
    } else {
      dom.storyBody.innerHTML = `
        <p class="story-kicker">Source file preview · ${escapeHtml(node.file)}</p>
        <h3 class="story-heading">${escapeHtml(node.heading)}</h3>
        <pre class="story-raw-box">${escapeHtml(node.rawMarkdown)}</pre>
        <p class="story-context-note">${escapeHtml(node.contextNote)}</p>
      `;
    }

    // Show/hide Merge Conflict Simulator (choice-conflict only)
    const showConflict = Boolean(node.hasConflictSimulator);
    dom.conflictSim.hidden = !showConflict;
    if (showConflict) {
      renderConflictSimulator();
    }

    // Show/hide Final Merged Files Overview (main-final only)
    dom.mergedOverview.hidden = !node.hasMergedOverview;

    // Update takeaway text
    dom.takeawayText.textContent = node.takeaway;

    // Update Git Commands panel
    dom.commandsSubtitle.textContent = node.commandsSubtitle;
    dom.commandsCode.innerHTML = node.commands
      .map((line) => {
        if (line.comment) {
          return `<span class="code-comment"># ${escapeHtml(line.comment)}</span>`;
        }
        return `<span class="code-prompt">$ </span><span class="code-cmd">${escapeHtml(line.cmd)}</span>`;
      })
      .join("\n");

    // Update snapshot metadata
    dom.snapshotList.innerHTML = Object.entries(node.snapshot)
      .map(
        ([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`
      )
      .join("");

    // Replay gentle fade-in animation
    if (animate) {
      dom.storyBody.classList.remove("is-animating");
      void dom.storyBody.offsetWidth;
      dom.storyBody.classList.add("is-animating");
    }
  }

  function selectNode(nodeId, scrollToDetail = false) {
    if (!STORY_NODES.some((n) => n.id === nodeId)) return;
    state.activeNodeId = nodeId;

    // Reset conflict simulator to "before resolution" whenever user freshly opens it
    if (nodeId === "choice-conflict") {
      state.conflictResolved = false;
    }

    updateView(true);

    if (scrollToDetail) {
      const detailEl = document.getElementById("detail-view");
      if (detailEl) {
        detailEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  // ------------------------------------------------------------------------
  // 7. Wire Up Events & Initialize
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Collaborator pill quick-jumps
    dom.collabPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const target = pill.dataset.branch;
        selectNode(target, true);
      });
    });

    // Prev / Next step buttons
    dom.prevBtn.addEventListener("click", () => {
      const idx = STORY_NODES.findIndex((n) => n.id === state.activeNodeId);
      if (idx > 0) selectNode(STORY_NODES[idx - 1].id);
    });

    dom.nextBtn.addEventListener("click", () => {
      const idx = STORY_NODES.findIndex((n) => n.id === state.activeNodeId);
      if (idx < STORY_NODES.length - 1) selectNode(STORY_NODES[idx + 1].id);
    });

    // Keyboard arrow shortcuts for smooth projector demos
    document.addEventListener("keydown", (ev) => {
      if (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA") return;
      if (ev.key === "ArrowRight") {
        const idx = STORY_NODES.findIndex((n) => n.id === state.activeNodeId);
        if (idx < STORY_NODES.length - 1) selectNode(STORY_NODES[idx + 1].id);
      } else if (ev.key === "ArrowLeft") {
        const idx = STORY_NODES.findIndex((n) => n.id === state.activeNodeId);
        if (idx > 0) selectNode(STORY_NODES[idx - 1].id);
      }
    });

    // Story View vs Raw Markdown toggle
    dom.viewRenderedBtn.addEventListener("click", () => {
      state.viewMode = "rendered";
      updateView(false);
    });
    dom.viewMarkdownBtn.addEventListener("click", () => {
      state.viewMode = "markdown";
      updateView(false);
    });

    // Merge Conflict Simulator toggle
    dom.conflictBtnBefore.addEventListener("click", () => {
      state.conflictResolved = false;
      renderConflictSimulator();
    });
    dom.conflictBtnAfter.addEventListener("click", () => {
      state.conflictResolved = true;
      renderConflictSimulator();
    });

    // Copy active branch commands button
    dom.copyCommandsBtn.addEventListener("click", async () => {
      const node = STORY_NODES.find((n) => n.id === state.activeNodeId);
      if (!node) return;
      const plain = node.commands
        .filter((l) => l.cmd)
        .map((l) => l.cmd)
        .join("\n");
      const ok = await copyText(plain);
      if (ok) {
        dom.copyCommandsBtn.textContent = "Copied!";
        dom.copyCommandsBtn.classList.add("is-copied");
        setTimeout(() => {
          dom.copyCommandsBtn.textContent = "Copy";
          dom.copyCommandsBtn.classList.remove("is-copied");
        }, 1600);
      }
    });

    // Collapsible Git Command Reference drawer
    dom.refToggle.addEventListener("click", () => {
      const expanded = dom.refToggle.getAttribute("aria-expanded") === "true";
      dom.refToggle.setAttribute("aria-expanded", String(!expanded));
      dom.refContent.hidden = expanded;
    });
  }

  // Boot the application
  renderGraph();
  renderDecisionCards();
  renderMergedOverview();
  renderReferenceGrid();
  bindEvents();
  updateView(false);
})();
