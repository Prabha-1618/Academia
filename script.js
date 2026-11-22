/**
 * ==============================================================================
 * ACADEMIA — CLIENT CONTROLLER (script.js)
 * "Your Student Life, Organized."
 * Clean, production-grade vanilla JavaScript for UI state & interactions.
 * ==============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  console.log("Academia initialized ⚡ Your Student Life, Organized.");

  /* ==========================================================================
     1. STORAGE KEYS & REALISTIC INDIAN COLLEGE SAMPLE DATA
     ========================================================================== */
  const TASKS_STORAGE_KEY = "skillsprint_tasks_v1";
  const PLAN_STORAGE_KEY = "skillsprint_active_plan_v1";

  // Realistic sample tasks tailored for an Indian college / engineering student
  const DEFAULT_TASKS = [
    {
      id: "task-1",
      courseCode: "CS 302",
      title: "DBMS: Practice SQL Joins & Normalization 3NF/BCNF (PYQs)",
      timeSlot: "09:00 – 10:30 • Morning focus session",
      completed: true
    },
    {
      id: "task-2",
      courseCode: "MA 201",
      title: "Engineering Mathematics III: Solve 5 Fourier Series numericals",
      timeSlot: "11:00 – 12:45 • Mid-sem prep (High weightage)",
      completed: false
    },
    {
      id: "task-3",
      courseCode: "CS 304",
      title: "Operating Systems: Producer-Consumer Semaphore code (Lab Record)",
      timeSlot: "14:00 – 15:30 • Sessional submission deadline",
      completed: false
    }
  ];

  /* ==========================================================================
     2. DOM ELEMENT SELECTORS
     ========================================================================== */
  // Navigation elements
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  // Modal Dialog elements
  const modalOverlay = document.getElementById("getStartedModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalDoneBtn = document.getElementById("modalDoneBtn");
  const openModalButtons = document.querySelectorAll(".open-modal-btn");

  // Form & Validation elements
  const studyPlanForm = document.getElementById("studyPlanForm");
  const studentNameInput = document.getElementById("studentName");
  const studySubjectInput = document.getElementById("studySubject");
  const dailyHoursSelect = document.getElementById("dailyHours");
  const nameError = document.getElementById("nameError");
  const subjectError = document.getElementById("subjectError");

  // Modal Success & Generated Plan elements
  const modalSuccessMsg = document.getElementById("modalSuccessMsg");
  const successPersonalizedText = document.getElementById("successPersonalizedText");
  const generatedScheduleBox = document.getElementById("generatedScheduleBox");
  const applyPlanBtn = document.getElementById("applyPlanBtn");

  // Workspace Dynamic Task Queue elements
  const taskQueueContainer = document.getElementById("taskQueueContainer");
  const progressBarFill = document.getElementById("progressBarFill");
  const progressSummaryText = document.getElementById("progressSummaryText");
  const activePlanKicker = document.getElementById("activePlanKicker");
  const activePlanCaption = document.getElementById("activePlanCaption");
  const resetTasksBtn = document.getElementById("resetTasksBtn");
  const workspaceStatusBadge = document.getElementById("workspaceStatusBadge");

  // Footer utility buttons
  const viewStorageBtn = document.getElementById("viewStorageBtn");
  const clearStorageBtn = document.getElementById("clearStorageBtn");


  /* ==========================================================================
     3. TASK STATE MANAGEMENT & LOCAL STORAGE
     ========================================================================== */
  
  // Read tasks from localStorage or initialize with Indian college defaults
  function getStoredTasks() {
    try {
      const data = localStorage.getItem(TASKS_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read tasks from localStorage:", e);
    }
    return DEFAULT_TASKS;
  }

  // Save tasks array to localStorage
  function saveStoredTasks(tasks) {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.warn("Could not save tasks to localStorage:", e);
    }
  }

  // In-memory task state
  let currentTasks = getStoredTasks();

  // Render tasks dynamically into the Live Workspace
  function renderTasks(tasks) {
    if (!taskQueueContainer) return;
    taskQueueContainer.innerHTML = "";

    tasks.forEach((task, index) => {
      const taskItem = document.createElement("div");
      taskItem.className = `task-item task-row ${task.completed ? "completed" : (index === 0 && !task.completed ? "active" : "")}`;
      taskItem.setAttribute("role", "button");
      taskItem.setAttribute("tabindex", "0");
      taskItem.setAttribute("aria-pressed", task.completed ? "true" : "false");
      taskItem.dataset.id = task.id;

      const checkbox = document.createElement("button");
      checkbox.className = "task-check task-checkbox";
      checkbox.setAttribute("aria-label", task.completed ? "Mark incomplete" : "Mark complete");
      checkbox.textContent = task.completed ? "✓" : "";

      const details = document.createElement("div");
      details.className = "task-details task-info";

      const titleWrap = document.createElement("div");
      titleWrap.className = "task-title-wrap";

      const courseTag = document.createElement("span");
      courseTag.className = "task-course-tag";
      courseTag.textContent = task.courseCode || "STUDY";

      const title = document.createElement("span");
      title.className = "task-title task-name";
      title.textContent = task.title;

      titleWrap.appendChild(courseTag);
      titleWrap.appendChild(title);

      const timeSlot = document.createElement("span");
      timeSlot.className = "task-meta-time task-time";
      timeSlot.textContent = task.timeSlot || "Scheduled study block";

      details.appendChild(titleWrap);
      details.appendChild(timeSlot);

      const statusBadge = document.createElement("span");
      statusBadge.className = `badge-status task-tag ${task.completed ? "tag-done" : "tag-next"}`;
      statusBadge.textContent = task.completed ? "Done" : "Pending";

      taskItem.appendChild(checkbox);
      taskItem.appendChild(details);
      taskItem.appendChild(statusBadge);

      // Event Listeners for click & keyboard accessibility
      const toggleHandler = () => toggleTaskCompletion(task.id);
      taskItem.addEventListener("click", toggleHandler);
      taskItem.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleHandler();
        }
      });

      taskQueueContainer.appendChild(taskItem);
    });

    updateProgress(tasks);
  }

  // Toggle completion of a specific task
  function toggleTaskCompletion(taskId) {
    currentTasks = currentTasks.map((t) => {
      if (t.id === taskId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });

    saveStoredTasks(currentTasks);
    renderTasks(currentTasks);
  }

  // Update progress bar and percentage counters automatically
  function updateProgress(tasks) {
    if (!tasks || tasks.length === 0) {
      if (progressBarFill) progressBarFill.style.width = "0%";
      if (progressSummaryText) progressSummaryText.textContent = "0 tasks scheduled";
      return;
    }

    const completedCount = tasks.filter((t) => t.completed).length;
    const totalCount = tasks.length;
    const percentage = Math.round((completedCount / totalCount) * 100);

    if (progressBarFill) {
      progressBarFill.style.width = `${percentage}%`;
      const progressTrack = progressBarFill.parentElement;
      if (progressTrack) {
        progressTrack.setAttribute("aria-valuenow", percentage);
      }
    }

    if (progressSummaryText) {
      progressSummaryText.textContent = `${completedCount} of ${totalCount} done (${percentage}%)`;
    }
  }

  // Initial render of tasks from storage
  renderTasks(currentTasks);

  // Restore Default Indian College Sample Data
  if (resetTasksBtn) {
    resetTasksBtn.addEventListener("click", () => {
      currentTasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
      saveStoredTasks(currentTasks);
      renderTasks(currentTasks);
      if (workspaceStatusBadge) {
        workspaceStatusBadge.textContent = "Demo Restored";
        setTimeout(() => (workspaceStatusBadge.textContent = "Interactive Demo"), 1800);
      }
    });
  }


  /* ==========================================================
     4. MOBILE NAVIGATION DRAWER
     ========================================================== */
  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      hamburgerBtn.setAttribute("aria-expanded", isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }


  /* ==========================================================
     5. ONBOARDING MODAL LOGIC
     ========================================================== */
  function openModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.add("active");
    modalOverlay.setAttribute("aria-hidden", "false");

    // Clear any previous error states
    clearErrors();

    if (studentNameInput) {
      setTimeout(() => studentNameInput.focus(), 80);
    }
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("active");
    modalOverlay.setAttribute("aria-hidden", "true");

    setTimeout(() => {
      if (studyPlanForm && modalSuccessMsg) {
        studyPlanForm.style.display = "flex";
        modalSuccessMsg.style.display = "none";
        clearErrors();
        studyPlanForm.reset();
      }
    }, 200);
  }

  openModalButtons.forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeModal);

  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay && modalOverlay.classList.contains("active")) {
      closeModal();
    }
  });


  /* ==========================================================
     6. FORM VALIDATION & PERSONALIZED SCHEDULE GENERATION
     ========================================================== */

  function clearErrors() {
    if (nameError) {
      nameError.textContent = "";
      nameError.classList.remove("visible");
    }
    if (subjectError) {
      subjectError.textContent = "";
      subjectError.classList.remove("visible");
    }
    if (studentNameInput) studentNameInput.classList.remove("input-error");
    if (studySubjectInput) studySubjectInput.classList.remove("input-error");
  }

  // Real-time error clearing as user types
  if (studentNameInput) {
    studentNameInput.addEventListener("input", () => {
      if (studentNameInput.value.trim().length >= 2) {
        nameError.textContent = "";
        nameError.classList.remove("visible");
        studentNameInput.classList.remove("input-error");
      }
    });
  }

  if (studySubjectInput) {
    studySubjectInput.addEventListener("input", () => {
      if (studySubjectInput.value.trim().length >= 3) {
        subjectError.textContent = "";
        subjectError.classList.remove("visible");
        studySubjectInput.classList.remove("input-error");
      }
    });
  }

  // Study Plan Generator algorithm based on subject and hours
  function generateStudyPlanBlocks(studentName, subject, dailyHours) {
    // Generate tailored, realistic study blocks
    const shortCode = subject.split(/[:\s-]+/)[0].toUpperCase().slice(0, 7) || "CORE";

    return [
      {
        step: "Block 01",
        courseCode: shortCode,
        title: `${subject}: Syllabus Mapping & Core Theory Review`,
        timeSlot: `Morning (1.5 hrs) • Lecture notes & unit fundamentals`,
        completed: false
      },
      {
        step: "Block 02",
        courseCode: shortCode,
        title: `${subject}: Numericals & Lab Record / Code Implementation`,
        timeSlot: `Midday (1.5 hrs) • High weightage derivations & practicals`,
        completed: false
      },
      {
        step: "Block 03",
        courseCode: shortCode,
        title: `${subject}: Previous Year Questions (PYQs) & Mid-Sem Practice`,
        timeSlot: `Afternoon (1 hr) • Focus on recurring exam questions`,
        completed: false
      },
      {
        step: "Block 04",
        courseCode: shortCode,
        title: `${subject}: Active Recall & Formula Revision Buffer`,
        timeSlot: `Evening (45m) • Doubt resolution & tea break buffer`,
        completed: false
      }
    ];
  }

  // Active generated plan reference
  let lastGeneratedPlan = null;

  if (studyPlanForm) {
    studyPlanForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearErrors();

      const studentName = studentNameInput.value.trim();
      const subject = studySubjectInput.value.trim();
      const dailyHours = dailyHoursSelect ? dailyHoursSelect.value : "2-4 hours";

      let hasError = false;

      // Validation 1: Student Name
      if (!studentName || studentName.length < 2) {
        nameError.textContent = "Please enter your name (at least 2 characters).";
        nameError.classList.add("visible");
        studentNameInput.classList.add("input-error");
        studentNameInput.focus();
        hasError = true;
      }

      // Validation 2: Subject Name
      if (!subject || subject.length < 3) {
        subjectError.textContent = "Please enter a valid course or subject (e.g. CS 302: DBMS).";
        subjectError.classList.add("visible");
        studySubjectInput.classList.add("input-error");
        if (!hasError) studySubjectInput.focus();
        hasError = true;
      }

      if (hasError) return;

      // Generate realistic plan
      const blocks = generateStudyPlanBlocks(studentName, subject, dailyHours);

      lastGeneratedPlan = {
        studentName,
        subject,
        dailyHours,
        createdAt: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }),
        blocks
      };

      // Save plan to localStorage
      try {
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(lastGeneratedPlan));
      } catch (err) {
        console.warn("Could not save plan to localStorage:", err);
      }

      // Hide input form and show generated timetable
      studyPlanForm.style.display = "none";

      if (successPersonalizedText) {
        successPersonalizedText.innerHTML = `
          Personalized sprint created for <strong>${studentName}</strong> &bull; 
          Targeting <strong>${dailyHours}</strong> of daily focus.
        `;
      }

      // Render the timetable inside the modal dialog
      if (generatedScheduleBox) {
        generatedScheduleBox.innerHTML = `
          <div class="schedule-box-header">
            <span class="schedule-box-title">Generated Timetable &bull; ${subject}</span>
            <span class="schedule-box-badge">${dailyHours}</span>
          </div>
          <div class="schedule-blocks-list">
            ${blocks
              .map(
                (b) => `
              <div class="schedule-block-item">
                <span class="schedule-block-step">${b.step}</span>
                <div class="schedule-block-info">
                  <span class="schedule-block-title">${b.title}</span>
                  <span class="schedule-block-time">${b.timeSlot}</span>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        `;
      }

      modalSuccessMsg.style.display = "block";
    });
  }

  // Load the newly generated plan directly into the Live Workspace
  if (applyPlanBtn) {
    applyPlanBtn.addEventListener("click", () => {
      if (!lastGeneratedPlan) return;

      // Convert generated blocks into live interactive tasks
      currentTasks = lastGeneratedPlan.blocks.map((b, idx) => ({
        id: `custom-task-${Date.now()}-${idx}`,
        courseCode: b.courseCode,
        title: b.title,
        timeSlot: b.timeSlot,
        completed: false
      }));

      saveStoredTasks(currentTasks);
      renderTasks(currentTasks);

      // Update workspace headings to reflect student's course
      if (activePlanKicker) {
        activePlanKicker.textContent = `${lastGeneratedPlan.studentName.toUpperCase()}'S STUDY SPRINT`;
      }
      if (activePlanCaption) {
        activePlanCaption.textContent = `${lastGeneratedPlan.subject} Focus Plan`;
      }
      if (workspaceStatusBadge) {
        workspaceStatusBadge.textContent = "Custom Plan Active";
      }

      // Close modal and smoothly scroll user to the live preview
      closeModal();
      const previewSection = document.getElementById("preview");
      if (previewSection) {
        previewSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }


  /* ==========================================================
     7. FOOTER STORAGE STATUS & DATA MANAGEMENT
     ========================================================== */
  if (viewStorageBtn) {
    viewStorageBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const taskCount = currentTasks.length;
      const completedCount = currentTasks.filter((t) => t.completed).length;
      alert(`Academia Storage Status:\n• Saved Tasks: ${taskCount}\n• Completed Tasks: ${completedCount}\n• Storage Mode: LocalStorage (Browser Only)\n• Accounts Required: None`);
    });
  }

  if (clearStorageBtn) {
    clearStorageBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("Reset all saved tasks and plans back to defaults?")) {
        localStorage.removeItem(TASKS_STORAGE_KEY);
        localStorage.removeItem(PLAN_STORAGE_KEY);
        currentTasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
        renderTasks(currentTasks);
        if (activePlanKicker) activePlanKicker.textContent = "TODAY'S STUDY SPRINT";
        if (activePlanCaption) activePlanCaption.textContent = "B.Tech Engineering Core Modules";
        if (workspaceStatusBadge) workspaceStatusBadge.textContent = "Interactive Demo";
        alert("Saved study data cleared. Defaults restored.");
      }
    });
  }

  /* ==========================================================
     8. THEME & APPEARANCE QUICK TOGGLE (Global Sync)
     ========================================================== */
  const themeQuickToggleBtn = document.getElementById("themeQuickToggleBtn");
  if (themeQuickToggleBtn) {
    const updateQuickToggleAttrs = (mode) => {
      const nextModeText = mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
      themeQuickToggleBtn.setAttribute("title", nextModeText);
      themeQuickToggleBtn.setAttribute("aria-label", nextModeText);
    };

    const currentMode = document.documentElement.getAttribute("data-mode") || "light";
    updateQuickToggleAttrs(currentMode);

    themeQuickToggleBtn.addEventListener("click", () => {
      const activeMode = document.documentElement.getAttribute("data-mode") || "light";
      const nextMode = activeMode === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-mode", nextMode);
      try {
        localStorage.setItem("skillsprint_display_mode", nextMode);
      } catch (e) {
        console.warn("Could not save display mode preference", e);
      }
      updateQuickToggleAttrs(nextMode);
    });
  }

});
