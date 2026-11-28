(function () {
  "use strict";
  const SCREEN_IDS = [
    "screen-cover",
    "screen-intro",
    "screen-objectives",
    "screen-hub",
    "screen-quiz",
    "screen-reflection",
  ];
  const SCREEN_LABELS = [
    "Cover",
    "Page 1: Intro",
    "Page 2: Objectives",
    "Page 3: Topics",
    "Page 4: Quiz",
    "Page 5: Reflection",
  ];
  const QUIZ_QUESTIONS = [
    {
      id: 1,
      question: "What does socio-emotional development involve?",
      options: {
        A: "Physical growth only",
        B: "Emotional management and social relationships",
        C: "Memorization and computation",
        D: "Language development only",
      },
      answer: "B",
    },
    {
      id: 2,
      question: "Who proposed the Psychoanalytic Theory?",
      options: {
        A: "Albert Bandura",
        B: "Abraham Maslow",
        C: "Sigmund Freud",
        D: "Erik Erikson",
      },
      answer: "C",
    },
    {
      id: 3,
      question:
        "Which theory emphasizes identity development during adolescence?",
      options: {
        A: "Psychosocial Theory",
        B: "Social Learning Theory",
        C: "Psychoanalytic Theory",
        D: "ERG Theory",
      },
      answer: "A",
    },
    {
      id: 4,
      question:
        "A child copies the behavior of their teacher. Which theory explains this?",
      options: {
        A: "Maslow's Theory",
        B: "Bandura's Social Learning Theory",
        C: "Freud's Theory",
        D: "Herzberg's Theory",
      },
      answer: "B",
    },
    {
      id: 5,
      question: "What are the three needs in Alderfer's ERG Theory?",
      options: {
        A: "Achievement, Affiliation, Power",
        B: "Safety, Esteem, Growth",
        C: "Existence, Relatedness, Growth",
        D: "Hygiene, Motivation, Achievement",
      },
      answer: "C",
    },
    {
      id: 6,
      question:
        "Which level represents reaching one's full potential in Maslow's theory?",
      options: {
        A: "Safety",
        B: "Esteem",
        C: "Belongingness",
        D: "Self-Actualization",
      },
      answer: "D",
    },
    {
      id: 7,
      question:
        "Which need refers to the desire to succeed and accomplish goals?",
      options: {
        A: "Need for Power",
        B: "Need for Affiliation",
        C: "Need for Achievement",
        D: "Need for Security",
      },
      answer: "C",
    },
    {
      id: 8,
      question:
        "According to Herzberg, which factors encourage satisfaction and achievement?",
      options: {
        A: "Hygiene Factors",
        B: "Motivators",
        C: "Existence Needs",
        D: "Safety Needs",
      },
      answer: "B",
    },
  ];
  const WHOSE_THEORY_ITEMS = [
    {
      id: 1,
      prompt:
        "1. A teenager explores different interests to understand their identity.",
      answer: "Erikson",
    },
    {
      id: 2,
      prompt: "2. A child imitates the way their parents communicate.",
      answer: "Bandura",
    },
    {
      id: 3,
      prompt:
        "3. Early childhood experiences are believed to influence adult personality.",
      answer: "Freud",
    },
  ];
  const MASLOW_LEVELS = {
    1: {
      badge: "Level 1 • Basic Needs",
      title: "Physiological Needs",
      desc: "Basic needs for survival.",
      example: "Example: Having enough food and sleep.",
    },
    2: {
      badge: "Level 2 • Basic Needs",
      title: "Safety Needs",
      desc: "Need for protection and security.",
      example: "Example: Feeling safe at home and school.",
    },
    3: {
      badge: "Level 3 • Psychological Needs",
      title: "Love and Belongingness",
      desc: "Need for relationships and acceptance.",
      example: "Example: Having friends and supportive family.",
    },
    4: {
      badge: "Level 4 • Psychological Needs",
      title: "Esteem Needs",
      desc: "Need for confidence and recognition.",
      example: "Example: Receiving appreciation for an achievement.",
    },
    5: {
      badge: "Level 5 • Self-Fulfillment",
      title: "Self-Actualization",
      desc: "Desire to reach one's full potential.",
      example: "Example: Working toward personal goals.",
    },
  };
  const ERG_LEVELS = {
    E: {
      badge: "E • Existence",
      title: "Existence Needs",
      desc: "Basic physical and material needs.",
      example: "Example: Food, rest, and safety.",
    },
    R: {
      badge: "R • Relatedness",
      title: "Relatedness Needs",
      desc: "Relationships and connections with others.",
      example: "Example: Friendship and family support.",
    },
    G: {
      badge: "G • Growth",
      title: "Growth Needs",
      desc: "Personal development and achievement.",
      example: "Example: Learning new skills.",
    },
  };
  const state = {
    currentScreen: 0,
    soundEnabled: true,
    visitedTopics: new Set(),
    activeTopic: null,
    quizAnswers: {},
    selectedFreudCard: null,
    freudPlacements: {},
    audioCtx: null,
  };
  function getAudioContext() {
    if (!state.soundEnabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!state.audioCtx) {
      state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  }
  function playTone(freq, startOffset, duration, type, gainPeak) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  function playSuccessSound() {
    playTone(523.25, 0, 0.14, "triangle", 0.14);
    playTone(659.25, 0.09, 0.16, "triangle", 0.14);
    playTone(783.99, 0.18, 0.24, "triangle", 0.15);
  }
  function playOopsSound() {
    playTone(260, 0, 0.15, "sawtooth", 0.08);
    playTone(195, 0.12, 0.24, "sawtooth", 0.08);
  }
  function triggerShake(el) {
    if (!el) return;
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
  }
  function triggerPop(el) {
    if (!el) return;
    el.classList.remove("is-popping");
    void el.offsetWidth;
    el.classList.add("is-popping");
  }
  function goToScreen(index, skipHash) {
    const safeIdx = Math.max(0, Math.min(SCREEN_IDS.length - 1, Number(index)));
    state.currentScreen = safeIdx;
    SCREEN_IDS.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (el) el.hidden = idx !== safeIdx;
    });
    document.querySelectorAll(".step-pill").forEach((pill, idx) => {
      pill.classList.toggle("is-current", idx === safeIdx);
      pill.classList.toggle("is-done", idx < safeIdx);
    });
    const labelEl = document.getElementById("header-page-label");
    if (labelEl) labelEl.textContent = SCREEN_LABELS[safeIdx];
    const mobileBar = document.getElementById("mobile-progress-bar");
    if (mobileBar) {
      const pct = Math.round(((safeIdx + 1) / SCREEN_IDS.length) * 100);
      mobileBar.style.width = `${pct}%`;
    }
    if (!skipHash) {
      const hashNames = [
        "cover",
        "intro",
        "objectives",
        "topics",
        "quiz",
        "reflection",
      ];
      if (window.location.hash !== `#${hashNames[safeIdx]}`) {
        history.replaceState(null, "", `#${hashNames[safeIdx]}`);
      }
    }
    closeDrawer();
    window.scrollTo(0, 0);
  }
  function openDrawer() {
    const drawer = document.getElementById("booklet-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const btn = document.getElementById("btn-open-drawer");
    if (drawer) drawer.classList.remove("hidden");
    if (backdrop) backdrop.classList.remove("hidden");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    const drawer = document.getElementById("booklet-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const btn = document.getElementById("btn-open-drawer");
    if (drawer) drawer.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function openTopicBox(letter, skipScroll) {
    const targetPanel = document.getElementById(`topic-panel-${letter}`);
    if (!targetPanel) return;
    if (state.activeTopic === letter && !targetPanel.hidden) {
      collapseAllTopics();
      return;
    }
    state.activeTopic = letter;
    state.visitedTopics.add(letter);
    const emptyState = document.getElementById("topic-empty-state");
    if (emptyState) emptyState.hidden = true;
    ["A", "B", "C"].forEach((key) => {
      const panel = document.getElementById(`topic-panel-${key}`);
      const btn = document.getElementById(`box-btn-${key}`);
      const status = document.querySelector(`[data-status-for="${key}"]`);
      const isActive = key === letter;
      if (panel) panel.hidden = !isActive;
      if (btn) btn.setAttribute("aria-expanded", String(isActive));
      if (status) {
        if (isActive) {
          status.textContent = "Reading now";
        } else if (state.visitedTopics.has(key)) {
          status.textContent = "Explored ✓";
        } else {
          status.textContent = "Click to open";
        }
      }
    });
    const countEl = document.getElementById("hub-visited-count");
    if (countEl) {
      countEl.textContent = `${state.visitedTopics.size} of 3 topics explored`;
    }
    if (!skipScroll) {
      targetPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function collapseAllTopics() {
    state.activeTopic = null;
    ["A", "B", "C"].forEach((key) => {
      const panel = document.getElementById(`topic-panel-${key}`);
      const btn = document.getElementById(`box-btn-${key}`);
      const status = document.querySelector(`[data-status-for="${key}"]`);
      if (panel) panel.hidden = true;
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (status) {
        status.textContent = state.visitedTopics.has(key)
          ? "Explored ✓"
          : "Click to open";
      }
    });
    const emptyState = document.getElementById("topic-empty-state");
    if (emptyState) emptyState.hidden = false;
  }
  function openNestedTheory(groupPrefix, num, skipScroll) {
    const buttons = document.querySelectorAll(`.${groupPrefix}-theory-btn`);
    const panels = document.querySelectorAll(`.${groupPrefix}-theory-panel`);
    let activePanel = null;
    buttons.forEach((btn) => {
      const isMatch =
        btn.getAttribute(`data-${groupPrefix}-theory`) === String(num);
      btn.setAttribute("aria-expanded", String(isMatch));
      btn.classList.toggle("is-active", isMatch);
    });
    panels.forEach((panel) => {
      const isMatch = panel.id === `${groupPrefix}-theory-panel-${num}`;
      panel.hidden = !isMatch;
      if (isMatch) activePanel = panel;
    });
    if (!skipScroll && activePanel) {
      activePanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function handleQuickCheckClick(chosenLetter, buttonEl) {
    const feedback = document.getElementById("quick-check-feedback");
    const resetBtn = document.getElementById("btn-reset-quick-check");
    const allBtns = document.querySelectorAll("#quick-check-options .qc-btn");
    const correctLetter = "B";
    allBtns.forEach((btn) => {
      btn.disabled = true;
    });
    triggerShake(buttonEl);
    if (chosenLetter === correctLetter) {
      playSuccessSound();
      buttonEl.classList.add("is-correct");
      triggerPop(buttonEl);
      if (feedback) {
        feedback.className = "feedback-banner is-success";
        feedback.textContent =
          "Great! Recognizing and managing feelings of anger is a core part of emotional development.";
      }
    } else {
      playOopsSound();
      buttonEl.classList.add("is-wrong");
      const rightBtn = document.querySelector(
        `#quick-check-options [data-qc-option="${correctLetter}"]`,
      );
      if (rightBtn) {
        rightBtn.classList.add("is-correct");
      }
      if (feedback) {
        feedback.className = "feedback-banner is-error";
        feedback.textContent =
          "Oopps! Not quite—the correct answer is B: Recognizing and managing feelings of anger.";
      }
    }
    if (resetBtn) resetBtn.classList.remove("hidden");
  }
  function resetQuickCheck() {
    const feedback = document.getElementById("quick-check-feedback");
    const resetBtn = document.getElementById("btn-reset-quick-check");
    document.querySelectorAll("#quick-check-options .qc-btn").forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove("is-correct", "is-wrong");
    });
    if (feedback) feedback.classList.add("hidden");
    if (resetBtn) resetBtn.classList.add("hidden");
  }
  function setupFreudGame() {
    const pool = document.getElementById("freud-pool");
    const zones = document.querySelectorAll("[data-freud-zone]");
    const resetBtn = document.getElementById("btn-reset-freud-game");
    if (!pool || !zones.length) return;
    const cards = pool.querySelectorAll("[data-freud-card]");
    cards.forEach((card) => {
      card.addEventListener("dragstart", (e) => {
        card.classList.add("is-dragging");
        e.dataTransfer.setData("text/plain", card.dataset.freudCard);
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("is-dragging");
      });
      card.addEventListener("click", () => {
        if (card.disabled) return;
        cards.forEach((c) => c.classList.remove("is-selected"));
        state.selectedFreudCard = card.dataset.freudCard;
        card.classList.add("is-selected");
      });
    });
    zones.forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("is-over");
      });
      zone.addEventListener("dragleave", () => {
        zone.classList.remove("is-over");
      });
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("is-over");
        const cardKey = e.dataTransfer.getData("text/plain");
        if (cardKey) handleFreudPlacement(cardKey, zone);
      });
      zone.addEventListener("click", () => {
        if (state.selectedFreudCard) {
          handleFreudPlacement(state.selectedFreudCard, zone);
        }
      });
      zone.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && state.selectedFreudCard) {
          e.preventDefault();
          handleFreudPlacement(state.selectedFreudCard, zone);
        }
      });
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", resetFreudGame);
    }
  }
  function handleFreudPlacement(cardKey, zoneEl) {
    const zoneKey = zoneEl.dataset.freudZone;
    const cardEl = document.querySelector(`[data-freud-card="${cardKey}"]`);
    const slotEl = zoneEl.querySelector(".zone-slot");
    const feedback = document.getElementById("freud-game-feedback");
    if (!cardEl || !slotEl || state.freudPlacements[zoneKey]) return;
    state.selectedFreudCard = null;
    document
      .querySelectorAll("[data-freud-card]")
      .forEach((c) => c.classList.remove("is-selected"));
    if (cardKey === zoneKey) {
      playSuccessSound();
      state.freudPlacements[zoneKey] = true;
      cardEl.disabled = true;
      cardEl.classList.add("is-matched");
      slotEl.textContent = `✓ ${cardEl.textContent.trim()}`;
      zoneEl.classList.add("is-matched");
      triggerPop(zoneEl);
      const solvedCount = Object.keys(state.freudPlacements).length;
      if (feedback) {
        feedback.className = "feedback-banner is-success";
        feedback.textContent =
          solvedCount === 3
            ? "Great! You matched all 3 personality components (Id, Ego, and Superego)!"
            : `Great! "${zoneKey}" matched! (${solvedCount}/3 completed)`;
      }
    } else {
      playOopsSound();
      triggerShake(zoneEl);
      if (feedback) {
        feedback.className = "feedback-banner is-error";
        feedback.textContent = `Oopps! That situation does not match ${zoneKey}. Try another component!`;
      }
    }
  }
  function resetFreudGame() {
    state.selectedFreudCard = null;
    state.freudPlacements = {};
    document.querySelectorAll("[data-freud-card]").forEach((card) => {
      card.disabled = false;
      card.classList.remove("is-matched", "is-selected");
    });
    document.querySelectorAll("[data-freud-zone]").forEach((zone) => {
      zone.classList.remove("is-matched");
      const slot = zone.querySelector(".zone-slot");
      if (slot) {
        slot.textContent = "Drop or click here";
      }
    });
    const feedback = document.getElementById("freud-game-feedback");
    if (feedback) feedback.classList.add("hidden");
  }
  function renderWhoseTheoryActivity() {
    const container = document.getElementById("whose-theory-list");
    if (!container) return;
    const choices = [
      { key: "Freud", label: "Freud's Psychoanalytic Theory" },
      { key: "Erikson", label: "Erikson's Psychosocial Theory" },
      { key: "Bandura", label: "Bandura's Social Learning Theory" },
    ];
    container.innerHTML = "";
    WHOSE_THEORY_ITEMS.forEach((item) => {
      const card = document.createElement("div");
      card.className = "whose-card";
      const title = document.createElement("p");
      title.className = "quiz-question-title";
      title.textContent = item.prompt;
      card.appendChild(title);
      const btnRow = document.createElement("div");
      btnRow.className = "whose-btn-row";
      const fb = document.createElement("p");
      fb.className = "whose-feedback hidden";
      fb.setAttribute("aria-live", "polite");
      choices.forEach((ch) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = ch.label;
        btn.className = "whose-choice-btn";
        btn.addEventListener("click", () => {
          btnRow.querySelectorAll("button").forEach((b) => {
            b.disabled = true;
          });
          triggerShake(btn);
          if (ch.key === item.answer) {
            playSuccessSound();
            btn.classList.add("is-correct");
            fb.className = "whose-feedback is-success";
            fb.textContent = `Great! Correct—that describes ${ch.label}.`;
          } else {
            playOopsSound();
            btn.classList.add("is-wrong");
            const rightLabel = choices.find(
              (c) => c.key === item.answer,
            )?.label;
            fb.className = "whose-feedback is-error";
            fb.textContent = `Oopps! Correct answer: ${rightLabel}.`;
          }
        });
        btnRow.appendChild(btn);
      });
      card.appendChild(btnRow);
      card.appendChild(fb);
      container.appendChild(card);
    });
  }
  function renderQuiz() {
    const container = document.getElementById("quiz-questions-container");
    if (!container) return;
    container.innerHTML = "";
    QUIZ_QUESTIONS.forEach((q) => {
      const card = document.createElement("div");
      card.className = "quiz-card";
      const title = document.createElement("p");
      title.className = "quiz-question-title";
      title.textContent = `${q.id}. ${q.question}`;
      card.appendChild(title);
      const grid = document.createElement("div");
      grid.className = "grid-2";
      const feedback = document.createElement("div");
      feedback.className = "feedback-banner hidden";
      feedback.setAttribute("aria-live", "polite");
      Object.entries(q.options).forEach(([letter, text]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.qOption = letter;
        btn.className = "quiz-option";
        btn.innerHTML = ` <span class="option-letter">${letter}</span> <span>${text}</span> `;
        btn.addEventListener("click", () => {
          if (state.quizAnswers[q.id]) return;
          const isCorrect = letter === q.answer;
          state.quizAnswers[q.id] = { chosen: letter, correct: isCorrect };
          grid.querySelectorAll("button").forEach((b) => {
            b.disabled = true;
          });
          triggerShake(btn);
          if (isCorrect) {
            playSuccessSound();
            btn.classList.add("is-correct");
            triggerPop(btn);
            feedback.className = "feedback-banner is-success";
            feedback.textContent = `Great! ${q.answer} is correct.`;
          } else {
            playOopsSound();
            btn.classList.add("is-wrong");
            const rightBtn = grid.querySelector(
              `[data-q-option="${q.answer}"]`,
            );
            if (rightBtn) {
              rightBtn.classList.add("is-correct");
            }
            feedback.className = "feedback-banner is-error";
            feedback.textContent = `Oopps! Correct Answer: ${q.answer} — ${q.options[q.answer]}`;
          }
          updateQuizScore();
        });
        grid.appendChild(btn);
      });
      card.appendChild(grid);
      card.appendChild(feedback);
      container.appendChild(card);
    });
    updateQuizScore();
  }
  function updateQuizScore() {
    const entries = Object.values(state.quizAnswers);
    const correctCount = entries.filter((x) => x.correct).length;
    const badge = document.getElementById("quiz-score-badge");
    if (badge) {
      badge.textContent = `Score: ${correctCount} / ${QUIZ_QUESTIONS.length} (${entries.length} answered)`;
    }
  }
  function setupInteractiveDiagrams() {
    document.querySelectorAll(".maslow-tier").forEach((el) => {
      const activate = () => {
        const lvl = el.getAttribute("data-maslow-level");
        const data = MASLOW_LEVELS[lvl];
        if (!data) return;
        document
          .querySelectorAll(".maslow-tier")
          .forEach((n) => n.classList.remove("is-active"));
        el.classList.add("is-active");
        const card = document.getElementById("maslow-detail-card");
        if (card) {
          card.querySelector("span").textContent = data.badge;
          document.getElementById("maslow-detail-title").textContent =
            data.title;
          document.getElementById("maslow-detail-desc").textContent = data.desc;
          document.getElementById("maslow-detail-ex").textContent =
            data.example;
        }
      };
      el.addEventListener("click", activate);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
    document.querySelectorAll(".erg-node").forEach((el) => {
      const activate = () => {
        const key = el.getAttribute("data-erg-key");
        const data = ERG_LEVELS[key];
        if (!data) return;
        document
          .querySelectorAll(".erg-node")
          .forEach((n) => n.classList.remove("is-active"));
        el.classList.add("is-active");
        const card = document.getElementById("erg-detail-card");
        if (card) {
          card.querySelector("span").textContent = data.badge;
          document.getElementById("erg-detail-title").textContent = data.title;
          document.getElementById("erg-detail-desc").textContent = data.desc;
          document.getElementById("erg-detail-ex").textContent = data.example;
        }
      };
      el.addEventListener("click", activate);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }
  const STORAGE_KEY = "educadtional_worksheet_v1";
  function countSentences(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    const parts = trimmed.split(/[.!?]+/).filter((p) => p.trim().length > 0);
    return parts.length;
  }
  function updateSentenceBadge() {
    const reflectionInput = document.getElementById("reflection-answer");
    const badge = document.getElementById("reflection-sentence-count");
    if (!reflectionInput || !badge) return;
    const count = countSentences(reflectionInput.value);
    badge.textContent = `${count} sentence${count === 1 ? "" : "s"} (Goal: 3–5)`;
    badge.classList.toggle("is-goal-met", count >= 3 && count <= 5);
  }
  function saveWorksheet() {
    const payload = {
      name: document.getElementById("student-name")?.value || "",
      section: document.getElementById("student-section")?.value || "",
      hotQ1: document.getElementById("hot-q1")?.value || "",
      hotQ2: document.getElementById("hot-q2")?.value || "",
      reflection: document.getElementById("reflection-answer")?.value || "",
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      const status = document.getElementById("autosave-status");
      if (status) status.textContent = "Saved automatically ✓";
    } catch (_) {}
    updateSentenceBadge();
  }
  function loadWorksheet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (document.getElementById("student-name"))
        document.getElementById("student-name").value = data.name || "";
      if (document.getElementById("student-section"))
        document.getElementById("student-section").value = data.section || "";
      if (document.getElementById("hot-q1"))
        document.getElementById("hot-q1").value = data.hotQ1 || "";
      if (document.getElementById("hot-q2"))
        document.getElementById("hot-q2").value = data.hotQ2 || "";
      if (document.getElementById("reflection-answer"))
        document.getElementById("reflection-answer").value =
          data.reflection || "";
    } catch (_) {}
    updateSentenceBadge();
  }
  function printWorksheet() {
    const entries = Object.values(state.quizAnswers);
    const correctCount = entries.filter((x) => x.correct).length;
    document.getElementById("print-name").textContent =
      document.getElementById("student-name")?.value.trim() || "—";
    document.getElementById("print-section").textContent =
      document.getElementById("student-section")?.value.trim() || "—";
    document.getElementById("print-quiz-score").textContent =
      `${correctCount} / ${QUIZ_QUESTIONS.length} (${entries.length} answered)`;
    document.getElementById("print-date").textContent =
      new Date().toLocaleDateString();
    document.getElementById("print-hot-q1").textContent =
      document.getElementById("hot-q1")?.value.trim() ||
      "(No answer entered yet)";
    document.getElementById("print-hot-q2").textContent =
      document.getElementById("hot-q2")?.value.trim() ||
      "(No answer entered yet)";
    document.getElementById("print-reflection").textContent =
      document.getElementById("reflection-answer")?.value.trim() ||
      "(No answer entered yet)";
    window.print();
  }
  function init() {
    document.querySelectorAll("[data-go-screen]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goToScreen(btn.getAttribute("data-go-screen"));
      });
    });
    document.querySelectorAll("[data-jump-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const letter = btn.getAttribute("data-jump-topic");
        goToScreen(3);
        openTopicBox(letter);
      });
    });
    document.querySelectorAll("[data-topic-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openTopicBox(btn.getAttribute("data-topic-btn"));
      });
    });
    document.querySelectorAll("[data-close-topic]").forEach((btn) => {
      btn.addEventListener("click", collapseAllTopics);
    });
    document.querySelectorAll("[data-b-theory]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openNestedTheory("b", btn.getAttribute("data-b-theory"));
      });
    });
    document.querySelectorAll("[data-c-theory]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openNestedTheory("c", btn.getAttribute("data-c-theory"));
      });
    });
    document
      .getElementById("btn-open-drawer")
      ?.addEventListener("click", openDrawer);
    document
      .getElementById("btn-close-drawer")
      ?.addEventListener("click", closeDrawer);
    document
      .getElementById("drawer-backdrop")
      ?.addEventListener("click", closeDrawer);
    document
      .getElementById("btn-drawer-print")
      ?.addEventListener("click", printWorksheet);
    document
      .getElementById("btn-sound-toggle")
      ?.addEventListener("click", () => {
        state.soundEnabled = !state.soundEnabled;
        const btn = document.getElementById("btn-sound-toggle");
        const onIcon = document.getElementById("icon-sound-on");
        const offIcon = document.getElementById("icon-sound-off");
        const label = document.getElementById("sound-label");
        if (btn) btn.setAttribute("aria-pressed", String(state.soundEnabled));
        if (onIcon) onIcon.classList.toggle("hidden", !state.soundEnabled);
        if (offIcon) offIcon.classList.toggle("hidden", state.soundEnabled);
        if (label)
          label.textContent = state.soundEnabled ? "Sound On" : "Muted";
      });
    document
      .getElementById("btn-toggle-quick-check")
      ?.addEventListener("click", (e) => {
        const body = document.getElementById("quick-check-body");
        if (!body) return;
        const isHidden = body.classList.toggle("hidden");
        e.currentTarget.setAttribute("aria-expanded", String(!isHidden));
        e.currentTarget.textContent = isHidden
          ? "Show Quick Check"
          : "Hide Quick Check";
      });
    document.querySelectorAll("#quick-check-options .qc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleQuickCheckClick(btn.getAttribute("data-qc-option"), btn);
      });
    });
    document
      .getElementById("btn-reset-quick-check")
      ?.addEventListener("click", resetQuickCheck);
    setupFreudGame();
    renderWhoseTheoryActivity();
    document
      .getElementById("btn-reset-whose-theory")
      ?.addEventListener("click", renderWhoseTheoryActivity);
    renderQuiz();
    document.getElementById("btn-reset-quiz")?.addEventListener("click", () => {
      state.quizAnswers = {};
      renderQuiz();
    });
    document
      .getElementById("btn-toggle-answer-key")
      ?.addEventListener("click", (e) => {
        const keyBox = document.getElementById("quiz-answer-key-box");
        if (!keyBox) return;
        const isHidden = keyBox.classList.toggle("hidden");
        e.currentTarget.setAttribute("aria-expanded", String(!isHidden));
        e.currentTarget.textContent = isHidden
          ? "Show Answer Key"
          : "Hide Answer Key";
      });
    setupInteractiveDiagrams();
    [
      "student-name",
      "student-section",
      "hot-q1",
      "hot-q2",
      "reflection-answer",
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", saveWorksheet);
    });
    loadWorksheet();
    document
      .getElementById("btn-print-worksheet")
      ?.addEventListener("click", printWorksheet);
    document
      .getElementById("btn-clear-worksheet")
      ?.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        [
          "student-name",
          "student-section",
          "hot-q1",
          "hot-q2",
          "reflection-answer",
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.value = "";
        });
        updateSentenceBadge();
        const status = document.getElementById("autosave-status");
        if (status) status.textContent = "Cleared ✓";
      });
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape") closeDrawer();
      if (
        e.key === "ArrowRight" &&
        state.currentScreen < SCREEN_IDS.length - 1
      ) {
        goToScreen(state.currentScreen + 1);
      } else if (e.key === "ArrowLeft" && state.currentScreen > 0) {
        goToScreen(state.currentScreen - 1);
      }
    });
    const hashMap = {
      "#cover": 0,
      "#intro": 1,
      "#objectives": 2,
      "#topics": 3,
      "#quiz": 4,
      "#reflection": 5,
    };
    const params = new URLSearchParams(window.location.search);
    const startScreen = params.has("screen")
      ? Number(params.get("screen"))
      : (hashMap[window.location.hash] ?? 0);
    goToScreen(startScreen, true);
    const topicParam = params.get("topic");
    if (topicParam && ["A", "B", "C"].includes(topicParam.toUpperCase())) {
      openTopicBox(topicParam.toUpperCase(), true);
      const theoryParam = params.get("theory");
      if (theoryParam && topicParam.toUpperCase() === "B") {
        openNestedTheory("b", theoryParam, true);
      } else if (theoryParam && topicParam.toUpperCase() === "C") {
        openNestedTheory("c", theoryParam, true);
      }
    }
  }
  document.addEventListener("DOMContentLoaded", init);
})();