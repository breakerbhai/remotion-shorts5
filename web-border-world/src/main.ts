import * as THREE from "three";
import "./style.css";
import { getMilestones, getUnlockedRanks, NEXT_UNLOCK_GOAL, NEXT_UNLOCK_LABEL } from "./milestones";
import { activityTextForState, type SoldierAgent } from "./npcAI";
import { BorderWorld } from "./world";

function initApp(): void {
  const canvas = document.getElementById("world-canvas") as HTMLCanvasElement;
  const loadingOverlay = document.getElementById("loading-overlay") as HTMLDivElement;
  const jawanCountEl = document.getElementById("jawan-count") as HTMLElement;
  const goalCountEl = document.getElementById("goal-count") as HTMLElement;
  const goalBarFillEl = document.getElementById("goal-bar-fill") as HTMLElement;
  const goalBarLabelEl = document.getElementById("goal-bar-label") as HTMLElement;

  const openSearchBtn = document.getElementById("open-search-btn") as HTMLButtonElement;
  const openRosterBtn = document.getElementById("open-roster-btn") as HTMLButtonElement;
  const rosterBtnLabel = document.getElementById("roster-btn-label") as HTMLElement;
  const openArmoryBtn = document.getElementById("open-armory-btn") as HTMLButtonElement;
  const armoryBtnLabel = document.getElementById("armory-btn-label") as HTMLElement;

  const armoryModal = document.getElementById("armory-modal") as HTMLElement;
  const closeArmoryBtn = document.getElementById("close-armory-btn") as HTMLButtonElement;
  const armoryProgressCount = document.getElementById("armory-progress-count") as HTMLElement;
  const armoryProgressRem = document.getElementById("armory-progress-rem") as HTMLElement;
  const armoryTrackFill = document.getElementById("armory-track-fill") as HTMLElement;
  const milestonesListEl = document.getElementById("milestones-list") as HTMLElement;
  const ranksGridEl = document.getElementById("ranks-grid") as HTMLElement;

  const rosterModal = document.getElementById("roster-modal") as HTMLElement;
  const closeRosterBtn = document.getElementById("close-roster-btn") as HTMLButtonElement;
  const rosterTotalNum = document.getElementById("roster-total-num") as HTMLElement;
  const rosterFilterInput = document.getElementById("roster-filter-input") as HTMLInputElement;
  const clearRosterFilterBtn = document.getElementById("clear-roster-filter-btn") as HTMLButtonElement;
  const rosterMatchCount = document.getElementById("roster-match-count") as HTMLElement;
  const rosterScroll = document.getElementById("roster-scroll") as HTMLElement;
  const rosterSpacer = document.getElementById("roster-spacer") as HTMLElement;
  const rosterItems = document.getElementById("roster-items") as HTMLElement;

  const searchPanel = document.getElementById("search-panel") as HTMLElement;
  const searchForm = document.getElementById("search-form") as HTMLFormElement;
  const searchInput = document.getElementById("search-input") as HTMLInputElement;
  const clearSearchBtn = document.getElementById("clear-search-btn") as HTMLButtonElement;
  const closeSearchBtn = document.getElementById("close-search-btn") as HTMLButtonElement;
  const suggestionsEl = document.getElementById("search-suggestions") as HTMLElement;
  const searchErrorEl = document.getElementById("search-error") as HTMLElement;

  const zoomInBtn = document.getElementById("zoom-in-btn") as HTMLButtonElement;
  const zoomOutBtn = document.getElementById("zoom-out-btn") as HTMLButtonElement;
  const resetCamBtn = document.getElementById("reset-cam-btn") as HTMLButtonElement;

  const statusCard = document.getElementById("status-card") as HTMLElement;
  const cardSlot = document.getElementById("card-slot") as HTMLElement;
  const cardUsername = document.getElementById("card-username") as HTMLElement;
  const cardDisplayName = document.getElementById("card-display-name") as HTMLElement;
  const cardRole = document.getElementById("card-role") as HTMLElement;
  const cardActivity = document.getElementById("card-activity") as HTMLElement;
  const freeCamBtn = document.getElementById("free-cam-btn") as HTMLButtonElement;
  const dragHint = document.getElementById("drag-hint") as HTMLElement;

  const world = new BorderWorld(canvas);
  const agents = world.population.indianAgents;
  const count = agents.length;

  // Dynamic live HUD counters synced to followers.json & 25,000 Agni-5 goal
  const milestones = getMilestones(count);
  const unlockedRanks = getUnlockedRanks(count);
  const unlockedCount = milestones.filter((m) => count >= m.threshold).length;
  const pct = Math.min(100, (count / NEXT_UNLOCK_GOAL) * 100);
  const remaining = Math.max(0, NEXT_UNLOCK_GOAL - count);
  const formattedCount = count.toLocaleString("en-IN");

  document.title = `India Ki Fauj · ${formattedCount} Jawans Live Border Base`;
  jawanCountEl.textContent = formattedCount;
  goalCountEl.textContent = `${formattedCount} / ${NEXT_UNLOCK_GOAL.toLocaleString("en-IN")}`;
  goalBarFillEl.style.width = `${pct.toFixed(1)}%`;
  goalBarLabelEl.textContent =
    count >= NEXT_UNLOCK_GOAL
      ? `${NEXT_UNLOCK_LABEL} UNLOCKED! 🚀`
      : `${pct.toFixed(1)}% → 🔒 ${NEXT_UNLOCK_LABEL}`;
  armoryBtnLabel.textContent = `${unlockedCount} Unlocked`;
  rosterBtnLabel.textContent = `Roster (${formattedCount})`;
  rosterTotalNum.textContent = formattedCount;
  rosterFilterInput.placeholder = `Filter all ${formattedCount} followers...`;
  rosterFilterInput.setAttribute("aria-label", `Filter ${formattedCount} followers`);
  rosterMatchCount.textContent = `${formattedCount} shown`;

  // Populate Unlocked Armory & Milestones modal
  armoryProgressCount.textContent = `${formattedCount} / ${NEXT_UNLOCK_GOAL.toLocaleString("en-IN")} Followers`;
  armoryProgressRem.textContent =
    remaining > 0 ? `${remaining.toLocaleString("en-IN")} to Agni-5 🔒` : "Agni-5 Unlocked! ✅";
  armoryTrackFill.style.width = `${pct.toFixed(1)}%`;

  milestonesListEl.innerHTML = "";
  for (const m of milestones) {
    const isUnlocked = count >= m.threshold;
    const card = document.createElement("div");
    card.className = `milestone-card ${isUnlocked ? "is-unlocked" : "is-locked"}`;

    const head = document.createElement("div");
    head.className = "milestone-head";

    const titleWrap = document.createElement("div");
    titleWrap.className = "milestone-title";
    titleWrap.textContent = `${m.icon} ${m.title}`;

    const badge = document.createElement("span");
    badge.className = `milestone-badge ${isUnlocked ? "badge-unlocked" : "badge-locked"}`;
    badge.textContent = isUnlocked
      ? `✅ ${m.threshold.toLocaleString("en-IN")}+ UNLOCKED`
      : `🔒 AT ${m.threshold.toLocaleString("en-IN")}`;

    head.appendChild(titleWrap);
    head.appendChild(badge);

    const sub = document.createElement("div");
    sub.className = "milestone-sub";
    sub.textContent = m.subtitle;

    card.appendChild(head);
    card.appendChild(sub);
    milestonesListEl.appendChild(card);
  }

  ranksGridEl.innerHTML = "";
  for (const r of unlockedRanks) {
    const chip = document.createElement("div");
    chip.className = "rank-chip";
    const t = document.createElement("div");
    t.className = "rank-chip-title";
    t.textContent = `${r.badge} ${r.title}`;
    const d = document.createElement("div");
    d.className = "rank-chip-sub";
    d.textContent = r.detail;
    chip.appendChild(t);
    chip.appendChild(d);
    ranksGridEl.appendChild(chip);
  }

  // Virtualized Follower Roster (constant ~16-20 DOM rows for zero lag on mobile)
  const ROW_HEIGHT = 58;
  let filteredAgents: SoldierAgent[] = agents;

  const renderRosterWindow = () => {
    const total = filteredAgents.length;
    rosterSpacer.style.height = `${total * ROW_HEIGHT}px`;

    const scrollTop = rosterScroll.scrollTop;
    const viewportH = rosterScroll.clientHeight || 420;
    const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 3);
    const endIdx = Math.min(total, Math.ceil((scrollTop + viewportH) / ROW_HEIGHT) + 4);

    rosterItems.style.transform = `translateY(${startIdx * ROW_HEIGHT}px)`;
    rosterItems.innerHTML = "";

    const frag = document.createDocumentFragment();
    for (let i = startIdx; i < endIdx; i++) {
      const ag = filteredAgents[i];
      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "roster-row";

      const left = document.createElement("div");
      left.className = "roster-row-left";

      const slotBadge = document.createElement("span");
      slotBadge.className = "roster-slot";
      slotBadge.textContent = `#${ag.slotNumber}`;

      const nameCol = document.createElement("div");
      nameCol.className = "roster-names";
      const uEl = document.createElement("div");
      uEl.className = "roster-user";
      uEl.textContent = `@${ag.username}`;
      const rEl = document.createElement("div");
      rEl.className = "roster-role";
      rEl.textContent = `${ag.role} · Row ${ag.row + 1}`;
      nameCol.appendChild(uEl);
      nameCol.appendChild(rEl);

      left.appendChild(slotBadge);
      left.appendChild(nameCol);

      const actionTag = document.createElement("span");
      actionTag.className = "roster-locate";
      actionTag.textContent = "Locate →";

      rowBtn.appendChild(left);
      rowBtn.appendChild(actionTag);
      rowBtn.addEventListener("click", () => {
        rosterModal.classList.add("hidden");
        lockToSoldier(ag);
      });
      frag.appendChild(rowBtn);
    }
    rosterItems.appendChild(frag);
  };

  const applyRosterFilter = (raw: string) => {
    const q = raw.trim().replace(/^@/, "").toLowerCase();
    clearRosterFilterBtn.classList.toggle("hidden", q.length === 0);
    if (!q) {
      filteredAgents = agents;
    } else {
      filteredAgents = agents.filter(
        (a) => a.normalizedUser.includes(q) || a.normalizedName.includes(q) || String(a.slotNumber) === q
      );
    }
    rosterMatchCount.textContent = `${filteredAgents.length.toLocaleString("en-IN")} shown`;
    rosterScroll.scrollTop = 0;
    renderRosterWindow();
  };

  rosterScroll.addEventListener("scroll", renderRosterWindow, { passive: true });
  rosterFilterInput.addEventListener("input", () => applyRosterFilter(rosterFilterInput.value));
  clearRosterFilterBtn.addEventListener("click", () => {
    rosterFilterInput.value = "";
    applyRosterFilter("");
    rosterFilterInput.focus();
  });

  openArmoryBtn.addEventListener("click", () => {
    searchPanel.classList.add("hidden");
    rosterModal.classList.add("hidden");
    armoryModal.classList.remove("hidden");
  });
  closeArmoryBtn.addEventListener("click", () => armoryModal.classList.add("hidden"));
  armoryModal.addEventListener("click", (e) => {
    if (e.target === armoryModal) armoryModal.classList.add("hidden");
  });

  openRosterBtn.addEventListener("click", () => {
    searchPanel.classList.add("hidden");
    armoryModal.classList.add("hidden");
    rosterModal.classList.remove("hidden");
    renderRosterWindow();
  });
  closeRosterBtn.addEventListener("click", () => rosterModal.classList.add("hidden"));
  rosterModal.addEventListener("click", (e) => {
    if (e.target === rosterModal) rosterModal.classList.add("hidden");
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      armoryModal.classList.add("hidden");
      rosterModal.classList.add("hidden");
      searchPanel.classList.add("hidden");
    }
  });

  // Dismiss drag hint after first interaction or 6 seconds
  let hintDismissed = false;
  const dismissHint = () => {
    if (hintDismissed) return;
    hintDismissed = true;
    dragHint.classList.add("fade-out");
  };
  setTimeout(dismissHint, 6000);

  // Status Card Sync
  const showStatusCard = (agent: SoldierAgent) => {
    cardSlot.textContent = `Jawan #${agent.slotNumber}`;
    cardUsername.textContent = `@${agent.username}`;
    cardDisplayName.textContent = agent.displayName;
    cardRole.textContent = `${agent.role} · ${
      agent.loadout === "shield_grenade"
        ? "Shield & Grenade"
        : agent.loadout === "flag"
          ? "Tiranga"
          : "INSAS Rifle"
    } · Row ${agent.row + 1}`;
    cardActivity.textContent = activityTextForState("salute", agent.slotNumber);
    statusCard.classList.remove("hidden");
  };

  const hideStatusCard = () => {
    statusCard.classList.add("hidden");
  };

  const lockToSoldier = (agent: SoldierAgent) => {
    world.focusAgent(agent);
    showStatusCard(agent);
    searchErrorEl.classList.add("hidden");
    searchPanel.classList.add("hidden");
    dismissHint();
  };

  // Search Suggestions (matches @username OR display name)
  const renderSuggestions = (query: string) => {
    const matches = world.population.suggestFollowers(query, 6);
    suggestionsEl.innerHTML = "";
    if (matches.length === 0) {
      suggestionsEl.classList.add("hidden");
      return;
    }
    for (const agent of matches) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "suggestion-chip";
      chip.textContent =
        agent.displayName !== agent.username
          ? `@${agent.username} (${agent.displayName})`
          : `@${agent.username}`;
      chip.addEventListener("click", () => {
        searchInput.value = agent.username;
        lockToSoldier(agent);
      });
      suggestionsEl.appendChild(chip);
    }
    suggestionsEl.classList.remove("hidden");
  };

  openSearchBtn.addEventListener("click", () => {
    const isHidden = searchPanel.classList.contains("hidden");
    if (isHidden) {
      searchPanel.classList.remove("hidden");
      searchErrorEl.classList.add("hidden");
      renderSuggestions(searchInput.value);
      setTimeout(() => searchInput.focus(), 50);
    } else {
      searchPanel.classList.add("hidden");
    }
  });

  closeSearchBtn.addEventListener("click", () => {
    searchPanel.classList.add("hidden");
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    searchErrorEl.classList.add("hidden");
    renderSuggestions("");
    searchInput.focus();
  });

  searchInput.addEventListener("input", () => {
    const val = searchInput.value.trim();
    clearSearchBtn.classList.toggle("hidden", val.length === 0);
    searchErrorEl.classList.add("hidden");
    renderSuggestions(val);
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) {
      renderSuggestions("");
      return;
    }
    const found = world.population.findFollower(q);
    if (found) {
      lockToSoldier(found);
    } else {
      searchErrorEl.textContent =
        "Not in the army yet! Follow @indiakifauj_in and comment your name to join the next update.";
      searchErrorEl.classList.remove("hidden");
    }
  });

  freeCamBtn.addEventListener("click", () => {
    world.freeCam();
    hideStatusCard();
  });

  zoomInBtn.addEventListener("click", () => world.zoomByFactor(0.8));
  zoomOutBtn.addEventListener("click", () => world.zoomByFactor(1.25));
  resetCamBtn.addEventListener("click", () => {
    world.resetOverview();
    hideStatusCard();
  });

  // Tap-to-select soldier via native InstancedMesh raycasting
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const tryPickSoldier = (clientX: number, clientY: number) => {
    pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, world.camera);
    const agent = world.population.pickAgent(raycaster);
    if (agent) {
      lockToSoldier(agent);
    }
  };

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let downX = 0;
  let downY = 0;
  let pinchStartDist = 0;

  const getTouchDist = (t0: Touch, t1: Touch) =>
    Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);

  canvas.addEventListener(
    "touchstart",
    (e) => {
      dismissHint();
      if (e.touches.length === 1) {
        dragging = true;
        lastX = downX = e.touches[0].clientX;
        lastY = downY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        dragging = false;
        pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
      }
    },
    { passive: true }
  );

  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 1 && dragging) {
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        const dx = cx - lastX;
        const dy = cy - lastY;
        lastX = cx;
        lastY = cy;
        world.panByScreenDelta(dx, dy);
      } else if (e.touches.length === 2) {
        const curDist = getTouchDist(e.touches[0], e.touches[1]);
        if (pinchStartDist > 10) {
          const factor = pinchStartDist / curDist;
          world.zoomByFactor(THREE.MathUtils.clamp(factor, 0.85, 1.18));
        }
        pinchStartDist = curDist;
      }
    },
    { passive: true }
  );

  canvas.addEventListener(
    "touchend",
    (e) => {
      if (e.touches.length === 0 && dragging) {
        dragging = false;
        const moved = Math.hypot(lastX - downX, lastY - downY);
        if (moved < 9) {
          tryPickSoldier(lastX, lastY);
        }
      }
      if (e.touches.length < 2) {
        pinchStartDist = 0;
      }
    },
    { passive: true }
  );

  canvas.addEventListener("mousedown", (e) => {
    dismissHint();
    dragging = true;
    lastX = downX = e.clientX;
    lastY = downY = e.clientY;
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    world.panByScreenDelta(dx, dy);
  });

  window.addEventListener("mouseup", (e) => {
    if (!dragging) return;
    dragging = false;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 6) {
      tryPickSoldier(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      world.zoomByFactor(e.deltaY > 0 ? 1.09 : 0.91);
    },
    { passive: false }
  );

  window.addEventListener("resize", () => world.resize());

  // Optional deep link ?u=username
  const urlUser = new URLSearchParams(window.location.search).get("u");
  if (urlUser) {
    const found = world.population.findFollower(urlUser);
    if (found) lockToSoldier(found);
  }

  requestAnimationFrame(() => {
    loadingOverlay.classList.add("done");
    setTimeout(() => loadingOverlay.remove(), 400);
  });

  let rafId = 0;
  let prevTime = performance.now();
  const startTime = prevTime;

  const tick = (now: number) => {
    const dt = (now - prevTime) / 1000;
    const elapsed = (now - startTime) / 1000;
    prevTime = now;

    world.update(dt, elapsed);
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  const cleanup = () => {
    cancelAnimationFrame(rafId);
    world.dispose();
  };
  window.addEventListener("pagehide", cleanup, { once: true });
}

initApp();
