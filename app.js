/* =====================================================================
   Bajpai Family Tree — Interactive Chart & Directory Engine
   Pure vanilla JS: custom spouse-aware tree layout, smooth pan/zoom,
   lineage highlighting, search, filters, collapsible branches & drawer.
   ===================================================================== */

(() => {
  "use strict";

  const DATA = window.BAJPAI_FAMILY_DATA;
  const peopleById = new Map(DATA.people.map((p) => [p.id, p]));

  const GEN_ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];
  const GEN_LABELS = [
    "",
    "Patriarch",
    "Sons of RudaRam",
    "Third Generation",
    "Fourth Generation",
    "Fifth Generation"
  ];

  // Layout constants (px in world coordinates)
  const NODE_W = 122;
  const NODE_W_ROOT = 194;
  const NODE_W_GEN2 = 166;
  const SPOUSE_GAP = 30;
  const SIBLING_GAP = 10;
  const SUBTREE_GAP = 20;
  const LEVEL_HEIGHT = 172;
  const TOP_PAD = 64;
  const SIDE_PAD = 56;

  // App state
  const state = {
    view: "tree", // 'tree' | 'directory'
    filter: "all", // 'all' | 'rauti-ram' | 'ramashree' | 'profession' | 'deceased'
    selectedId: null,
    hoveredId: null,
    focusRootId: DATA.meta.patriarchId,
    collapsed: new Set(),
    searchQuery: "",
    activeSearchIdx: -1,
    transform: { x: 0, y: 0, scale: 1 },
    layout: {
      nodes: new Map(), // id -> { x, y, w, h, centerX, topY, bottomY }
      edges: [],
      marriages: [],
      width: 0,
      height: 0,
      genTops: new Map()
    }
  };

  // DOM refs
  const els = {
    treeStage: document.getElementById("tree-stage"),
    treeViewport: document.getElementById("tree-viewport"),
    treeWorld: document.getElementById("tree-world"),
    genBands: document.getElementById("generation-bands"),
    svgConnectors: document.getElementById("tree-connectors"),
    treeNodes: document.getElementById("tree-nodes"),
    directoryView: document.getElementById("directory-view"),
    directoryInner: document.getElementById("directory-inner"),
    viewTreeBtn: document.getElementById("view-tree-btn"),
    viewDirBtn: document.getElementById("view-directory-btn"),
    searchInput: document.getElementById("search-input"),
    searchResults: document.getElementById("search-results"),
    filterPills: Array.from(document.querySelectorAll(".filter-pill")),
    statMembers: document.getElementById("stat-members"),
    statGenerations: document.getElementById("stat-generations"),
    statBranches: document.getElementById("stat-branches"),
    zoomInBtn: document.getElementById("zoom-in-btn"),
    zoomOutBtn: document.getElementById("zoom-out-btn"),
    zoomFitBtn: document.getElementById("zoom-fit-btn"),
    zoomReadout: document.getElementById("zoom-readout"),
    expandAllBtn: document.getElementById("expand-all-btn"),
    collapseGenBtn: document.getElementById("collapse-gen-btn"),
    printBtn: document.getElementById("print-btn"),
    focusBanner: document.getElementById("focus-banner"),
    focusBannerText: document.getElementById("focus-banner-text"),
    focusResetBtn: document.getElementById("focus-reset-btn"),
    drawer: document.getElementById("detail-drawer"),
    drawerEyebrow: document.getElementById("drawer-eyebrow"),
    drawerBody: document.getElementById("drawer-body"),
    drawerClose: document.getElementById("drawer-close"),
    drawerBackdrop: document.getElementById("drawer-backdrop")
  };

  // ── Helper Functions ────────────────────────────────────────────────
  function getInitials(person) {
    if (person.isUnnamed) return person.gender === "F" ? "D" : "?";
    const words = person.name.trim().split(/\s+/);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return words[0].slice(0, 2).toUpperCase();
  }

  function getNodeWidth(person) {
    if (person.id === DATA.meta.patriarchId) return NODE_W_ROOT;
    if (person.generation === 2) return NODE_W_GEN2;
    return NODE_W;
  }

  function estimateNodeHeight(person) {
    let h = 64;
    if (person.id === DATA.meta.patriarchId) h = 84;
    else if (person.generation === 2) h = 76;
    if (person.nickname) h += 15;
    const badgeCount =
      (person.profession ? 1 : 0) +
      (person.location ? 1 : 0) +
      (person.deceased ? 1 : 0) +
      (person.role ? 1 : 0) +
      (person.isCompiler ? 1 : 0) +
      (person.status ? 1 : 0) +
      (person.tag && !person.isCompiler ? 1 : 0);
    if (badgeCount > 0) h += badgeCount > 2 ? 34 : 20;
    return h;
  }

  function getAncestors(id) {
    const chain = [];
    let current = peopleById.get(id);
    if (!current) return chain;
    // If spouse with no parentId, trace via partner
    if (!current.parentId && current.isSpouse && current.spouseId) {
      const partner = peopleById.get(current.spouseId);
      if (partner) {
        return [...getAncestors(partner.id), current];
      }
    }
    const seen = new Set();
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      chain.unshift(current);
      current = current.parentId ? peopleById.get(current.parentId) : null;
    }
    return chain;
  }

  function getDescendantIds(id) {
    const out = [];
    const person = peopleById.get(id);
    if (!person) return out;
    const stack = [...(person.childrenIds || [])];
    const seen = new Set();
    while (stack.length) {
      const cid = stack.shift();
      if (seen.has(cid)) continue;
      seen.add(cid);
      out.push(cid);
      const child = peopleById.get(cid);
      if (child && child.childrenIds) stack.push(...child.childrenIds);
    }
    return out;
  }

  function getParentLabel(person) {
    if (person.isSpouse && person.spouseId) {
      const partner = peopleById.get(person.spouseId);
      return partner ? `Spouse of ${partner.name}` : "Spouse";
    }
    if (!person.parentId) return "Root Patriarch";
    const p1 = peopleById.get(person.parentId);
    const p2 = person.secondParentId ? peopleById.get(person.secondParentId) : null;
    const prefix = person.gender === "F" ? "D/o" : person.gender === "M" ? "S/o" : "Child of";
    if (p1 && p2) return `${prefix} ${p1.name} & ${p2.name}`;
    return p1 ? `${prefix} ${p1.name}` : "";
  }

  function getBranchColor(branch) {
    return (DATA.branches[branch] && DATA.branches[branch].color) || "#9a6c34";
  }

  function matchesFilter(person) {
    switch (state.filter) {
      case "all":
        return true;
      case "rauti-ram":
        return person.branch === "rauti-ram" || person.branch === "root";
      case "ramashree":
        return person.branch === "ramashree" || person.branch === "root";
      case "profession":
        return Boolean(person.profession);
      case "deceased":
        return Boolean(person.deceased);
      default:
        return true;
    }
  }

  function getLineageHighlightSet(id) {
    const ids = new Set();
    if (!id) return ids;
    const person = peopleById.get(id);
    if (!person) return ids;
    getAncestors(id).forEach((p) => {
      ids.add(p.id);
      if (p.secondParentId) ids.add(p.secondParentId);
    });
    if (person.spouseId) ids.add(person.spouseId);
    if (person.secondParentId) ids.add(person.secondParentId);
    (person.childrenIds || []).forEach((cid) => ids.add(cid));
    return ids;
  }

  // ── Tree Layout Engine (Spouse-aware Reingold-style bottom-up) ──────
  function computeLayout(rootId) {
    const nodes = new Map();
    const edges = [];
    const marriages = [];
    const genTops = new Map();
    const unitWidth = new Map();

    const rootPerson = peopleById.get(rootId);
    if (!rootPerson) return;

    function getSpouseIfVisible(person) {
      if (!person.spouseId) return null;
      const spouse = peopleById.get(person.spouseId);
      if (!spouse || spouse.id === rootId) return null;
      // Show spouse beside the bloodline parent
      return person.isSpouse ? null : spouse;
    }

    function measure(id) {
      const person = peopleById.get(id);
      if (!person) return 0;
      const spouse = getSpouseIfVisible(person);
      const selfW = getNodeWidth(person) + (spouse ? SPOUSE_GAP + getNodeWidth(spouse) : 0);

      const isCollapsed = state.collapsed.has(id);
      const visibleChildren = isCollapsed ? [] : (person.childrenIds || []).filter((cid) => peopleById.has(cid));

      if (!visibleChildren.length) {
        unitWidth.set(id, selfW);
        return selfW;
      }

      let childrenTotal = 0;
      visibleChildren.forEach((cid, idx) => {
        childrenTotal += measure(cid);
        if (idx < visibleChildren.length - 1) {
          const child = peopleById.get(cid);
          const next = peopleById.get(visibleChildren[idx + 1]);
          const gap =
            (child && child.childrenIds && child.childrenIds.length && !state.collapsed.has(cid)) ||
            (next && next.childrenIds && next.childrenIds.length && !state.collapsed.has(next.id))
              ? SUBTREE_GAP
              : SIBLING_GAP;
          childrenTotal += gap;
        }
      });

      const total = Math.max(selfW, childrenTotal);
      unitWidth.set(id, total);
      return total;
    }

    function place(id, leftX, depth) {
      const person = peopleById.get(id);
      if (!person) return;
      const spouse = getSpouseIfVisible(person);
      const pW = getNodeWidth(person);
      const pH = estimateNodeHeight(person);
      const sW = spouse ? getNodeWidth(spouse) : 0;
      const sH = spouse ? estimateNodeHeight(spouse) : 0;
      const selfW = pW + (spouse ? SPOUSE_GAP + sW : 0);
      const allocated = unitWidth.get(id) || selfW;

      const y = TOP_PAD + depth * LEVEL_HEIGHT;
      const actualGen = person.generation;
      if (!genTops.has(actualGen)) genTops.set(actualGen, y);

      const unitCenterX = leftX + allocated / 2;
      const groupLeftX = unitCenterX - selfW / 2;

      const pX = groupLeftX;
      nodes.set(person.id, {
        person,
        x: pX,
        y,
        w: pW,
        h: pH,
        centerX: pX + pW / 2,
        topY: y,
        bottomY: y + pH
      });

      let stemX = pX + pW / 2;
      let stemY = y + pH;

      if (spouse) {
        const sX = pX + pW + SPOUSE_GAP;
        const sY = y + (pH - sH) / 2;
        nodes.set(spouse.id, {
          person: spouse,
          x: sX,
          y: sY,
          w: sW,
          h: sH,
          centerX: sX + sW / 2,
          topY: sY,
          bottomY: sY + sH
        });
        const marriageMidX = pX + pW + SPOUSE_GAP / 2;
        const marriageY = y + pH / 2;
        marriages.push({
          fromId: person.id,
          toId: spouse.id,
          x1: pX + pW,
          x2: sX,
          y: marriageY,
          midX: marriageMidX
        });
        stemX = marriageMidX;
        stemY = Math.max(y + pH, sY + sH);
      }

      const isCollapsed = state.collapsed.has(id);
      const visibleChildren = isCollapsed ? [] : (person.childrenIds || []).filter((cid) => peopleById.has(cid));
      if (!visibleChildren.length) return;

      // Center children block within allocated width
      let childrenTotal = 0;
      const gaps = [];
      visibleChildren.forEach((cid, idx) => {
        childrenTotal += unitWidth.get(cid) || NODE_W;
        if (idx < visibleChildren.length - 1) {
          const child = peopleById.get(cid);
          const next = peopleById.get(visibleChildren[idx + 1]);
          const gap =
            (child && child.childrenIds && child.childrenIds.length && !state.collapsed.has(cid)) ||
            (next && next.childrenIds && next.childrenIds.length && !state.collapsed.has(next.id))
              ? SUBTREE_GAP
              : SIBLING_GAP;
          gaps.push(gap);
          childrenTotal += gap;
        }
      });

      let cursorX = unitCenterX - childrenTotal / 2;
      visibleChildren.forEach((cid, idx) => {
        place(cid, cursorX, depth + 1);
        const childLayout = nodes.get(cid);
        const childPerson = peopleById.get(cid);
        if (childLayout && childPerson) {
          edges.push({
            fromId: person.id,
            spouseFromId: spouse ? spouse.id : null,
            toId: cid,
            branch: childPerson.branch,
            x1: stemX,
            y1: spouse ? y + pH / 2 : stemY,
            x2: childLayout.centerX,
            y2: childLayout.topY,
            fromMarriage: Boolean(spouse)
          });
        }
        cursorX += (unitWidth.get(cid) || NODE_W) + (gaps[idx] || 0);
      });
    }

    const totalW = measure(rootId);
    place(rootId, SIDE_PAD, 0);

    // Compute exact bounding height
    let maxBottom = 0;
    nodes.forEach((n) => {
      if (n.bottomY > maxBottom) maxBottom = n.bottomY;
    });

    state.layout = {
      nodes,
      edges,
      marriages,
      genTops,
      width: totalW + SIDE_PAD * 2,
      height: maxBottom + 110
    };
  }

  // ── Rendering: Tree Chart ───────────────────────────────────────────
  function renderTree() {
    computeLayout(state.focusRootId);
    const { nodes, edges, marriages, width, height, genTops } = state.layout;

    els.treeWorld.style.width = `${width}px`;
    els.treeWorld.style.height = `${height}px`;

    // Generation swimlane bands
    els.genBands.innerHTML = "";
    const sortedGens = Array.from(genTops.entries()).sort((a, b) => a[0] - b[0]);
    sortedGens.forEach(([gen, y], idx) => {
      const band = document.createElement("div");
      band.className = "gen-band";
      band.style.top = `${y - 26}px`;
      const nextY = idx < sortedGens.length - 1 ? sortedGens[idx + 1][1] - 26 : height;
      band.style.height = `${Math.max(nextY - (y - 26), 120)}px`;

      const label = document.createElement("span");
      label.className = "gen-band-label";
      label.innerHTML = `Gen ${GEN_ROMAN[gen] || gen} <span class="gen-band-sub">${GEN_LABELS[gen] || ""}</span>`;
      band.appendChild(label);
      els.genBands.appendChild(band);
    });

    // SVG connectors
    els.svgConnectors.setAttribute("width", width);
    els.svgConnectors.setAttribute("height", height);
    els.svgConnectors.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const svgNS = "http://www.w3.org/2000/svg";
    els.svgConnectors.innerHTML = "";

    // Marriage horizontal connectors
    marriages.forEach((m) => {
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", m.x1);
      line.setAttribute("y1", m.y);
      line.setAttribute("x2", m.x2);
      line.setAttribute("y2", m.y);
      line.setAttribute("class", "connector-path is-marriage");
      line.dataset.from = m.fromId;
      line.dataset.to = m.toId;
      els.svgConnectors.appendChild(line);
    });

    // Parent -> Child smooth elbow / bezier paths
    edges.forEach((e) => {
      const path = document.createElementNS(svgNS, "path");
      const midY = e.fromMarriage
        ? e.y1 + (e.y2 - e.y1) * 0.54
        : e.y1 + Math.min(34, (e.y2 - e.y1) * 0.45);
      const d = `M ${e.x1} ${e.y1} C ${e.x1} ${midY}, ${e.x2} ${midY}, ${e.x2} ${e.y2}`;
      path.setAttribute("d", d);
      path.setAttribute("class", `connector-path branch-${e.branch}`);
      path.dataset.from = e.fromId;
      path.dataset.to = e.toId;
      if (e.spouseFromId) path.dataset.spouseFrom = e.spouseFromId;
      els.svgConnectors.appendChild(path);
    });

    // Nodes
    els.treeNodes.innerHTML = "";

    // Small marriage knot badge
    marriages.forEach((m) => {
      const knot = document.createElement("span");
      knot.className = "marriage-badge";
      knot.style.left = `${m.midX}px`;
      knot.style.top = `${m.y}px`;
      knot.textContent = "&";
      knot.title = "Married";
      els.treeNodes.appendChild(knot);
    });

    nodes.forEach((box) => {
      const p = box.person;
      const card = document.createElement("div");
      card.className = `person-node branch-${p.branch}`;
      card.id = `node-${p.id}`;
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute(
        "aria-label",
        `${p.name}${p.nickname ? ` (${p.nickname})` : ""}, Generation ${GEN_ROMAN[p.generation]}`
      );
      card.dataset.id = p.id;

      if (p.id === DATA.meta.patriarchId) card.classList.add("is-root");
      else if (p.generation === 2) card.classList.add("is-gen2");
      if (p.deceased) card.classList.add("is-deceased");
      if (p.isUnnamed) card.classList.add("is-unnamed");
      if (p.isSpouse) card.classList.add("is-spouse");
      if (p.isCompiler) card.classList.add("is-compiler");

      card.style.left = `${box.x}px`;
      card.style.top = `${box.y}px`;
      card.style.width = `${box.w}px`;
      card.style.minHeight = `${box.h}px`;

      // Emblem circle
      const dot = document.createElement("span");
      dot.className = "node-dot";
      dot.textContent = p.deceased ? "†" : getInitials(p);
      dot.setAttribute("aria-hidden", "true");
      card.appendChild(dot);

      // Name
      const nameEl = document.createElement("div");
      nameEl.className = "node-name";
      nameEl.textContent = p.name;
      card.appendChild(nameEl);

      // Nickname line
      if (p.nickname) {
        const sub = document.createElement("div");
        sub.className = "node-sub";
        sub.textContent = p.isUnnamed ? p.nickname : `“${p.nickname}”`;
        card.appendChild(sub);
      }

      // Badges
      const badges = [];
      if (p.tag && !p.isCompiler) badges.push({ text: p.tag, cls: "badge-role" });
      if (p.role) badges.push({ text: p.role, cls: "badge-role" });
      if (p.status) badges.push({ text: p.status, cls: "badge-role" });
      if (p.isCompiler) badges.push({ text: "Compiler", cls: "badge-compiler" });
      if (p.profession) badges.push({ text: p.profession, cls: "badge-profession" });
      if (p.location) badges.push({ text: p.location, cls: "badge-location" });
      if (p.deceased) badges.push({ text: "Late", cls: "badge-deceased" });

      if (badges.length) {
        const wrap = document.createElement("div");
        wrap.className = "node-badges";
        badges.forEach((b) => {
          const span = document.createElement("span");
          span.className = `node-badge ${b.cls}`;
          span.textContent = b.text;
          wrap.appendChild(span);
        });
        card.appendChild(wrap);
      }

      // Collapse toggle if has children
      if (p.childrenIds && p.childrenIds.length && !p.isSpouse) {
        const isCollapsed = state.collapsed.has(p.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "collapse-toggle";
        const hiddenCount = getDescendantIds(p.id).length;
        btn.textContent = isCollapsed ? `+${hiddenCount}` : "−";
        btn.title = isCollapsed
          ? `Expand ${p.name}'s descendants (${hiddenCount})`
          : `Collapse ${p.name}'s descendants`;
        btn.setAttribute("aria-label", btn.title);
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          toggleCollapse(p.id);
        });
        card.appendChild(btn);
      }

      // Interactions
      card.addEventListener("click", (ev) => {
        if (ev.target.closest(".collapse-toggle")) return;
        selectPerson(p.id);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectPerson(p.id);
        }
      });
      card.addEventListener("mouseenter", () => {
        state.hoveredId = p.id;
        applyVisualStates();
      });
      card.addEventListener("mouseleave", () => {
        if (state.hoveredId === p.id) {
          state.hoveredId = null;
          applyVisualStates();
        }
      });

      els.treeNodes.appendChild(card);
    });

    // Focus banner
    if (state.focusRootId !== DATA.meta.patriarchId) {
      const fp = peopleById.get(state.focusRootId);
      els.focusBannerText.textContent = `Viewing branch: ${fp ? fp.name : ""}`;
      els.focusBanner.hidden = false;
    } else {
      els.focusBanner.hidden = true;
    }

    applyVisualStates();
  }

  function applyVisualStates() {
    const activeId = state.hoveredId || state.selectedId;
    const lineageSet = activeId ? getLineageHighlightSet(activeId) : null;
    const hasFilter = state.filter !== "all";

    // Nodes
    els.treeNodes.querySelectorAll(".person-node").forEach((el) => {
      const id = el.dataset.id;
      const person = peopleById.get(id);
      if (!person) return;

      el.classList.toggle("is-selected", id === state.selectedId);
      el.classList.toggle("is-lineage", Boolean(lineageSet && lineageSet.has(id) && id !== state.selectedId));
      el.classList.toggle("is-match", hasFilter && matchesFilter(person));

      let dimmed = false;
      if (lineageSet && !lineageSet.has(id)) dimmed = true;
      else if (!lineageSet && hasFilter && !matchesFilter(person)) dimmed = true;
      el.classList.toggle("is-dimmed", dimmed);
    });

    // Connectors
    els.svgConnectors.querySelectorAll(".connector-path").forEach((line) => {
      const from = line.dataset.from;
      const to = line.dataset.to;
      const spouseFrom = line.dataset.spouseFrom;
      const toPerson = peopleById.get(to);

      let isLineage = false;
      let isDimmed = false;

      if (lineageSet) {
        if (line.classList.contains("is-marriage")) {
          isLineage = lineageSet.has(from) && lineageSet.has(to);
        } else {
          const fromMatched = lineageSet.has(from) || Boolean(spouseFrom && lineageSet.has(spouseFrom));
          isLineage = fromMatched && lineageSet.has(to);
        }
        isDimmed = !isLineage;
      } else if (hasFilter) {
        if (state.filter === "rauti-ram" || state.filter === "ramashree") {
          isDimmed = Boolean(toPerson && toPerson.branch !== state.filter && toPerson.branch !== "root");
        } else {
          isDimmed = true;
        }
      }

      line.classList.toggle("is-lineage", Boolean(isLineage));
      line.classList.toggle("is-dimmed", Boolean(isDimmed));
    });
  }

  // ── Rendering: Directory View ───────────────────────────────────────
  function renderDirectory() {
    els.directoryInner.innerHTML = "";

    const intro = document.createElement("div");
    intro.className = "dir-intro";
    intro.innerHTML = `
      <h2>${DATA.meta.title}</h2>
      <p>Complete generational directory starting from RudaRam Bajpai · Click any member for details and lineage path</p>
    `;
    els.directoryInner.appendChild(intro);

    function buildBranchList(id) {
      const person = peopleById.get(id);
      if (!person) return null;

      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dir-row";
      if (state.filter !== "all" && !matchesFilter(person)) {
        btn.classList.add("is-dimmed");
      }
      btn.addEventListener("click", () => selectPerson(person.id, false));

      const left = document.createElement("div");
      left.className = "dir-row-left";

      const name = document.createElement("span");
      name.className = `dir-name${person.isUnnamed ? " is-unnamed" : ""}`;
      name.textContent = person.name;
      left.appendChild(name);

      if (person.nickname) {
        const nick = document.createElement("span");
        nick.className = "dir-nick";
        nick.textContent = person.isUnnamed ? `(${person.nickname})` : `“${person.nickname}”`;
        left.appendChild(nick);
      }

      // Spouse inline note
      if (person.spouseId && !person.isSpouse) {
        const spouse = peopleById.get(person.spouseId);
        if (spouse) {
          const spBadge = document.createElement("span");
          spBadge.className = "node-badge badge-role";
          spBadge.textContent = `m. ${spouse.name}`;
          left.appendChild(spBadge);
        }
      }

      if (person.tag && !person.isCompiler) {
        const b = document.createElement("span");
        b.className = "node-badge badge-role";
        b.textContent = person.tag;
        left.appendChild(b);
      }
      if (person.status) {
        const b = document.createElement("span");
        b.className = "node-badge badge-role";
        b.textContent = person.status;
        left.appendChild(b);
      }
      if (person.isCompiler) {
        const b = document.createElement("span");
        b.className = "node-badge badge-compiler";
        b.textContent = "Compiler";
        left.appendChild(b);
      }
      if (person.profession) {
        const b = document.createElement("span");
        b.className = "node-badge badge-profession";
        b.textContent = person.profession;
        left.appendChild(b);
      }
      if (person.location) {
        const b = document.createElement("span");
        b.className = "node-badge badge-location";
        b.textContent = person.location;
        left.appendChild(b);
      }
      if (person.deceased) {
        const b = document.createElement("span");
        b.className = "node-badge badge-deceased";
        b.textContent = "† Late";
        left.appendChild(b);
      }

      const gen = document.createElement("span");
      gen.className = "dir-gen";
      gen.textContent = `Gen ${GEN_ROMAN[person.generation] || person.generation}`;

      btn.appendChild(left);
      btn.appendChild(gen);
      li.appendChild(btn);

      if (person.childrenIds && person.childrenIds.length) {
        const ul = document.createElement("ul");
        ul.className = "dir-children";
        person.childrenIds.forEach((cid) => {
          const childEl = buildBranchList(cid);
          if (childEl) ul.appendChild(childEl);
        });
        li.appendChild(ul);
      }

      return li;
    }

    const sections = [
      { id: "rauti-ram", title: "Rauti Ram Bajpai Branch (Elder)", branch: "rauti-ram" },
      { id: "ramashree", title: "Ramashree Bajpai Branch (Younger)", branch: "ramashree" }
    ];

    sections.forEach((sec) => {
      if (state.filter === "rauti-ram" && sec.branch !== "rauti-ram") return;
      if (state.filter === "ramashree" && sec.branch !== "ramashree") return;

      const wrap = document.createElement("div");
      wrap.className = "dir-branch-section";
      const branchIds = [sec.id, ...getDescendantIds(sec.id)];
      const branchIdSet = new Set(branchIds);
      const spouseCount = branchIds.reduce((acc, pid) => {
        const member = peopleById.get(pid);
        if (member && member.spouseId && !member.isSpouse && !branchIdSet.has(member.spouseId)) {
          return acc + 1;
        }
        return acc;
      }, 0);
      const count = branchIds.length + spouseCount;

      const header = document.createElement("div");
      header.className = `dir-branch-heading branch-${sec.branch}`;
      header.innerHTML = `<h3>${sec.title}</h3><span class="dir-count">${count} members</span>`;
      wrap.appendChild(header);

      const ul = document.createElement("ul");
      ul.className = "dir-tree-list";
      const branchRoot = buildBranchList(sec.id);
      if (branchRoot) ul.appendChild(branchRoot);
      wrap.appendChild(ul);

      els.directoryInner.appendChild(wrap);
    });
  }

  // ── Member Detail Drawer ────────────────────────────────────────────
  function selectPerson(id, shouldPan = true) {
    const person = peopleById.get(id);
    if (!person) return;

    state.selectedId = id;
    renderDrawer(person);
    applyVisualStates();

    if (shouldPan && state.view === "tree") {
      ensureNodeVisible(id);
      panToNode(id, Math.max(state.transform.scale, 0.92));
    }
  }

  function closeDrawer() {
    state.selectedId = null;
    els.drawer.hidden = true;
    els.drawerBackdrop.hidden = true;
    applyVisualStates();
  }

  function ensureNodeVisible(id) {
    let cur = peopleById.get(id);
    let expanded = false;
    while (cur && cur.parentId) {
      if (state.collapsed.has(cur.parentId)) {
        state.collapsed.delete(cur.parentId);
        expanded = true;
      }
      cur = peopleById.get(cur.parentId);
    }
    if (expanded) renderTree();
  }

  function renderDrawer(p) {
    els.drawerEyebrow.textContent = `Generation ${GEN_ROMAN[p.generation]} · ${
      p.branch === "root" ? "Patriarch" : DATA.branches[p.branch].label
    }`;

    const ancestors = getAncestors(p.id);
    const parent = p.parentId ? peopleById.get(p.parentId) : null;
    const secondParent = p.secondParentId ? peopleById.get(p.secondParentId) : null;
    const spouse = p.spouseId ? peopleById.get(p.spouseId) : null;
    const children = (p.childrenIds || []).map((cid) => peopleById.get(cid)).filter(Boolean);
    const siblings =
      parent && parent.childrenIds
        ? parent.childrenIds
            .filter((cid) => cid !== p.id)
            .map((cid) => peopleById.get(cid))
            .filter(Boolean)
        : [];

    const badges = [];
    if (p.tag && !p.isCompiler) badges.push(`<span class="node-badge badge-role">${escapeHtml(p.tag)}</span>`);
    if (p.role) badges.push(`<span class="node-badge badge-role">${escapeHtml(p.role)}</span>`);
    if (p.status) badges.push(`<span class="node-badge badge-role">${escapeHtml(p.status)}</span>`);
    if (p.isCompiler) badges.push(`<span class="node-badge badge-compiler">Tree Compiler</span>`);
    if (p.profession) badges.push(`<span class="node-badge badge-profession">${escapeHtml(p.profession)}</span>`);
    if (p.location) badges.push(`<span class="node-badge badge-location">${escapeHtml(p.location)}</span>`);
    if (p.deceased) badges.push(`<span class="node-badge badge-deceased">† Remembered (Deceased)</span>`);

    const details = [];
    details.push(["Generation", `Generation ${GEN_ROMAN[p.generation]} (${GEN_LABELS[p.generation] || ""})`]);
    details.push(["Branch", DATA.branches[p.branch] ? DATA.branches[p.branch].label : "—"]);
    if (p.nickname) details.push([p.isUnnamed ? "Record note" : "Nickname", p.nickname]);
    if (p.location) details.push(["Location", p.location]);
    if (p.profession) details.push(["Profession", p.profession]);
    if (p.status) details.push(["Status", p.status]);
    if (p.gender === "M" || p.gender === "F") {
      details.push(["Gender", p.gender === "M" ? "Male" : "Female"]);
    }
    if (children.length) {
      const totalDesc = getDescendantIds(p.id).length;
      details.push(["Descendants", `${children.length} direct · ${totalDesc} total`]);
    }

    const trailHtml = ancestors
      .map((anc, idx) => {
        const isCurrent = anc.id === p.id;
        return `${idx > 0 ? '<span class="lineage-sep">›</span>' : ""}<button type="button" class="lineage-link${
          isCurrent ? " is-current" : ""
        }" data-jump="${anc.id}" ${isCurrent ? "disabled" : ""}>${escapeHtml(anc.name)}</button>`;
      })
      .join("");

    const makeChips = (list) =>
      `<div class="rel-chip-list">${list
        .map(
          (rel) =>
            `<button type="button" class="rel-chip" data-jump="${rel.id}">
              <span class="rel-chip-dot" style="background:${
                rel.deceased ? "var(--memorial)" : getBranchColor(rel.branch)
              }"></span>
              ${escapeHtml(rel.name)}${rel.nickname ? ` (${escapeHtml(rel.nickname)})` : ""}${rel.deceased ? " †" : ""}
            </button>`
        )
        .join("")}</div>`;

    const parentsList = [parent, secondParent].filter(Boolean);

    els.drawerBody.innerHTML = `
      <div class="drawer-hero">
        <div class="drawer-monogram branch-${p.branch}${p.deceased ? " is-deceased" : ""}">
          ${p.deceased ? "†" : escapeHtml(getInitials(p))}
        </div>
        <div>
          <h2 class="drawer-name">${escapeHtml(p.name)}</h2>
          ${
            p.nickname
              ? `<p class="drawer-nick">${p.isUnnamed ? escapeHtml(p.nickname) : `Known as “${escapeHtml(p.nickname)}”`}</p>`
              : `<p class="drawer-nick">${escapeHtml(getParentLabel(p))}</p>`
          }
        </div>
      </div>

      ${badges.length ? `<div class="drawer-badges">${badges.join("")}</div>` : ""}

      <div class="drawer-section">
        <h3 class="drawer-section-title">Lineage Path</h3>
        <div class="lineage-trail">${trailHtml}</div>
      </div>

      <div class="drawer-section">
        <h3 class="drawer-section-title">Details</h3>
        <div class="meta-grid">
          ${details
            .map(
              ([label, val]) =>
                `<span class="meta-label">${escapeHtml(label)}</span><span class="meta-value">${escapeHtml(
                  val
                )}</span>`
            )
            .join("")}
        </div>
      </div>

      ${
        p.notes
          ? `<div class="drawer-section">
               <h3 class="drawer-section-title">Notes</h3>
               <p class="drawer-note">${escapeHtml(p.notes)}</p>
             </div>`
          : ""
      }

      ${
        parentsList.length
          ? `<div class="drawer-section">
               <h3 class="drawer-section-title">Parents</h3>
               ${makeChips(parentsList)}
             </div>`
          : ""
      }

      ${
        spouse
          ? `<div class="drawer-section">
               <h3 class="drawer-section-title">Spouse</h3>
               ${makeChips([spouse])}
             </div>`
          : ""
      }

      ${
        children.length
          ? `<div class="drawer-section">
               <h3 class="drawer-section-title">Children (${children.length})</h3>
               ${makeChips(children)}
             </div>`
          : ""
      }

      ${
        siblings.length
          ? `<div class="drawer-section">
               <h3 class="drawer-section-title">Siblings (${siblings.length})</h3>
               ${makeChips(siblings)}
             </div>`
          : ""
      }

      <div class="drawer-actions">
        ${
          children.length && !p.isSpouse
            ? `<button type="button" class="action-btn is-primary" id="drawer-focus-btn">
                 ${state.focusRootId === p.id ? "Show Full Tree" : "Focus Branch"}
               </button>`
            : ""
        }
        <button type="button" class="action-btn" id="drawer-locate-btn">Center on Chart</button>
      </div>
    `;

    // Wire drawer jump buttons
    els.drawerBody.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.jump;
        if (state.view !== "tree") setView("tree");
        selectPerson(targetId, true);
      });
    });

    const focusBtn = document.getElementById("drawer-focus-btn");
    if (focusBtn) {
      focusBtn.addEventListener("click", () => {
        if (state.focusRootId === p.id) {
          state.focusRootId = DATA.meta.patriarchId;
        } else {
          state.focusRootId = p.id;
          state.collapsed.delete(p.id);
        }
        if (state.view !== "tree") setView("tree");
        renderTree();
        fitToScreen();
        renderDrawer(p);
      });
    }

    const locateBtn = document.getElementById("drawer-locate-btn");
    if (locateBtn) {
      locateBtn.addEventListener("click", () => {
        if (state.view !== "tree") setView("tree");
        ensureNodeVisible(p.id);
        if (state.focusRootId !== DATA.meta.patriarchId && !state.layout.nodes.has(p.id)) {
          state.focusRootId = DATA.meta.patriarchId;
          renderTree();
        }
        panToNode(p.id, Math.max(state.transform.scale, 1.0));
        if (window.innerWidth <= 900) {
          els.drawer.hidden = true;
          els.drawerBackdrop.hidden = true;
        }
      });
    }

    els.drawer.hidden = false;
    els.drawerBackdrop.hidden = window.innerWidth > 900;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ── Pan & Zoom Engine ───────────────────────────────────────────────
  function applyTransform(animate = false) {
    const { x, y, scale } = state.transform;
    els.treeWorld.style.transition = animate ? "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    els.treeWorld.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    els.zoomReadout.textContent = `${Math.round(scale * 100)}%`;
  }

  function clampScale(s) {
    return Math.min(2.2, Math.max(0.08, s));
  }

  function fitToScreen(animate = true) {
    const vw = els.treeViewport.clientWidth;
    const vh = els.treeViewport.clientHeight;
    if (!vw || !vh) return;
    const tw = state.layout.width;
    const th = state.layout.height;
    const padX = vw > 640 ? 32 : 12;
    const padY = vw > 640 ? 36 : 24;
    const scale = clampScale(Math.min((vw - padX * 2) / tw, (vh - padY * 2) / th, 1.05));
    state.transform = {
      scale,
      x: (vw - tw * scale) / 2,
      y: Math.max(12, (vh - th * scale) / 2 - 12)
    };
    applyTransform(animate);
  }

  function zoomAt(clientX, clientY, factor) {
    const rect = els.treeViewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const oldScale = state.transform.scale;
    const newScale = clampScale(oldScale * factor);
    const ratio = newScale / oldScale;
    state.transform.x = px - (px - state.transform.x) * ratio;
    state.transform.y = py - (py - state.transform.y) * ratio;
    state.transform.scale = newScale;
    applyTransform(false);
  }

  function panToNode(id, targetScale = state.transform.scale) {
    const box = state.layout.nodes.get(id);
    if (!box) return;
    const vw = els.treeViewport.clientWidth;
    const vh = els.treeViewport.clientHeight;
    const scale = clampScale(targetScale);
    state.transform = {
      scale,
      x: vw / 2 - box.centerX * scale,
      y: vh / 2 - (box.y + box.h / 2) * scale
    };
    applyTransform(true);
  }

  function initPanZoom() {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    const pointers = new Map();
    let lastPinchDist = null;

    els.treeViewport.addEventListener("pointerdown", (ev) => {
      if (ev.target.closest(".person-node") || ev.target.closest(".collapse-toggle")) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        isDragging = true;
        startX = ev.clientX;
        startY = ev.clientY;
        originX = state.transform.x;
        originY = state.transform.y;
        els.treeViewport.classList.add("is-panning");
        els.treeViewport.setPointerCapture(ev.pointerId);
      } else if (pointers.size === 2) {
        isDragging = false;
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    els.treeViewport.addEventListener("pointermove", (ev) => {
      if (pointers.has(ev.pointerId)) {
        pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      }
      if (pointers.size === 2 && lastPinchDist) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        zoomAt(midX, midY, dist / lastPinchDist);
        lastPinchDist = dist;
        return;
      }
      if (!isDragging) return;
      state.transform.x = originX + (ev.clientX - startX);
      state.transform.y = originY + (ev.clientY - startY);
      applyTransform(false);
    });

    const endPointer = (ev) => {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) lastPinchDist = null;
      if (pointers.size === 0) {
        isDragging = false;
        els.treeViewport.classList.remove("is-panning");
      }
    };

    els.treeViewport.addEventListener("pointerup", endPointer);
    els.treeViewport.addEventListener("pointercancel", endPointer);

    // Wheel zoom
    els.treeViewport.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const factor = ev.deltaY < 0 ? 1.1 : 0.91;
        zoomAt(ev.clientX, ev.clientY, factor);
      },
      { passive: false }
    );

    // Double-click background to zoom in
    els.treeViewport.addEventListener("dblclick", (ev) => {
      if (ev.target.closest(".person-node")) return;
      zoomAt(ev.clientX, ev.clientY, 1.3);
    });
  }

  // ── Collapse / Expand ───────────────────────────────────────────────
  function toggleCollapse(id) {
    if (state.collapsed.has(id)) state.collapsed.delete(id);
    else state.collapsed.add(id);
    renderTree();
  }

  function expandAll() {
    state.collapsed.clear();
    renderTree();
    fitToScreen();
  }

  function collapseToGen3() {
    state.collapsed.clear();
    DATA.people.forEach((p) => {
      if (p.generation >= 3 && p.childrenIds && p.childrenIds.length && !p.isSpouse) {
        state.collapsed.add(p.id);
      }
    });
    renderTree();
    fitToScreen();
  }

  // ── Search ──────────────────────────────────────────────────────────
  function getSearchMatches(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DATA.people.filter((p) => {
      const hay = [
        p.name,
        p.nickname || "",
        p.location || "",
        p.profession || "",
        p.role || "",
        p.tag || "",
        p.status || "",
        p.deceased ? "deceased died late remembered" : "",
        DATA.branches[p.branch] ? DATA.branches[p.branch].label : ""
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function renderSearchResults() {
    const q = els.searchInput.value;
    state.searchQuery = q;
    if (!q.trim()) {
      els.searchResults.hidden = true;
      els.searchResults.innerHTML = "";
      state.activeSearchIdx = -1;
      return;
    }
    const matches = getSearchMatches(q);
    els.searchResults.hidden = false;
    state.activeSearchIdx = matches.length ? 0 : -1;

    if (!matches.length) {
      els.searchResults.innerHTML = `<div class="search-empty">No family member matched “${escapeHtml(q)}”.</div>`;
      return;
    }

    els.searchResults.innerHTML = matches
      .slice(0, 12)
      .map((p, idx) => {
        const subParts = [];
        if (p.nickname) subParts.push(`“${p.nickname}”`);
        subParts.push(getParentLabel(p));
        if (p.profession) subParts.push(p.profession);
        if (p.location) subParts.push(p.location);
        return `
          <button type="button" class="search-result-item${idx === 0 ? " is-active" : ""}" data-id="${p.id}" role="option">
            <span class="search-result-main">
              <span class="search-result-name">${escapeHtml(p.name)}${p.deceased ? " †" : ""}</span>
              <span class="search-result-sub">${escapeHtml(subParts.join(" · "))}</span>
            </span>
            <span class="search-result-gen">Gen ${GEN_ROMAN[p.generation]}</span>
          </button>
        `;
      })
      .join("");

    els.searchResults.querySelectorAll(".search-result-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.id;
        els.searchResults.hidden = true;
        els.searchInput.blur();
        if (state.view !== "tree") setView("tree");
        ensureNodeVisible(targetId);
        if (state.focusRootId !== DATA.meta.patriarchId && !state.layout.nodes.has(targetId)) {
          state.focusRootId = DATA.meta.patriarchId;
          renderTree();
        }
        selectPerson(targetId, true);
      });
    });
  }

  // ── View & Filter Switching ─────────────────────────────────────────
  function setView(mode) {
    state.view = mode;
    const isTree = mode === "tree";
    els.treeStage.hidden = !isTree;
    els.directoryView.hidden = isTree;
    els.viewTreeBtn.classList.toggle("is-active", isTree);
    els.viewTreeBtn.setAttribute("aria-selected", String(isTree));
    els.viewDirBtn.classList.toggle("is-active", !isTree);
    els.viewDirBtn.setAttribute("aria-selected", String(!isTree));
    if (!isTree) {
      renderDirectory();
    } else {
      renderTree();
      fitToScreen(false);
    }
  }

  function setFilter(filter) {
    state.filter = filter;
    els.filterPills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.filter === filter);
    });
    if (state.view === "tree") {
      applyVisualStates();
    } else {
      renderDirectory();
    }
  }

  function updateSummaryStats() {
    const total = DATA.people.length;
    const maxGen = Math.max(...DATA.people.map((p) => p.generation));
    els.statMembers.textContent = `${total} members`;
    els.statGenerations.textContent = `${maxGen} generations`;
    els.statBranches.textContent = `2 main branches`;
  }

  // ── Event Binding ───────────────────────────────────────────────────
  function bindEvents() {
    els.viewTreeBtn.addEventListener("click", () => setView("tree"));
    els.viewDirBtn.addEventListener("click", () => setView("directory"));

    els.filterPills.forEach((pill) => {
      pill.addEventListener("click", () => setFilter(pill.dataset.filter));
    });

    els.zoomInBtn.addEventListener("click", () => {
      const r = els.treeViewport.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.2);
    });

    els.zoomOutBtn.addEventListener("click", () => {
      const r = els.treeViewport.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 0.82);
    });

    els.zoomFitBtn.addEventListener("click", () => fitToScreen(true));
    els.expandAllBtn.addEventListener("click", expandAll);
    els.collapseGenBtn.addEventListener("click", collapseToGen3);

    els.focusResetBtn.addEventListener("click", () => {
      state.focusRootId = DATA.meta.patriarchId;
      renderTree();
      fitToScreen(true);
    });

    els.printBtn.addEventListener("click", () => {
      if (state.view === "tree") {
        setView("directory");
        setTimeout(() => window.print(), 120);
      } else {
        window.print();
      }
    });

    els.drawerClose.addEventListener("click", closeDrawer);
    els.drawerBackdrop.addEventListener("click", closeDrawer);

    // Search events
    els.searchInput.addEventListener("input", renderSearchResults);
    els.searchInput.addEventListener("focus", () => {
      if (els.searchInput.value.trim()) renderSearchResults();
    });
    els.searchInput.addEventListener("keydown", (ev) => {
      const items = els.searchResults.querySelectorAll(".search-result-item");
      if (ev.key === "ArrowDown" && items.length) {
        ev.preventDefault();
        state.activeSearchIdx = (state.activeSearchIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle("is-active", i === state.activeSearchIdx));
        items[state.activeSearchIdx].scrollIntoView({ block: "nearest" });
      } else if (ev.key === "ArrowUp" && items.length) {
        ev.preventDefault();
        state.activeSearchIdx = (state.activeSearchIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle("is-active", i === state.activeSearchIdx));
        items[state.activeSearchIdx].scrollIntoView({ block: "nearest" });
      } else if (ev.key === "Enter" && items.length && state.activeSearchIdx >= 0) {
        ev.preventDefault();
        items[state.activeSearchIdx].click();
      } else if (ev.key === "Escape") {
        els.searchResults.hidden = true;
        els.searchInput.blur();
      }
    });

    document.addEventListener("click", (ev) => {
      if (!ev.target.closest(".header-search-wrap")) {
        els.searchResults.hidden = true;
      }
    });

    // Global shortcuts
    document.addEventListener("keydown", (ev) => {
      if (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA") return;
      if (ev.key === "/") {
        ev.preventDefault();
        els.searchInput.focus();
      } else if (ev.key === "Escape") {
        closeDrawer();
      } else if (ev.key === "0" && state.view === "tree") {
        fitToScreen(true);
      } else if ((ev.key === "+" || ev.key === "=") && state.view === "tree") {
        const r = els.treeViewport.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.18);
      } else if (ev.key === "-" && state.view === "tree") {
        const r = els.treeViewport.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, 0.84);
      }
    });

    window.addEventListener("resize", () => {
      if (state.view === "tree") {
        if (!els.drawer.hidden) {
          els.drawerBackdrop.hidden = window.innerWidth > 900;
        }
      }
    });
  }

  // ── Init ────────────────────────────────────────────────────────────
  function init() {
    updateSummaryStats();
    initPanZoom();
    bindEvents();
    renderTree();
    requestAnimationFrame(() => fitToScreen(false));
  }

  init();
})();
