/**
 * ==============================================================================
 * ACADEMIA — DASHBOARD & WORKSPACE CONTROLLER (dashboard.js)
 * "Your Student Life, Organized."
 * Clean, production-grade vanilla JavaScript for student workspace.
 * ==============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  console.log("Academia Student Workspace & Task Manager initialized ⚡ Your Student Life, Organized.");

  /* ==========================================================================
     1. STORAGE KEYS & UNIFIED SAMPLE DATA (INDIAN COLLEGE STUDENT)
     ========================================================================== */
  const TASKS_STORAGE_KEY = "skillsprint_tasks_v2";
  const PLAN_STORAGE_KEY = "skillsprint_active_plan_v1";
  const ATTENDANCE_STORAGE_KEY = "skillsprint_attendance_v1";
  const NOTES_STORAGE_KEY = "skillsprint_notes_v1";
  const PLANNER_SESSIONS_KEY = "skillsprint_sessions_v2";
  const DAILY_GOAL_KEY = "skillsprint_daily_goal_v2";

  // Realistic sample tasks tailored for an Indian college student (B.Tech CSE)
  const DEFAULT_TASKS = [
    {
      id: "task-1",
      title: "OS Lab Record Viva Prep",
      subject: "CS 304: Operating Systems",
      description: "Verify semaphore producer-consumer code implementation and prepare viva theory on critical section.",
      dueDate: "2026-11-21", // Tomorrow
      priority: "high",
      completed: false,
      createdAt: Date.now() - 86400000
    },
    {
      id: "task-2",
      title: "DBMS Mini-Project ER to Relational Schema",
      subject: "CS 302: Database Management Systems",
      description: "Convert hotel management ER schema to 3NF/BCNF relational tables with foreign keys and check constraints.",
      dueDate: "2026-11-23",
      priority: "high",
      completed: false,
      createdAt: Date.now() - 172800000
    },
    {
      id: "task-3",
      title: "Fourier Series Assignment Set 3",
      subject: "MA 201: Engineering Mathematics III",
      description: "Solve 5 numerical proofs on Dirichlet conditions, even/odd periodic functions, and half-range cosine expansions.",
      dueDate: "2026-11-24",
      priority: "medium",
      completed: false,
      createdAt: Date.now() - 43200000
    },
    {
      id: "task-4",
      title: "Thevenin & Norton Equivalent Circuit Numericals",
      subject: "EE 101: Basic Electrical Engineering",
      description: "Practice step-by-step loop analysis and maximum power transfer problem set for unit 2 internal assessment.",
      dueDate: "2026-11-18", // OVERDUE (Past date to demonstrate requirement #6)
      priority: "medium",
      completed: false,
      createdAt: Date.now() - 259200000
    },
    {
      id: "task-5",
      title: "Cloud Computing Week 4 Sessional Quiz",
      subject: "NPTEL / Open Elective",
      description: "Complete online portal assignment on virtual machines, KVM, and container orchestration fundamentals.",
      dueDate: "2026-11-28",
      priority: "low",
      completed: true,
      createdAt: Date.now() - 345600000
    }
  ];

  // Default Attendance Tracker (Poornima University B.Tech AI & ML - Sem III, Sec D)
  const DEFAULT_ATTENDANCE = [
    { id: "sub-1", code: "BCECCE3101", name: "Programming in Python", attended: 36, total: 44 },
    { id: "sub-2", code: "BCECCE3102", name: "Data Structures and Algorithms", attended: 30, total: 42 }, // 71.4% (Critical <75%)
    { id: "sub-3", code: "BCECCE3103", name: "Operating System", attended: 34, total: 42 },
    { id: "sub-4", code: "BCECCE3104", name: "Relational Database Management System", attended: 37, total: 44 },
    { id: "sub-5", code: "BAMECE3111", name: "SAS Programming in Viya", attended: 31, total: 38 },
    { id: "sub-6", code: "BUVCVA3106", name: "Introduction to Indian Knowledge System", attended: 20, total: 24 },
    { id: "sub-7", code: "BCESEC3101", name: "Skill Enhancement Course", attended: 18, total: 22 },
    { id: "sub-8", code: "BCEMOC3101", name: "MOOC Course-II", attended: 10, total: 12 },
    { id: "sub-9", code: "BCECRT3101", name: "CRT", attended: 17, total: 20 },
    { id: "sub-10", code: "BCECCE3201", name: "Programming in Python Lab", attended: 14, total: 16 },
    { id: "sub-11", code: "BCECCE3202", name: "Data Structures and Algorithms Lab", attended: 13, total: 16 },
    { id: "sub-12", code: "BCECCE3203", name: "Operating System Lab", attended: 15, total: 16 }
  ];

  // Default Lecture Notes
  const DEFAULT_NOTES = [
    {
      id: "note-1",
      course: "CS 302: Database Management Systems",
      title: "Normalization Rules (3NF vs BCNF)",
      content: "• 3NF: No non-prime attribute is transitively dependent on candidate key.\n• BCNF: For every FD X → Y, X must be a super key.\n• Lossless join decomposition and dependency preservation checks."
    },
    {
      id: "note-2",
      course: "CS 304: Operating Systems",
      title: "Semaphores & Critical Section Synchronization",
      content: "• Binary semaphore acts as a mutex lock (0 or 1).\n• Counting semaphore controls access to resources with multiple instances.\n• Producer-Consumer solution using empty, full, and mutex semaphores."
    },
    {
      id: "note-3",
      course: "MA 201: Engineering Mathematics III",
      title: "Fourier Series Dirichlet Conditions",
      content: "• f(x) must be single-valued, bounded, and periodic with period 2π.\n• It must have a finite number of discontinuities in any one period.\n• Euler's formulas for coefficients a₀, aₙ, and bₙ."
    }
  ];


  /* ==========================================================================
     2. PERSISTENCE HELPERS
     ========================================================================== */
  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(`Error reading ${key} from localStorage:`, e);
    }
    return fallback;
  }

  function saveStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn(`Error writing ${key} to localStorage:`, e);
    }
  }

  // Reactive Stores
  let tasksList = loadStorage(TASKS_STORAGE_KEY, DEFAULT_TASKS);
  let attendanceList = loadStorage(ATTENDANCE_STORAGE_KEY, DEFAULT_ATTENDANCE);
  let notesList = loadStorage(NOTES_STORAGE_KEY, DEFAULT_NOTES);
  let activePlan = loadStorage(PLAN_STORAGE_KEY, null);

  /* Date, Time & Timetable Calculations */
  function formatDateKey(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function timeToMinutes(timeStr) {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function formatTime12h(timeStr) {
    if (!timeStr) return "";
    const [h, m] = timeStr.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
  }

  function formatDuration(minutes) {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
    if (hrs > 0) return `${hrs}h`;
    return `${mins}m`;
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getWeekDays(referenceDate = new Date()) {
    const ref = new Date(referenceDate);
    ref.setHours(0, 0, 0, 0);
    const day = ref.getDay(); // 0 is Sun, 1 is Mon...
    const mondayDiff = ref.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(ref);
    monday.setDate(mondayDiff);
    monday.setHours(0, 0, 0, 0);

    const days = [];
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const fullDayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = formatDateKey(d);
      days.push({
        dateStr,
        shortName: dayNames[i],
        fullName: fullDayNames[i],
        displayDate: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        isToday: dateStr === formatDateKey(new Date())
      });
    }
    return days;
  }

  function generateDefaultSessions(weekDays) {
    return [
      // Monday
      {
        id: "sess-mon-1",
        date: weekDays[0].dateStr,
        startTime: "09:00",
        endTime: "10:30",
        subject: "CS 302: Database Management Systems",
        topic: "Relational Algebra & Normalization Rules (3NF/BCNF)",
        type: "study",
        completed: true
      },
      {
        id: "sess-mon-2",
        date: weekDays[0].dateStr,
        startTime: "11:00",
        endTime: "12:30",
        subject: "CS 304: Operating Systems",
        topic: "Process Scheduling & Deadlock Prevention",
        type: "study",
        completed: true
      },
      {
        id: "sess-mon-3",
        date: weekDays[0].dateStr,
        startTime: "14:00",
        endTime: "15:30",
        subject: "MA 201: Engineering Mathematics III",
        topic: "Fourier Series Half-Range Expansion PYQs",
        type: "revision",
        completed: true
      },
      {
        id: "sess-mon-4",
        date: weekDays[0].dateStr,
        startTime: "17:00",
        endTime: "17:45",
        subject: "Campus / Tea Buffer",
        topic: "Evening Walk & Tea Break Buffer",
        type: "break",
        completed: true
      },

      // Tuesday
      {
        id: "sess-tue-1",
        date: weekDays[1].dateStr,
        startTime: "09:30",
        endTime: "11:00",
        subject: "CS 302: Database Management Systems",
        topic: "SQL Subqueries, Aggregations & View Materialization",
        type: "assignment",
        completed: true
      },
      {
        id: "sess-tue-2",
        date: weekDays[1].dateStr,
        startTime: "11:30",
        endTime: "13:00",
        subject: "EE 101: Basic Electrical Engineering",
        topic: "Thevenin & Norton Theorem Numerical Sets",
        type: "study",
        completed: true
      },
      {
        id: "sess-tue-3",
        date: weekDays[1].dateStr,
        startTime: "15:00",
        endTime: "16:30",
        subject: "CS 304: Operating Systems",
        topic: "Semaphore Implementation & Producer-Consumer Problem",
        type: "revision",
        completed: true
      },

      // Wednesday
      {
        id: "sess-wed-1",
        date: weekDays[2].dateStr,
        startTime: "09:00",
        endTime: "10:30",
        subject: "MA 201: Engineering Mathematics III",
        topic: "Laplace Transforms & Differential Equations",
        type: "study",
        completed: true
      },
      {
        id: "sess-wed-2",
        date: weekDays[2].dateStr,
        startTime: "11:00",
        endTime: "12:00",
        subject: "CS 306: OS Lab",
        topic: "Shell Scripting & Fork/Exec System Calls Record",
        type: "assignment",
        completed: true
      },
      {
        id: "sess-wed-3",
        date: weekDays[2].dateStr,
        startTime: "14:30",
        endTime: "16:00",
        subject: "CS 302: Database Management Systems",
        topic: "Indexing, B+ Trees & Query Execution Plans",
        type: "study",
        completed: true
      },
      {
        id: "sess-wed-4",
        date: weekDays[2].dateStr,
        startTime: "16:30",
        endTime: "17:15",
        subject: "Recharge Buffer",
        topic: "Campus Canteen Refreshment & Active Recall",
        type: "break",
        completed: true
      },

      // Thursday
      {
        id: "sess-thu-1",
        date: weekDays[3].dateStr,
        startTime: "10:00",
        endTime: "11:30",
        subject: "EE 101: Basic Electrical Engineering",
        topic: "AC Circuits, Power Factor & Resonance",
        type: "revision",
        completed: true
      },
      {
        id: "sess-thu-2",
        date: weekDays[3].dateStr,
        startTime: "12:00",
        endTime: "13:30",
        subject: "CS 304: Operating Systems",
        topic: "Virtual Memory, Paging & Page Replacement Algorithms",
        type: "study",
        completed: true
      },
      {
        id: "sess-thu-3",
        date: weekDays[3].dateStr,
        startTime: "15:30",
        endTime: "17:00",
        subject: "CS 302: Database Management Systems",
        topic: "Transaction Management, ACID Properties & Concurrency Control",
        type: "study",
        completed: true
      },

      // Friday (Today)
      {
        id: "sess-fri-1",
        date: weekDays[4].dateStr,
        startTime: "09:00",
        endTime: "10:30",
        subject: "CS 304: Operating Systems",
        topic: "OS Lab Record Viva Prep: Semaphores & Critical Section",
        type: "revision",
        completed: true
      },
      {
        id: "sess-fri-2",
        date: weekDays[4].dateStr,
        startTime: "11:00",
        endTime: "12:30",
        subject: "CS 302: Database Management Systems",
        topic: "Hotel Management ER to Relational Schema Conversion",
        type: "assignment",
        completed: false
      },
      {
        id: "sess-fri-3",
        date: weekDays[4].dateStr,
        startTime: "14:30",
        endTime: "16:00",
        subject: "MA 201: Engineering Mathematics III",
        topic: "Fourier Transform Dirichlet Proofs & Series Numericals",
        type: "study",
        completed: false
      },
      {
        id: "sess-fri-4",
        date: weekDays[4].dateStr,
        startTime: "17:00",
        endTime: "17:45",
        subject: "Evening Buffer",
        topic: "Tea Break & Formula Flashcard Spaced Recall",
        type: "break",
        completed: false
      },

      // Saturday
      {
        id: "sess-sat-1",
        date: weekDays[5].dateStr,
        startTime: "10:00",
        endTime: "12:00",
        subject: "CS 304: Operating Systems",
        topic: "Mid-Semester PYQ Deep Dive (Processes & Threads)",
        type: "revision",
        completed: false
      },
      {
        id: "sess-sat-2",
        date: weekDays[5].dateStr,
        startTime: "14:00",
        endTime: "16:00",
        subject: "CS 302: Database Management Systems",
        topic: "Sessional Test 2 Practice Test & Query Optimization",
        type: "study",
        completed: false
      },
      {
        id: "sess-sat-3",
        date: weekDays[5].dateStr,
        startTime: "17:00",
        endTime: "18:30",
        subject: "EE 101: Basic Electrical Engineering",
        topic: "Maximum Power Transfer & 3-Phase Circuits Problem Set",
        type: "assignment",
        completed: false
      },

      // Sunday
      {
        id: "sess-sun-1",
        date: weekDays[6].dateStr,
        startTime: "10:30",
        endTime: "12:30",
        subject: "MA 201: Engineering Mathematics III",
        topic: "Unit 1-3 Cumulative Sessional Revision",
        type: "revision",
        completed: false
      },
      {
        id: "sess-sun-2",
        date: weekDays[6].dateStr,
        startTime: "15:00",
        endTime: "16:30",
        subject: "NPTEL / Open Elective",
        topic: "Cloud Computing Week 4 Video Notes & Virtual Machines Quiz",
        type: "study",
        completed: false
      },
      {
        id: "sess-sun-3",
        date: weekDays[6].dateStr,
        startTime: "17:30",
        endTime: "18:15",
        subject: "Weekly Retrospective",
        topic: "Review Weekly Progress & Plan Next Week Sprint",
        type: "break",
        completed: false
      }
    ];
  }

  // Planner 2.0 Reactive Stores
  const currentWeekDays = getWeekDays(new Date());
  let plannerSessions = loadStorage(PLANNER_SESSIONS_KEY, null);
  if (!plannerSessions || !Array.isArray(plannerSessions) || plannerSessions.length === 0) {
    plannerSessions = generateDefaultSessions(currentWeekDays);
    saveStorage(PLANNER_SESSIONS_KEY, plannerSessions);
  }

  let dailyGoalTarget = Number(loadStorage(DAILY_GOAL_KEY, 4));
  let activeDayDate = formatDateKey(new Date());
  if (!currentWeekDays.some((d) => d.dateStr === activeDayDate)) {
    activeDayDate = currentWeekDays[0].dateStr;
  }

  function calculateWeeklyStats() {
    const totalsMap = {};
    let totalHours = 0;
    let completedHours = 0;

    plannerSessions.forEach((s) => {
      const durMins = Math.max(0, timeToMinutes(s.endTime) - timeToMinutes(s.startTime));
      const durHrs = durMins / 60;
      totalHours += durHrs;
      if (s.completed) {
        completedHours += durHrs;
      }

      const subj = (s.subject || "General").trim();
      if (!totalsMap[subj]) {
        const parts = subj.split(":");
        const code = parts[0].trim();
        const name = parts.length > 1 ? parts.slice(1).join(":").trim() : subj;
        totalsMap[subj] = {
          subject: subj,
          code,
          name,
          hours: 0,
          completedHours: 0,
          count: 0
        };
      }
      totalsMap[subj].hours += durHrs;
      totalsMap[subj].count += 1;
      if (s.completed) {
        totalsMap[subj].completedHours += durHrs;
      }
    });

    const totals = Object.values(totalsMap).sort((a, b) => b.hours - a.hours);
    return { totals, totalHours, completedHours };
  }


  /* ==========================================================================
     3. OVERDUE DATE UTILITY
     ========================================================================== */
  function evaluateDueDate(dueDateStr, isCompleted) {
    if (!dueDateStr) {
      return { isOverdue: false, isToday: false, formattedDate: "No deadline", statusText: "No deadline" };
    }

    // Reference today at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Parse YYYY-MM-DD or standard date format
    const due = new Date(dueDateStr + (dueDateStr.length === 10 ? "T00:00:00" : ""));
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const formattedDate = due.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });

    if (!isCompleted && diffDays < 0) {
      const overdueDays = Math.abs(diffDays);
      return {
        isOverdue: true,
        isToday: false,
        formattedDate,
        statusText: `Overdue by ${overdueDays} day${overdueDays === 1 ? "" : "s"} (${formattedDate})`
      };
    } else if (!isCompleted && diffDays === 0) {
      return {
        isOverdue: false,
        isToday: true,
        formattedDate,
        statusText: `Due Today (${formattedDate})`
      };
    } else if (!isCompleted && diffDays === 1) {
      return {
        isOverdue: false,
        isToday: false,
        formattedDate,
        statusText: `Due Tomorrow (${formattedDate})`
      };
    } else {
      return {
        isOverdue: false,
        isToday: false,
        formattedDate,
        statusText: `Due: ${formattedDate}`
      };
    }
  }


  /* ==========================================================================
     4. STUDENT PROFILE & WELCOME GREETING
     ========================================================================== */
  const welcomeGreeting = document.getElementById("welcomeGreeting");
  const sidebarStudentName = document.getElementById("sidebarStudentName");
  const studentAvatar = document.getElementById("studentAvatar");

  let studentName = "Prabha Trivedi";
  if (activePlan && activePlan.studentName) {
    studentName = activePlan.studentName;
  }

  const initials = studentName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "RS";

  if (sidebarStudentName) sidebarStudentName.textContent = studentName;
  if (studentAvatar) studentAvatar.textContent = initials;

  const currentHour = new Date().getHours();
  let timeGreeting = "Good afternoon";
  if (currentHour < 12) timeGreeting = "Good morning";
  else if (currentHour >= 17) timeGreeting = "Good evening";

  if (welcomeGreeting) {
    welcomeGreeting.textContent = `${timeGreeting}, ${studentName.split(" ")[0]}.`;
  }


  /* ==========================================================================
     5. SIDEBAR NAVIGATION CONTROLLER
     ========================================================================== */
  const sidebarItems = document.querySelectorAll(".sidebar-item");
  const viewPanels = document.querySelectorAll(".dash-view-panel");
  const currentViewCrumb = document.getElementById("currentViewCrumb");
  const dashSidebar = document.getElementById("dashSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const mobileSidebarToggle = document.getElementById("mobileSidebarToggle");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");

  function switchView(viewName) {
    sidebarItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    viewPanels.forEach((panel) => {
      const isTarget = panel.id === `view-${viewName}`;
      panel.classList.toggle("active", isTarget);
      panel.style.display = isTarget ? "block" : "";
    });

    if (currentViewCrumb) {
      const titles = {
        overview: "Dashboard",
        planner: "Study Planner 2.0",
        tasks: "Task Manager",
        notes: "Smart Notes",
        attendance: "Attendance Tracker",
        settings: "Settings"
      };
      currentViewCrumb.textContent = titles[viewName] || "Dashboard";
    }

    // Dynamic view-specific triggers
    if (viewName === "attendance" && typeof renderAttendance === "function") {
      renderAttendance();
    } else if (viewName === "notes" && typeof renderNotes === "function") {
      renderNotes();
    } else if (viewName === "planner" && typeof renderPlanner2 === "function") {
      renderPlanner2();
    } else if (viewName === "tasks" && typeof renderTasksView === "function") {
      renderTasksView();
    } else if (viewName === "overview" && typeof renderOverviewWidgets === "function") {
      renderOverviewWidgets();
    } else if (viewName === "settings" && typeof renderSettingsView === "function") {
      renderSettingsView();
    }

    closeMobileSidebar();
  }

  sidebarItems.forEach((item) => {
    item.addEventListener("click", () => {
      const v = item.dataset.view;
      if (v) switchView(v);
    });
  });

  function openMobileSidebar() {
    if (dashSidebar) dashSidebar.classList.add("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.add("active");
  }

  function closeMobileSidebar() {
    if (dashSidebar) dashSidebar.classList.remove("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.remove("active");
  }

  if (mobileSidebarToggle) mobileSidebarToggle.addEventListener("click", openMobileSidebar);
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);


  /* ==========================================================================
     6. UNIFIED TASK MANAGER (FULL CRUD, FILTERS, METRICS & PROGRESS)
     ========================================================================== */
  const taskManagementList = document.getElementById("taskManagementList");
  const assignmentQueueList = document.getElementById("assignmentQueueList");
  const dashScheduleList = document.getElementById("dashScheduleList");

  // Metrics elements synchronized across dashboard
  const sidebarTaskCount = document.getElementById("sidebarTaskCount");
  const welcomePendingCount = document.getElementById("welcomePendingCount");
  const topProgressVal = document.getElementById("topProgressVal");
  const dashScheduleStatus = document.getElementById("dashScheduleStatus");

  // Filter counters
  const filterAllCount = document.getElementById("filterAllCount");
  const filterPendingCount = document.getElementById("filterPendingCount");
  const filterCompletedCount = document.getElementById("filterCompletedCount");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const taskSearchInput = document.getElementById("taskSearchInput");

  let activeFilter = "all";
  let activeSearchQuery = "";

  // Synchronize all metrics from the single tasksList
  function syncTaskMetrics() {
    const total = tasksList.length;
    const completed = tasksList.filter((t) => t.completed).length;
    const pending = total - completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    if (sidebarTaskCount) sidebarTaskCount.textContent = pending;
    if (welcomePendingCount) welcomePendingCount.textContent = `${pending} task${pending === 1 ? "" : "s"}`;
    if (topProgressVal) topProgressVal.textContent = `${percent}%`;

    if (filterAllCount) filterAllCount.textContent = total;
    if (filterPendingCount) filterPendingCount.textContent = pending;
    if (filterCompletedCount) filterCompletedCount.textContent = completed;
  }

  // Toggle completion of any task
  function toggleTaskState(taskId) {
    tasksList = tasksList.map((task) => {
      if (task.id === taskId) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    saveStorage(TASKS_STORAGE_KEY, tasksList);
    renderAllTaskViews();
  }

  // Delete a task
  function deleteTask(taskId) {
    const taskToDelete = tasksList.find((t) => t.id === taskId);
    const title = taskToDelete ? taskToDelete.title : "this task";
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      tasksList = tasksList.filter((t) => t.id !== taskId);
      saveStorage(TASKS_STORAGE_KEY, tasksList);
      renderAllTaskViews();
    }
  }

  // Render the dedicated Tasks View list with filters and search
  function renderTasksView() {
    if (!taskManagementList) return;
    taskManagementList.innerHTML = "";

    // 1. Filter by category
    let filtered = tasksList;
    if (activeFilter === "pending") filtered = tasksList.filter((t) => !t.completed);
    else if (activeFilter === "completed") filtered = tasksList.filter((t) => t.completed);
    else if (activeFilter === "high") filtered = tasksList.filter((t) => t.priority === "high");
    else if (activeFilter === "medium") filtered = tasksList.filter((t) => t.priority === "medium");
    else if (activeFilter === "low") filtered = tasksList.filter((t) => t.priority === "low");

    // 2. Filter by search query
    if (activeSearchQuery.trim() !== "") {
      const q = activeSearchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      taskManagementList.innerHTML = `<div class="empty-state-notice">No tasks found matching current filter or search.</div>`;
      return;
    }

    filtered.forEach((task) => {
      const dueInfo = evaluateDueDate(task.dueDate, task.completed);

      const row = document.createElement("div");
      row.className = `task-management-row ${task.completed ? "completed" : ""} ${dueInfo.isOverdue ? "is-overdue" : ""}`;
      row.dataset.id = task.id;

      // Checkbox
      const checkBtn = document.createElement("button");
      checkBtn.className = "task-check";
      checkBtn.setAttribute("aria-label", task.completed ? "Mark pending" : "Mark completed");
      checkBtn.textContent = task.completed ? "✓" : "";
      checkBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleTaskState(task.id);
      });

      // Task Info Body
      const infoWrap = document.createElement("div");
      infoWrap.className = "task-mgmt-info";

      const titleWrap = document.createElement("div");
      titleWrap.className = "task-mgmt-title-wrap";

      const courseBadge = document.createElement("span");
      courseBadge.className = "task-course-tag";
      courseBadge.textContent = task.subject.split(/[:\s-]+/)[0] || "COURSE";

      const titleSpan = document.createElement("span");
      titleSpan.className = "task-mgmt-title";
      titleSpan.textContent = task.title;

      titleWrap.appendChild(courseBadge);
      titleWrap.appendChild(titleSpan);

      // Description (if present)
      if (task.description) {
        const descP = document.createElement("p");
        descP.className = "task-mgmt-desc";
        descP.textContent = task.description;
        titleWrap.appendChild(descP);
      }

      // Due line & Overdue notice
      const dueLine = document.createElement("div");
      dueLine.className = `task-mgmt-due-line ${dueInfo.isOverdue ? "overdue-text" : ""}`;
      dueLine.textContent = dueInfo.statusText;

      // Overdue badge tag
      if (dueInfo.isOverdue) {
        const overduePill = document.createElement("span");
        overduePill.className = "badge-status tag-overdue";
        overduePill.textContent = "OVERDUE";
        dueLine.appendChild(overduePill);
      } else if (dueInfo.isToday) {
        const todayPill = document.createElement("span");
        todayPill.className = "badge-status tag-due-today";
        todayPill.textContent = "DUE TODAY";
        dueLine.appendChild(todayPill);
      }

      infoWrap.appendChild(titleWrap);
      infoWrap.appendChild(dueLine);

      // Priority Tag
      const priorityTag = document.createElement("span");
      priorityTag.className = `priority-tag tag-${task.priority}`;
      priorityTag.textContent = task.priority.toUpperCase();

      // Action Buttons (Edit & Delete)
      const actionsWrap = document.createElement("div");
      actionsWrap.className = "task-mgmt-actions";

      const editBtn = document.createElement("button");
      editBtn.className = "task-action-btn";
      editBtn.textContent = "Edit";
      editBtn.title = "Edit task details";
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEditTaskModal(task);
      });

      const delBtn = document.createElement("button");
      delBtn.className = "task-action-btn task-delete-btn-styled";
      delBtn.textContent = "Delete";
      delBtn.title = "Delete task";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteTask(task.id);
      });

      actionsWrap.appendChild(priorityTag);
      actionsWrap.appendChild(editBtn);
      actionsWrap.appendChild(delBtn);

      row.appendChild(checkBtn);
      row.appendChild(infoWrap);
      row.appendChild(actionsWrap);

      taskManagementList.appendChild(row);
    });
  }

  // Render the Overview widgets from plannerSessions and tasksList
  function renderOverviewWidgets() {
    // 1. Overview Focus Schedule (Today's Study Sessions from Planner 2.0)
    if (dashScheduleList) {
      dashScheduleList.innerHTML = "";
      const todayKey = formatDateKey(new Date());
      const todaySessions = plannerSessions
        .filter((s) => s.date === todayKey)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

      if (todaySessions.length === 0) {
        dashScheduleList.innerHTML = `
          <div class="empty-state-notice" style="padding: 1.25rem; text-align: center;">
            <p>No study sessions scheduled for today (${new Date().toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}).</p>
            <button class="btn btn-secondary btn-sm" style="margin-top: 0.6rem;" id="dashGoToPlannerBtn">+ Open Study Planner</button>
          </div>
        `;
        const btn = document.getElementById("dashGoToPlannerBtn");
        if (btn) btn.addEventListener("click", () => switchView("planner"));
        if (dashScheduleStatus) dashScheduleStatus.textContent = "0 Blocks";
      } else {
        const doneCount = todaySessions.filter((s) => s.completed).length;
        const pct = Math.round((doneCount / todaySessions.length) * 100);
        if (dashScheduleStatus) {
          dashScheduleStatus.textContent = `${doneCount} of ${todaySessions.length} done (${pct}%)`;
        }

        todaySessions.forEach((session) => {
          const durMins = Math.max(0, timeToMinutes(session.endTime) - timeToMinutes(session.startTime));
          const item = document.createElement("div");
          item.className = `dash-schedule-item ${session.completed ? "completed" : ""}`;
          item.style.cursor = "pointer";

          const checkBtn = document.createElement("button");
          checkBtn.className = "task-check";
          checkBtn.setAttribute("aria-label", session.completed ? "Mark pending" : "Mark completed");
          checkBtn.textContent = session.completed ? "✓" : "";
          checkBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleSessionCompleted(session.id);
          });

          const content = document.createElement("div");
          content.className = "schedule-item-content";

          const titleWrap = document.createElement("div");
          titleWrap.className = "schedule-title-wrap";

          const code = document.createElement("span");
          code.className = "task-course-tag";
          code.textContent = session.subject.split(/[:\s-]+/)[0] || "COURSE";

          const title = document.createElement("span");
          title.className = "schedule-title";
          title.textContent = session.topic;

          titleWrap.appendChild(code);
          titleWrap.appendChild(title);

          const time = document.createElement("span");
          time.className = "schedule-time-meta";
          time.textContent = `${formatTime12h(session.startTime)} - ${formatTime12h(session.endTime)} (${formatDuration(durMins)}) • ${session.subject}`;

          content.appendChild(titleWrap);
          content.appendChild(time);

          const badge = document.createElement("span");
          if (session.completed) {
            badge.className = "badge-status tag-done";
            badge.textContent = "Done";
          } else {
            badge.className = `badge-status tag-${session.type || "active"}`;
            badge.textContent = (session.type || "Study").toUpperCase();
          }

          item.appendChild(checkBtn);
          item.appendChild(content);
          item.appendChild(badge);

          item.addEventListener("click", () => toggleSessionCompleted(session.id));
          dashScheduleList.appendChild(item);
        });
      }
    }

    // 2. Overview Pending Assignments Queue
    if (assignmentQueueList) {
      assignmentQueueList.innerHTML = "";
      const pendingItems = tasksList.filter((t) => !t.completed).slice(0, 4);

      if (pendingItems.length === 0) {
        assignmentQueueList.innerHTML = `<div class="empty-state-notice">All pending assignments completed! Excellent job.</div>`;
      } else {
        pendingItems.forEach((item) => {
          const dueInfo = evaluateDueDate(item.dueDate, item.completed);
          const row = document.createElement("div");
          row.className = `assignment-item ${dueInfo.isOverdue ? "is-overdue" : ""}`;

          const dot = document.createElement("span");
          dot.className = `priority-dot ${item.priority === "high" || dueInfo.isOverdue ? "dot-urgent" : ""}`;

          const details = document.createElement("div");
          details.className = "assignment-details";

          const title = document.createElement("span");
          title.className = "assignment-title";
          title.textContent = item.title;

          const meta = document.createElement("span");
          meta.className = `assignment-meta ${dueInfo.isOverdue ? "overdue-text" : ""}`;
          meta.textContent = `${item.subject} • ${dueInfo.statusText}`;

          details.appendChild(title);
          details.appendChild(meta);

          const tag = document.createElement("span");
          tag.className = `priority-tag tag-${item.priority}`;
          tag.textContent = item.priority.toUpperCase();

          row.appendChild(dot);
          row.appendChild(details);
          row.appendChild(tag);

          row.addEventListener("click", () => toggleTaskState(item.id));
          assignmentQueueList.appendChild(row);
        });
      }
    }

    // 3. Overview Weekly Velocity & Mastery from Planner 2.0
    const overviewWeeklyHoursMetric = document.getElementById("overviewWeeklyHoursMetric");
    const overviewWeeklyHoursBar = document.getElementById("overviewWeeklyHoursBar");
    const overviewCourseMasteryList = document.getElementById("overviewCourseMasteryList");

    const { totals: subjectTotals, totalHours: weeklyTotalHours } = calculateWeeklyStats();
    const weeklyTarget = dailyGoalTarget * 6; // 6 days target
    const weeklyPct = weeklyTarget > 0 ? Math.min(100, Math.round((weeklyTotalHours / weeklyTarget) * 100)) : 0;

    if (overviewWeeklyHoursMetric) {
      overviewWeeklyHoursMetric.textContent = `${weeklyTotalHours.toFixed(1)} / ${weeklyTarget.toFixed(0)} hrs (${weeklyPct}%)`;
    }
    if (overviewWeeklyHoursBar) {
      overviewWeeklyHoursBar.style.width = `${weeklyPct}%`;
    }

    if (overviewCourseMasteryList && subjectTotals.length > 0) {
      overviewCourseMasteryList.innerHTML = "";
      subjectTotals.slice(0, 4).forEach((st) => {
        const pct = st.hours > 0 ? Math.round((st.completedHours / st.hours) * 100) : 0;
        const row = document.createElement("div");
        row.className = "course-mastery-row";
        row.innerHTML = `
          <div class="course-mastery-info">
            <span class="course-code-badge">${st.code}</span>
            <span class="course-name-text">${st.name}</span>
          </div>
          <span class="course-percent-val">${pct}% (${st.completedHours.toFixed(1)}/${st.hours.toFixed(1)}h)</span>
        `;
        overviewCourseMasteryList.appendChild(row);
      });
    }
  }

  // Combined render
  function renderAllTaskViews() {
    syncTaskMetrics();
    renderTasksView();
    renderOverviewWidgets();
  }

  // Filter tab events
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter || "all";
      renderTasksView();
    });
  });

  // Search input events
  if (taskSearchInput) {
    taskSearchInput.addEventListener("input", (e) => {
      activeSearchQuery = e.target.value;
      renderTasksView();
    });
  }

  // Initial task render
  renderAllTaskViews();


  /* ==========================================================================
     7. MODAL: CREATE & EDIT TASK WITH FORM VALIDATION
     ========================================================================== */
  const newTaskModal = document.getElementById("newTaskModal");
  const quickNewTaskBtn = document.getElementById("quickNewTaskBtn");
  const cardAddTaskBtn = document.getElementById("cardAddTaskBtn");
  const tasksAddBtn = document.getElementById("tasksAddBtn");
  const closeNewTaskModalBtn = document.getElementById("closeNewTaskModalBtn");
  const newTaskForm = document.getElementById("newTaskForm");

  // Form inputs
  const editTaskId = document.getElementById("editTaskId");
  const taskTitleInput = document.getElementById("taskTitleInput");
  const taskCourseInput = document.getElementById("taskCourseInput");
  const taskDescInput = document.getElementById("taskDescInput");
  const taskDueDateInput = document.getElementById("taskDueDateInput");
  const taskPriorityInput = document.getElementById("taskPriorityInput");
  const taskModalTitle = document.getElementById("taskModalTitle");
  const taskModalSubtitle = document.getElementById("taskModalSubtitle");
  const taskModalTag = document.getElementById("taskModalTag");
  const taskSubmitBtn = document.getElementById("taskSubmitBtn");

  // Form error elements
  const taskTitleError = document.getElementById("taskTitleError");
  const taskSubjectError = document.getElementById("taskSubjectError");
  const taskDateError = document.getElementById("taskDateError");

  function clearTaskErrors() {
    [taskTitleError, taskSubjectError, taskDateError].forEach((err) => {
      if (err) {
        err.textContent = "";
        err.classList.remove("visible");
      }
    });
    [taskTitleInput, taskCourseInput, taskDueDateInput].forEach((inp) => {
      if (inp) inp.classList.remove("input-error");
    });
  }

  // Real-time error clearing as user types
  if (taskTitleInput) {
    taskTitleInput.addEventListener("input", () => {
      if (taskTitleInput.value.trim().length >= 3) {
        if (taskTitleError) taskTitleError.classList.remove("visible");
        taskTitleInput.classList.remove("input-error");
      }
    });
  }

  if (taskCourseInput) {
    taskCourseInput.addEventListener("input", () => {
      if (taskCourseInput.value.trim().length >= 2) {
        if (taskSubjectError) taskSubjectError.classList.remove("visible");
        taskCourseInput.classList.remove("input-error");
      }
    });
  }

  if (taskDueDateInput) {
    taskDueDateInput.addEventListener("input", () => {
      if (taskDueDateInput.value) {
        if (taskDateError) taskDateError.classList.remove("visible");
        taskDueDateInput.classList.remove("input-error");
      }
    });
  }

  // Open modal in CREATE mode
  function openCreateTaskModal() {
    if (!newTaskModal) return;
    clearTaskErrors();
    if (newTaskForm) newTaskForm.reset();
    if (editTaskId) editTaskId.value = "";
    if (taskModalTag) taskModalTag.textContent = "NEW TASK";
    if (taskModalTitle) taskModalTitle.textContent = "Create Assignment or Task";
    if (taskModalSubtitle) taskModalSubtitle.textContent = "Add a coursework deadline to your student queue.";
    if (taskSubmitBtn) taskSubmitBtn.textContent = "Save Task to Queue";

    // Set default due date to tomorrow's date
    if (taskDueDateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      taskDueDateInput.value = tomorrow.toISOString().split("T")[0];
    }

    newTaskModal.classList.add("active");
    if (taskTitleInput) setTimeout(() => taskTitleInput.focus(), 80);
  }

  // Open modal in EDIT mode
  function openEditTaskModal(task) {
    if (!newTaskModal) return;
    clearTaskErrors();
    if (editTaskId) editTaskId.value = task.id;
    if (taskModalTag) taskModalTag.textContent = "EDIT TASK";
    if (taskModalTitle) taskModalTitle.textContent = "Edit Assignment Details";
    if (taskModalSubtitle) taskModalSubtitle.textContent = "Update due dates, priority, or instructions.";
    if (taskSubmitBtn) taskSubmitBtn.textContent = "Update Task";

    if (taskTitleInput) taskTitleInput.value = task.title;
    if (taskCourseInput) taskCourseInput.value = task.subject;
    if (taskDescInput) taskDescInput.value = task.description || "";
    if (taskDueDateInput) taskDueDateInput.value = task.dueDate || "";
    if (taskPriorityInput) taskPriorityInput.value = task.priority || "medium";

    newTaskModal.classList.add("active");
    if (taskTitleInput) setTimeout(() => taskTitleInput.focus(), 80);
  }

  function closeTaskModal() {
    if (newTaskModal) {
      newTaskModal.classList.remove("active");
      clearTaskErrors();
      if (newTaskForm) newTaskForm.reset();
      if (editTaskId) editTaskId.value = "";
    }
  }

  if (quickNewTaskBtn) quickNewTaskBtn.addEventListener("click", openCreateTaskModal);
  if (cardAddTaskBtn) cardAddTaskBtn.addEventListener("click", openCreateTaskModal);
  if (tasksAddBtn) tasksAddBtn.addEventListener("click", openCreateTaskModal);
  if (closeNewTaskModalBtn) closeNewTaskModalBtn.addEventListener("click", closeTaskModal);

  // Form submission: handles both Create and Update
  if (newTaskForm) {
    newTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearTaskErrors();

      const title = taskTitleInput ? taskTitleInput.value.trim() : "";
      const subject = taskCourseInput ? taskCourseInput.value.trim() : "";
      const desc = taskDescInput ? taskDescInput.value.trim() : "";
      const dueDate = taskDueDateInput ? taskDueDateInput.value : "";
      const priority = taskPriorityInput ? taskPriorityInput.value : "medium";
      const editingId = editTaskId ? editTaskId.value : "";

      let hasError = false;

      // Validation 1: Title
      if (!title || title.length < 3) {
        if (taskTitleError) {
          taskTitleError.textContent = "Please enter a task title (at least 3 characters).";
          taskTitleError.classList.add("visible");
        }
        if (taskTitleInput) {
          taskTitleInput.classList.add("input-error");
          taskTitleInput.focus();
        }
        hasError = true;
      }

      // Validation 2: Subject
      if (!subject || subject.length < 2) {
        if (taskSubjectError) {
          taskSubjectError.textContent = "Please enter a course code (e.g. CS 302: DBMS).";
          taskSubjectError.classList.add("visible");
        }
        if (taskCourseInput) {
          taskCourseInput.classList.add("input-error");
          if (!hasError) taskCourseInput.focus();
        }
        hasError = true;
      }

      // Validation 3: Due Date
      if (!dueDate) {
        if (taskDateError) {
          taskDateError.textContent = "Please select a due date.";
          taskDateError.classList.add("visible");
        }
        if (taskDueDateInput) {
          taskDueDateInput.classList.add("input-error");
          if (!hasError) taskDueDateInput.focus();
        }
        hasError = true;
      }

      if (hasError) return;

      if (editingId) {
        // UPDATE EXISTING TASK
        tasksList = tasksList.map((t) => {
          if (t.id === editingId) {
            return {
              ...t,
              title,
              subject,
              description: desc,
              dueDate,
              priority
            };
          }
          return t;
        });
      } else {
        // CREATE NEW TASK
        const newTask = {
          id: `task-${Date.now()}`,
          title,
          subject,
          description: desc,
          dueDate,
          priority,
          completed: false,
          createdAt: Date.now()
        };
        tasksList.unshift(newTask);
      }

      saveStorage(TASKS_STORAGE_KEY, tasksList);
      renderAllTaskViews();
      closeTaskModal();
    });
  }


  /* ==========================================================================
   8. SMART ATTENDANCE TRACKER & RECOVERY ENGINE (Milestone 5)
   ========================================================================== */

  // ── Storage Keys (ATTENDANCE_STORAGE_KEY is declared at top of file) ────────
  const ATTENDANCE_CONFIG_KEY = "skillsprint_attendance_config_v2";
  const ATTENDANCE_LOG_KEY = "skillsprint_attendance_logs_v2";

  // ── Poornima University Academic Configuration (B.Tech AI & ML - Sem III, Sec D) ──
  const DEFAULT_ATT_SUBJECTS = [
    { id: "sub-1", code: "BCECCE3101", name: "Programming in Python", faculty: "Dr. Amit Kumar", type: "Theory" },
    { id: "sub-2", code: "BCECCE3102", name: "Data Structures and Algorithms", faculty: "Dr. Sanjay Meena", type: "Theory" },
    { id: "sub-3", code: "BCECCE3103", name: "Operating System", faculty: "Dr. Ritu Verma", type: "Theory" },
    { id: "sub-4", code: "BCECCE3104", name: "Relational Database Management System", faculty: "Dr. Neha Agarwal", type: "Theory" },
    { id: "sub-5", code: "BAMECE3111", name: "SAS Programming in Viya", faculty: "Er. Vikas Choudhary", type: "Theory" },
    { id: "sub-6", code: "BUVCVA3106", name: "Introduction to Indian Knowledge System", faculty: "Dr. Manoj Joshi", type: "Theory" },
    { id: "sub-7", code: "BCESEC3101", name: "Skill Enhancement Course", faculty: "Faculty Coordinator", type: "Skill" },
    { id: "sub-8", code: "BCEMOC3101", name: "MOOC Course-II", faculty: "Online Mentor", type: "MOOC" },
    { id: "sub-9", code: "BCECRT3101", name: "CRT", faculty: "Training Cell", type: "Placement" },
    { id: "sub-10", code: "BCECCE3201", name: "Programming in Python Lab", faculty: "Dr. Amit Kumar / Er. S. Sen", isLab: true, type: "Laboratory" },
    { id: "sub-11", code: "BCECCE3202", name: "Data Structures and Algorithms Lab", faculty: "Dr. Sanjay Meena", isLab: true, type: "Laboratory" },
    { id: "sub-12", code: "BCECCE3203", name: "Operating System Lab", faculty: "Dr. Ritu Verma", isLab: true, type: "Laboratory" }
  ];

  const DEFAULT_TIMETABLE = {
    Monday: [
      { id: "tt-mon-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-10", isLab: true, labConsecutive: true },
      { id: "tt-mon-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-10", isLab: true, labConsecutive: true },
      { id: "tt-mon-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-2", isLab: false },
      { id: "tt-mon-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-4", isLab: false },
      { id: "tt-mon-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-5", isLab: false }
    ],
    Tuesday: [
      { id: "tt-tue-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-11", isLab: true, labConsecutive: true },
      { id: "tt-tue-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-11", isLab: true, labConsecutive: true },
      { id: "tt-tue-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-1", isLab: false },
      { id: "tt-tue-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-3", isLab: false },
      { id: "tt-tue-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-7", isLab: false }
    ],
    Wednesday: [
      { id: "tt-wed-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-12", isLab: true, labConsecutive: true },
      { id: "tt-wed-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-12", isLab: true, labConsecutive: true },
      { id: "tt-wed-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-5", isLab: false },
      { id: "tt-wed-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-2", isLab: false },
      { id: "tt-wed-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-1", isLab: false }
    ],
    Thursday: [
      { id: "tt-thu-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-3", isLab: false },
      { id: "tt-thu-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-4", isLab: false },
      { id: "tt-thu-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-1", isLab: false },
      { id: "tt-thu-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-6", isLab: false },
      { id: "tt-thu-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-9", isLab: false }
    ],
    Friday: [
      { id: "tt-fri-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-2", isLab: false },
      { id: "tt-fri-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-1", isLab: false },
      { id: "tt-fri-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-3", isLab: false },
      { id: "tt-fri-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-4", isLab: false },
      { id: "tt-fri-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-8", isLab: false }
    ],
    Saturday: [
      { id: "tt-sat-1", period: 1, startTime: "08:00", endTime: "08:55", subjectId: "sub-3", isLab: false },
      { id: "tt-sat-2", period: 2, startTime: "08:55", endTime: "09:50", subjectId: "sub-2", isLab: false },
      { id: "tt-sat-3", period: 3, startTime: "09:50", endTime: "10:45", subjectId: "sub-6", isLab: false },
      { id: "tt-sat-4", period: 4, startTime: "11:00", endTime: "11:55", subjectId: "sub-7", isLab: false },
      { id: "tt-sat-5", period: 5, startTime: "11:55", endTime: "12:50", subjectId: "sub-9", isLab: false, isUncertain: true }
    ],
    Sunday: []
  };

  const DEFAULT_ATT_CONFIG = {
    university: "Poornima University, Jaipur",
    course: "B.Tech Artificial Intelligence & Machine Learning",
    semester: "III",
    section: "D",
    academicYear: "2026-27",
    isOnboarded: true,
    minAttendancePct: 75,
    classesPerDay: 5,
    subjects: DEFAULT_ATT_SUBJECTS,
    timetable: DEFAULT_TIMETABLE
  };

  // Generate realistic past logs to seed Poornima University semester history
  function generateDefaultAttendanceLogs(config) {
    const logs = [];
    const today = new Date();
    // Targeted counts matching real semester progress with DSA (sub-2) in critical recovery zone (<75%)
    const subjectStatsTarget = {
      "sub-1": { total: 44, attended: 36 }, // Python: 81.8%
      "sub-2": { total: 42, attended: 30 }, // DSA: 71.4% (Critical! Below 75% target)
      "sub-3": { total: 42, attended: 34 }, // OS: 81.0%
      "sub-4": { total: 44, attended: 37 }, // RDBMS: 84.1%
      "sub-5": { total: 38, attended: 31 }, // SAS Viya: 81.6%
      "sub-6": { total: 24, attended: 20 }, // IKS: 83.3%
      "sub-7": { total: 22, attended: 18 }, // Skill Enhancement: 81.8%
      "sub-8": { total: 12, attended: 10 }, // MOOC Course-II: 83.3%
      "sub-9": { total: 20, attended: 17 }, // CRT: 85.0%
      "sub-10": { total: 16, attended: 14 }, // Python Lab: 87.5%
      "sub-11": { total: 16, attended: 13 }, // DSA Lab: 81.3%
      "sub-12": { total: 16, attended: 15 }  // OS Lab: 93.8%
    };
    const runningStats = {};
    Object.keys(subjectStatsTarget).forEach(k => {
      runningStats[k] = { total: 0, attended: 0 };
    });

    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    for (let dayOffset = 42; dayOffset >= 1; dayOffset--) {
      const pastDate = new Date(today);
      pastDate.setDate(today.getDate() - dayOffset);
      const dateKey = formatDateKey(pastDate);
      const dayName = dayNames[pastDate.getDay()];
      const periodsForDay = (config.timetable && config.timetable[dayName]) || [];

      periodsForDay.forEach(p => {
        const subId = p.subjectId;
        const target = subjectStatsTarget[subId] || { total: 20, attended: 16 };
        if (!runningStats[subId]) runningStats[subId] = { total: 0, attended: 0 };
        const current = runningStats[subId];

        if (current.total < target.total) {
          current.total++;
          const remainingTotal = target.total - current.total;
          const remainingAttended = target.attended - current.attended;
          let status = "present";
          if (remainingAttended < remainingTotal && Math.random() < 0.25) {
            status = "absent";
          } else if (current.attended < target.attended) {
            status = "present";
            current.attended++;
          } else {
            status = "absent";
          }

          logs.push({
            id: `att-log-${dateKey}-p${p.period}`,
            date: dateKey,
            period: p.period,
            startTime: p.startTime,
            endTime: p.endTime,
            subjectId: subId,
            status: status,
            timestamp: pastDate.getTime()
          });
        }
      });
    }

    return logs;
  }

  // ── Reactive Stores & Auto-Migration ───────────────────────────────────────
  let attConfig = loadStorage(ATTENDANCE_CONFIG_KEY, null);
  const isObsoleteConfig = !attConfig || !attConfig.subjects || attConfig.subjects.length === 0 ||
    attConfig.subjects.some(s => s.code === "CS 302" || s.code === "CS 304" || s.code === "EE 101" || s.code === "BCESEP3101") ||
    !attConfig.subjects.some(s => s.code === "BCESEC3101");

  if (isObsoleteConfig) {
    attConfig = JSON.parse(JSON.stringify(DEFAULT_ATT_CONFIG));
    saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
  }

  let attendanceLogs = loadStorage(ATTENDANCE_LOG_KEY, null);
  const isObsoleteLogs = !attendanceLogs || !Array.isArray(attendanceLogs) || attendanceLogs.length === 0 ||
    isObsoleteConfig || attendanceLogs.some(l => l.subjectId && !attConfig.subjects.some(s => s.id === l.subjectId));

  if (isObsoleteLogs) {
    attendanceLogs = generateDefaultAttendanceLogs(attConfig);
    saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
  }

  // Active recovery target (defaults to config min percentage, e.g. 75%)
  let currentRecoveryTarget = Number(attConfig.minAttendancePct) || 75;
  let activeMarkingDate = formatDateKey(new Date());

  // ── Compute Subject-wise Statistics & Sync ─────────────────────────────────
  function calculateAttendanceStats() {
    const subjectsMap = {};
    (attConfig.subjects || []).forEach(sub => {
      subjectsMap[sub.id] = {
        id: sub.id,
        code: sub.code,
        name: sub.name,
        attended: 0,
        conducted: 0,
        absent: 0,
        notConducted: 0,
        pct: 0
      };
    });

    attendanceLogs.forEach(entry => {
      const sub = subjectsMap[entry.subjectId];
      if (sub) {
        if (entry.status === "present") {
          sub.attended++;
          sub.conducted++;
        } else if (entry.status === "absent") {
          sub.absent++;
          sub.conducted++;
        } else if (entry.status === "not_conducted") {
          sub.notConducted++;
        }
      }
    });

    const subjectsList = Object.values(subjectsMap);
    let totalAttended = 0;
    let totalConducted = 0;
    let totalAbsent = 0;
    let criticalCount = 0;
    let attentionCount = 0;

    subjectsList.forEach(s => {
      s.pct = s.conducted > 0 ? Math.round((s.attended / s.conducted) * 1000) / 10 : 0;
      totalAttended += s.attended;
      totalConducted += s.conducted;
      totalAbsent += s.absent;

      if (s.conducted > 0) {
        if (s.pct < currentRecoveryTarget) {
          criticalCount++;
        } else if (s.pct < currentRecoveryTarget + 5) {
          attentionCount++;
        }
      }
    });

    const overallPct = totalConducted > 0 ? Math.round((totalAttended / totalConducted) * 1000) / 10 : 0;

    // Convert to legacy attendanceList format to keep overview & external references intact
    attendanceList = subjectsList.map(s => ({
      id: s.id,
      code: s.code,
      name: s.name,
      attended: s.attended,
      total: s.conducted,
      pct: s.pct
    }));
    saveStorage(ATTENDANCE_STORAGE_KEY, attendanceList);

    return {
      subjectsList,
      totalAttended,
      totalConducted,
      totalAbsent,
      overallPct,
      criticalCount,
      attentionCount
    };
  }

  // ── Smart Class-Missing & Recovery Formula Implementation (Part 4) ────────
  // Maximum Absences = floor((attended / target) - conducted)
  // Required Classes = ceil((target * conducted - attended) / (1 - target))
  function calculateRecovery(attended, conducted, targetPercent) {
    if (!conducted || conducted === 0) {
      return {
        status: "no_data",
        required: 0,
        safeBunks: 0,
        projectedPct: 0,
        message: "No classes conducted yet for this course."
      };
    }

    const target = targetPercent / 100;
    const currentPct = (attended / conducted) * 100;

    if (currentPct < targetPercent) {
      if (target >= 1) {
        return {
          status: "impossible",
          required: 999,
          safeBunks: 0,
          projectedPct: Math.round(currentPct * 10) / 10,
          message: "100% attendance is mathematically impossible due to previous absences."
        };
      }
      const rawRequired = (target * conducted - attended) / (1 - target);
      const required = Math.max(1, Math.ceil(rawRequired));
      const projected = Math.round(((attended + required) / (conducted + required)) * 1000) / 10;
      return {
        status: "critical",
        required,
        safeBunks: 0,
        projectedPct: projected,
        message: `Attendance is below target (${Math.round(currentPct * 10) / 10}% < ${targetPercent}%). <strong>0 safe absences</strong>. Must attend next <strong>${required}</strong> consecutive classes without missing any to reach ${targetPercent}%.`
      };
    } else if (currentPct > targetPercent) {
      const rawSafe = Math.floor((attended / target) - conducted);
      const safeBunks = Math.max(0, rawSafe);
      return {
        status: "safe",
        required: 0,
        safeBunks,
        projectedPct: Math.round(currentPct * 10) / 10,
        message: safeBunks > 0
          ? `Safe Absence Buffer: You can safely miss up to <strong>${safeBunks}</strong> class${safeBunks === 1 ? "" : "es"} consecutively and remain at or above ${targetPercent}%.`
          : `On track at ${Math.round(currentPct * 10) / 10}%. <strong>0 safe absences</strong> available without dropping below ${targetPercent}%.`
      };
    } else {
      return {
        status: "exact",
        required: 0,
        safeBunks: 0,
        projectedPct: targetPercent,
        message: `Attendance is exactly at target (${targetPercent}%). <strong>0 safe absences</strong>: missing any upcoming class will breach the minimum threshold.`
      };
    }
  }

  // ── UI References ──────────────────────────────────────────────────────────
  const attendanceAlertBadge = document.getElementById("attendanceAlertBadge");
  const overallAttendanceVal = document.getElementById("overallAttendanceVal");
  const attendanceSummaryList = document.getElementById("attendanceSummaryList");
  const attendanceCardsGrid = document.getElementById("attendanceCardsGrid");
  const resetAttendanceBtn = document.getElementById("resetAttendanceBtn");
  const openAttSetupBtn = document.getElementById("openAttSetupBtn");

  // Summary Metrics Elements
  const attOverallPercent = document.getElementById("attOverallPercent");
  const attOverallStatusChip = document.getElementById("attOverallStatusChip");
  const attOverallCriteriaLabel = document.getElementById("attOverallCriteriaLabel");
  const attTotalAttended = document.getElementById("attTotalAttended");
  const attTotalConducted = document.getElementById("attTotalConducted");
  const attTotalAbsent = document.getElementById("attTotalAbsent");
  const attendanceWarningBanner = document.getElementById("attendanceWarningBanner");

  // AI Attendance Advisor Elements (Part 3 & 6)
  const aiAttendanceAdvisorCard = document.getElementById("aiAttendanceAdvisorCard");
  const aiCurrentTargetBadge = document.getElementById("aiCurrentTargetBadge");
  const aiChangeTargetQuickBtn = document.getElementById("aiChangeTargetQuickBtn");
  const aiChatStream = document.getElementById("aiChatStream");
  const aiAdvisorInput = document.getElementById("aiAdvisorInput");
  const aiAdvisorSendBtn = document.getElementById("aiAdvisorSendBtn");
  const aiPromptChips = document.querySelectorAll(".ai-prompt-chip");

  // Leave Impact Simulator Elements (Part 5)
  const leaveSimulatorCard = document.getElementById("leaveSimulatorCard");
  const simDateSelect = document.getElementById("simDateSelect");
  const simCustomMissCount = document.getElementById("simCustomMissCount");
  const simMinusBtn = document.getElementById("simMinusBtn");
  const simPlusBtn = document.getElementById("simPlusBtn");
  const runSimulationBtn = document.getElementById("runSimulationBtn");
  const simResultsPanel = document.getElementById("simResultsPanel");
  const simDatePresets = document.querySelectorAll(".sim-date-preset");

  // Daily Marking Elements
  const attPrevDayBtn = document.getElementById("attPrevDayBtn");
  const attNextDayBtn = document.getElementById("attNextDayBtn");
  const attTodayBtn = document.getElementById("attTodayBtn");
  const attCurrentDateInput = document.getElementById("attCurrentDateInput");
  const attSelectedDayLabel = document.getElementById("attSelectedDayLabel");
  const dailyClassesList = document.getElementById("dailyClassesList");
  const attTodayDateText = document.getElementById("attTodayDateText");
  const attTodaySchedName = document.getElementById("attTodaySchedName");
  const datewiseQuickStats = document.getElementById("datewiseQuickStats");
  const btnSaveDatewiseAttendance = document.getElementById("btnSaveDatewiseAttendance");
  const datewiseFeedbackText = document.getElementById("datewiseFeedbackText");

  // Recovery Calculator Elements
  const recoveryCardsGrid = document.getElementById("recoveryCardsGrid");
  const customTargetInput = document.getElementById("customTargetInput");
  const recoveryTargetChips = document.querySelectorAll(".target-chip");

  // Analytics Elements
  const subjectComparisonBars = document.getElementById("subjectComparisonBars");
  const attHistoryTableBody = document.getElementById("attHistoryTableBody");
  const attHistorySubjectFilter = document.getElementById("attHistorySubjectFilter");
  const attHistoryStatusFilter = document.getElementById("attHistoryStatusFilter");

  // Student Profile Elements
  const STUDENT_PROFILE_KEY = "skillsprint_student_profile";
  const DEFAULT_STUDENT_PROFILE = {
    fullName: "Rahul Sharma",
    rollNo: "PU2024AIML042",
    university: "Poornima University, Jaipur",
    course: "B.Tech",
    branch: "Artificial Intelligence & Machine Learning",
    semester: "III",
    section: "D",
    targetPct: 75
  };
  let studentProfile = loadStorage(STUDENT_PROFILE_KEY, DEFAULT_STUDENT_PROFILE);

  const sidebarProfileChip = document.getElementById("sidebarProfileChip");
  const sidebarStudentBranch = document.getElementById("sidebarStudentBranch");
  const btnEditProfileQuick = document.getElementById("btnEditProfileQuick");
  const openProfileModalBtn = document.getElementById("openProfileModalBtn");
  const attHeaderUniversityTag = document.getElementById("attHeaderUniversityTag");

  // Student Onboarding Modal
  const studentOnboardingModal = document.getElementById("studentOnboardingModal");
  const closeOnboardingModalBtn = document.getElementById("closeOnboardingModalBtn");
  const cancelOnboardingBtn = document.getElementById("cancelOnboardingBtn");
  const studentOnboardingForm = document.getElementById("studentOnboardingForm");
  const onboardingFullName = document.getElementById("onboardingFullName");
  const onboardingRollNo = document.getElementById("onboardingRollNo");
  const onboardingUniversity = document.getElementById("onboardingUniversity");
  const onboardingCourse = document.getElementById("onboardingCourse");
  const onboardingBranch = document.getElementById("onboardingBranch");
  const onboardingSemester = document.getElementById("onboardingSemester");
  const onboardingSection = document.getElementById("onboardingSection");
  const onboardingTargetPct = document.getElementById("onboardingTargetPct");

  // Manual Timetable Setup Modal
  const manualTimetableSetupModal = document.getElementById("manualTimetableSetupModal");
  const closeManualTimetableModalBtn = document.getElementById("closeManualTimetableModalBtn");
  const cancelManualTimetableBtn = document.getElementById("cancelManualTimetableBtn");
  const saveManualTimetableBtn = document.getElementById("saveManualTimetableBtn");
  const openManualTimetableBtn = document.getElementById("openManualTimetableBtn");
  const manualSubCodeInput = document.getElementById("manualSubCodeInput");
  const manualSubNameInput = document.getElementById("manualSubNameInput");
  const manualSubFacultyInput = document.getElementById("manualSubFacultyInput");
  const manualSubTypeInput = document.getElementById("manualSubTypeInput");
  const manualAddSubjectBtn = document.getElementById("manualAddSubjectBtn");
  const manualSubjectsList = document.getElementById("manualSubjectsList");
  const manualWeekdayTabs = document.getElementById("manualWeekdayTabs");
  const manualCurrentDayTitle = document.getElementById("manualCurrentDayTitle");
  const manualAddPeriodBtn = document.getElementById("manualAddPeriodBtn");
  const manualDayPeriodsList = document.getElementById("manualDayPeriodsList");
  const manualTargetPctInput = document.getElementById("manualTargetPctInput");
  const manualClassesPerDayInput = document.getElementById("manualClassesPerDayInput");

  // Weekly Digital Timetable Elements
  const btnEditTimetableDirect = document.getElementById("btnEditTimetableDirect");
  const btnMarkTimetableQuick = document.getElementById("btnMarkTimetableQuick");
  const weeklyDigitalTimetableCard = document.getElementById("weeklyDigitalTimetableCard");
  const timetableWeekdaysBar = document.getElementById("timetableWeekdaysBar");
  const ttActiveDayHeading = document.getElementById("ttActiveDayHeading");
  const ttAddPeriodQuickBtn = document.getElementById("ttAddPeriodQuickBtn");
  const timetableGrid = document.getElementById("timetableGrid");
  let activeDigitalTimetableDay = "Monday";

  // Daily Attendance Modal
  const dailyAttendanceModal = document.getElementById("dailyAttendanceModal");
  const openDailyAttendanceModalBtn = document.getElementById("openDailyAttendanceModalBtn");
  const closeDailyAttendanceModalBtn = document.getElementById("closeDailyAttendanceModalBtn");
  const closeDailyAttendanceFooterBtn = document.getElementById("closeDailyAttendanceFooterBtn");
  const saveDailyAttendanceBtn = document.getElementById("saveDailyAttendanceBtn");
  const modalDailyClassesList = document.getElementById("modalDailyClassesList");
  const modalAttDateInput = document.getElementById("modalAttDateInput");
  const modalAttPrevDayBtn = document.getElementById("modalAttPrevDayBtn");
  const modalAttNextDayBtn = document.getElementById("modalAttNextDayBtn");
  const modalAttTodayBtn = document.getElementById("modalAttTodayBtn");
  const modalAttDayBadge = document.getElementById("modalAttDayBadge");
  const dailyModalFeedback = document.getElementById("dailyModalFeedback");

  // Dedicated Subject Attendance Details View
  const viewSubjectAttendance = document.getElementById("view-subject-attendance");
  const btnBackToAttendance = document.getElementById("btnBackToAttendance");
  const subDetailCode = document.getElementById("subDetailCode");
  const subDetailName = document.getElementById("subDetailName");
  const subDetailTypeBadge = document.getElementById("subDetailTypeBadge");
  const subDetailMeta = document.getElementById("subDetailMeta");
  const subDetailPct = document.getElementById("subDetailPct");
  const subDetailStatusBadge = document.getElementById("subDetailStatusBadge");
  const subDetailTargetCriteria = document.getElementById("subDetailTargetCriteria");
  const subDetailAttended = document.getElementById("subDetailAttended");
  const subDetailConducted = document.getElementById("subDetailConducted");
  const subDetailAbsent = document.getElementById("subDetailAbsent");
  const subRecoveryResultBox = document.getElementById("subRecoveryResultBox");
  const subCustomTargetInput = document.getElementById("subCustomTargetInput");
  const subHistoryFilterStatus = document.getElementById("subHistoryFilterStatus");
  const subDetailHistoryTableBody = document.getElementById("subDetailHistoryTableBody");
  const openAddSubjectLogModalBtn = document.getElementById("openAddSubjectLogModalBtn");
  let activeDetailSubjectId = null;
  let activeDetailRecoveryTarget = 75;

  // Manual Add Log Modal
  const manualAddLogModal = document.getElementById("manualAddLogModal");
  const closeManualAddLogModalBtn = document.getElementById("closeManualAddLogModalBtn");
  const cancelManualAddLogBtn = document.getElementById("cancelManualAddLogBtn");
  const manualAddLogForm = document.getElementById("manualAddLogForm");
  const manualLogSubjectId = document.getElementById("manualLogSubjectId");
  const manualLogSubjectTitle = document.getElementById("manualLogSubjectTitle");
  const manualLogDateInput = document.getElementById("manualLogDateInput");
  const manualLogTimeSlot = document.getElementById("manualLogTimeSlot");
  const manualLogWeight = document.getElementById("manualLogWeight");

  let tempManualConfig = null;
  let activeManualSetupDay = "Monday";
  let stagedModalAttendance = {};

  // ── Render Top Overview Metrics ───────────────────────────────────────────
  function renderOverviewMetrics(stats) {
    if (attOverallPercent) {
      attOverallPercent.textContent = `${stats.overallPct}%`;
    }
    if (attOverallCriteriaLabel) {
      attOverallCriteriaLabel.textContent = `Criteria: ${currentRecoveryTarget}% Required`;
    }
    if (attTotalAttended) attTotalAttended.textContent = stats.totalAttended;
    if (attTotalConducted) attTotalConducted.textContent = stats.totalConducted;
    if (attTotalAbsent) attTotalAbsent.textContent = stats.totalAbsent;

    // Status chip
    if (attOverallStatusChip) {
      if (stats.overallPct < currentRecoveryTarget) {
        attOverallStatusChip.className = "badge-status tag-warning";
        attOverallStatusChip.textContent = "Critical (<75%)";
      } else if (stats.overallPct < currentRecoveryTarget + 5) {
        attOverallStatusChip.className = "badge-status tag-next";
        attOverallStatusChip.textContent = "Needs Attention";
      } else {
        attOverallStatusChip.className = "badge-status tag-done";
        attOverallStatusChip.textContent = "On Track";
      }
    }

    // Sync Sidebar badge and Main Dashboard widget
    if (attendanceAlertBadge) {
      attendanceAlertBadge.textContent = `${Math.round(stats.overallPct)}%`;
      attendanceAlertBadge.className = `sidebar-badge ${stats.criticalCount > 0 ? "badge-warning" : "badge-safe"}`;
    }
    if (overallAttendanceVal) {
      overallAttendanceVal.textContent = `${Math.round(stats.overallPct)}%`;
    }

    // Snapshot list on Overview page
    if (attendanceSummaryList) {
      attendanceSummaryList.innerHTML = "";
      stats.subjectsList.forEach(sub => {
        const isShort = sub.pct < currentRecoveryTarget;
        const row = document.createElement("div");
        row.className = "attendance-summary-row";
        row.style.cursor = "pointer";
        row.title = `Click to view attendance history & recovery for ${sub.name}`;
        row.innerHTML = `
          <div class="attendance-left">
            <span class="course-code-badge">${escapeHTML(sub.code)}</span>
            <span class="attendance-subject">${escapeHTML(sub.name)}</span>
          </div>
          <div class="attendance-right">
            <span class="attendance-ratio">${sub.attended}/${sub.conducted}</span>
            <span class="badge-status ${isShort ? "tag-warning" : "tag-done"}">${sub.pct}% ${isShort ? "⚠️" : ""}</span>
          </div>
        `;
        row.addEventListener("click", () => openSubjectAttendanceView(sub.id));
        attendanceSummaryList.appendChild(row);
      });
    }

    // Render Warning Banner
    if (attendanceWarningBanner) {
      if (stats.criticalCount > 0) {
        const criticalSubs = stats.subjectsList.filter(s => s.pct < currentRecoveryTarget && s.conducted > 0);
        const details = criticalSubs.map(s => {
          const rec = calculateRecovery(s.attended, s.conducted, currentRecoveryTarget);
          return `<strong>${s.code}</strong> (${s.pct}%): Attend next <strong>${rec.required}</strong> classes consecutively`;
        }).join(" &bull; ");

        attendanceWarningBanner.className = "attendance-warning-banner banner-critical";
        attendanceWarningBanner.style.display = "flex";
        attendanceWarningBanner.innerHTML = `
          <span class="att-banner-icon">🚨</span>
          <div class="att-banner-content">
            <strong>Attendance Shortage Alert (${stats.criticalCount} subject${stats.criticalCount > 1 ? "s" : ""} below ${currentRecoveryTarget}%):</strong><br>
            ${details}. Avoid any further unexcused absences to safeguard your exam hall ticket.
          </div>
        `;
      } else if (stats.attentionCount > 0) {
        attendanceWarningBanner.className = "attendance-warning-banner banner-warning";
        attendanceWarningBanner.style.display = "flex";
        attendanceWarningBanner.innerHTML = `
          <span class="att-banner-icon">⚠️</span>
          <div class="att-banner-content">
            <strong>Attendance Needs Attention:</strong> One or more subjects are hovering near the ${currentRecoveryTarget}% cutoff threshold. Regular attendance this week will maintain a safe buffer.
          </div>
        `;
      } else {
        attendanceWarningBanner.className = "attendance-warning-banner banner-safe";
        attendanceWarningBanner.style.display = "flex";
        attendanceWarningBanner.innerHTML = `
          <span class="att-banner-icon">✓</span>
          <div class="att-banner-content">
            <strong>All Subjects On Track:</strong> Your attendance across all subjects exceeds ${currentRecoveryTarget}%. You have an active safe-absence buffer.
          </div>
        `;
      }
    }
  }

  // ── AI Attendance Advisor & Conversational Assistant (Part 3 & 6) ───────────
  let aiChatHistory = [];

  function renderAIAdvisor(stats) {
    if (!aiAttendanceAdvisorCard) return;

    if (aiCurrentTargetBadge) {
      aiCurrentTargetBadge.textContent = `${currentRecoveryTarget}%`;
    }

    if (aiChatStream && aiChatHistory.length === 0) {
      const lowestSub = stats.subjectsList.slice().sort((a, b) => a.pct - b.pct)[0];
      const lowestRec = lowestSub ? calculateRecovery(lowestSub.attended, lowestSub.conducted, currentRecoveryTarget) : null;

      let greetingAdvice = "";
      if (stats.criticalCount > 0 && lowestSub) {
        greetingAdvice = `⚠️ <strong>Attention Needed:</strong> Your lowest subject is <strong>${escapeHTML(lowestSub.name)} (${lowestSub.code})</strong> at <strong>${lowestSub.pct}%</strong>. You must attend your next <strong>${lowestRec.required}</strong> consecutive classes to cross ${currentRecoveryTarget}%.`;
      } else {
        greetingAdvice = `✓ <strong>Good news!</strong> All your subjects are currently maintaining attendance above your <strong>${currentRecoveryTarget}%</strong> goal.`;
      }

      aiChatHistory.push({
        sender: "assistant",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        html: `
          <div class="ai-msg-header">
            <span class="ai-badge">AI ADVISOR</span>
            <span>Attendance Intelligence Analysis</span>
          </div>
          <div class="ai-msg-body">
            Hello! I am your <strong>AI Attendance Advisor</strong>. I continuously analyze your semester timetable and conducted lecture records against your selected target of <strong>${currentRecoveryTarget}%</strong>.
            <div class="ai-stat-callout ${stats.criticalCount > 0 ? "ai-callout-warning" : "ai-callout-safe"}">
              <strong>Semester Snapshot:</strong> Overall Attendance: <strong>${stats.overallPct}%</strong> (${stats.totalAttended}/${stats.totalConducted} classes).<br>
              ${greetingAdvice}
            </div>
            Ask me anything below or tap any suggested question above to calculate safe bunks, leave feasibility, or recovery paths.
          </div>
        `
      });
    }

    renderAIChatStream();
  }

  function renderAIChatStream() {
    if (!aiChatStream) return;
    aiChatStream.innerHTML = "";

    aiChatHistory.forEach(msg => {
      const bubble = document.createElement("div");
      bubble.className = `ai-msg ${msg.sender === "user" ? "ai-msg-user" : "ai-msg-assistant"}`;
      bubble.innerHTML = msg.html;
      aiChatStream.appendChild(bubble);
    });

    aiChatStream.scrollTop = aiChatStream.scrollHeight;
  }

  // AI Query Analysis & Natural-Language Response Engine (Deterministic & Real Data Driven)
  function handleAIAdvisorQuery(queryText) {
    if (!queryText || !queryText.trim()) return;
    const q = queryText.trim();
    const qLower = q.toLowerCase();

    // 1. Add User Message
    aiChatHistory.push({
      sender: "user",
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      html: `<div>${escapeHTML(q)}</div>`
    });
    renderAIChatStream();

    const stats = calculateAttendanceStats();
    let replyHTML = "";

    // Intent 1: "How many classes can I miss this week?"
    if (qLower.includes("miss") && (qLower.includes("week") || qLower.includes("this week"))) {
      let subjectBunkRows = stats.subjectsList.map(s => {
        const rec = calculateRecovery(s.attended, s.conducted, currentRecoveryTarget);
        const isCrit = rec.status === "critical";
        return `• <strong>${escapeHTML(s.code)} (${escapeHTML(s.name)})</strong>: ${isCrit ? `<span class="text-warning">0 safe misses (at ${s.pct}%, needs ${rec.required} recovery classes)</span>` : `<span class="text-safe">${rec.safeBunks} safe miss${rec.safeBunks === 1 ? "" : "es"}</span> (currently ${s.pct}%)`}`;
      }).join("<br>");

      replyHTML = `
        <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Weekly Leave Analysis</span></div>
        <div class="ai-msg-body">
          Based on your actual attendance records and target of <strong>${currentRecoveryTarget}%</strong>, here is your subject-by-subject maximum safe absence buffer:<br>
          <div class="ai-stat-callout ai-callout-safe" style="margin-top:0.4rem; line-height:1.6;">
            ${subjectBunkRows}
          </div>
          ${stats.criticalCount > 0 ? `<strong>Recommendation:</strong> Do NOT miss any upcoming lectures in subjects marked with 0 safe misses. Missing even 1 class will deepen your exam attendance deficit.` : `<strong>Recommendation:</strong> You have an active buffer across all subjects this week. If you plan to skip any class, stay within the individual subject limits above.`}
        </div>
      `;
    }
    // Intent 2: "Can I take tomorrow off?" / "leave tomorrow" / "off tomorrow" / "safe to take a leave tomorrow"
    else if (qLower.includes("tomorrow") || qLower.includes("take off") || (qLower.includes("leave") && qLower.includes("safe"))) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const tomDayName = dayNames[tomorrow.getDay()];
      const tomPeriods = (attConfig.timetable && attConfig.timetable[tomDayName]) || [];

      if (tomPeriods.length === 0) {
        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Tomorrow's Leave Assessment</span></div>
          <div class="ai-msg-body">
            Tomorrow is <strong>${tomDayName}</strong> (${tomorrow.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}), and according to your timetable you have <strong>0 scheduled college lectures</strong>. You can freely enjoy your day off without impacting your attendance records!
          </div>
        `;
      } else {
        const subjectsMap = {};
        stats.subjectsList.forEach(s => { subjectsMap[s.id] = { ...s }; });

        tomPeriods.forEach(p => {
          if (subjectsMap[p.subjectId]) {
            subjectsMap[p.subjectId].conducted += 1;
            subjectsMap[p.subjectId].absent += 1;
            subjectsMap[p.subjectId].pct = Math.round((subjectsMap[p.subjectId].attended / subjectsMap[p.subjectId].conducted) * 1000) / 10;
          }
        });

        const newTotalConducted = stats.totalConducted + tomPeriods.length;
        const newOverallPct = Math.round((stats.totalAttended / newTotalConducted) * 1000) / 10;

        let anyBreached = false;
        let affectedList = [];
        tomPeriods.forEach(p => {
          const orig = stats.subjectsList.find(s => s.id === p.subjectId);
          const sim = subjectsMap[p.subjectId];
          if (orig && sim && !affectedList.some(item => item.id === p.subjectId)) {
            const dropsBelow = sim.pct < currentRecoveryTarget;
            if (dropsBelow) anyBreached = true;
            affectedList.push({
              id: p.subjectId,
              code: orig.code,
              name: orig.name,
              oldPct: orig.pct,
              newPct: sim.pct,
              period: p.period,
              dropsBelow
            });
          }
        });

        const affectedRows = affectedList.map(a =>
          `• <strong>${a.code} (Period ${a.period})</strong>: ${a.oldPct}% &rarr; <strong>${a.newPct}%</strong> ${a.dropsBelow ? `<span class="text-warning">[Below Target ⚠️]</span>` : `<span class="text-safe">[Safe ✓]</span>`}`
        ).join("<br>");

        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Tomorrow's Leave Feasibility Assessment</span></div>
          <div class="ai-msg-body">
            Tomorrow (<strong>${tomDayName}</strong>), you have <strong>${tomPeriods.length} periods</strong> scheduled.<br>
            If you take the full day off, your overall attendance will shift from <strong>${stats.overallPct}%</strong> to <strong>${newOverallPct}%</strong>.<br>
            <div class="ai-stat-callout ${anyBreached ? "ai-callout-warning" : "ai-callout-safe"}" style="margin:0.5rem 0; line-height:1.6;">
              <strong>Subject-wise Projected Impact:</strong><br>
              ${affectedRows}
            </div>
            ${anyBreached
            ? `🚨 <strong>Verdict: Taking full leave is NOT recommended.</strong> One or more subjects will drop below your ${currentRecoveryTarget}% requirement. If essential, consider attending your critical period(s) and skipping only the subjects that have an active buffer.`
            : `✓ <strong>Verdict: Safe to take leave.</strong> All scheduled classes have enough buffer to remain at or above your ${currentRecoveryTarget}% target.`}
          </div>
        `;
      }
    }
    // Intent 3: "Which subject has my lowest attendance?"
    else if (qLower.includes("lowest") || (qLower.includes("worst") && qLower.includes("subject"))) {
      const sorted = stats.subjectsList.slice().sort((a, b) => a.pct - b.pct);
      const lowest = sorted[0];
      const rec = lowest ? calculateRecovery(lowest.attended, lowest.conducted, currentRecoveryTarget) : null;

      replyHTML = `
        <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Lowest Attendance Subject</span></div>
        <div class="ai-msg-body">
          Your lowest attendance subject is <strong>${escapeHTML(lowest.name)} (${lowest.code})</strong> at <strong>${lowest.pct}%</strong> (${lowest.attended}/${lowest.conducted} classes attended).
          <div class="ai-stat-callout ${lowest.pct < currentRecoveryTarget ? "ai-callout-warning" : "ai-callout-attention"}" style="margin:0.5rem 0;">
            ${rec.message}
          </div>
          <strong>Advice:</strong> Prioritize attending all lectures in ${lowest.code} this week to build up your safe buffer.
        </div>
      `;
    }
    // Intent 4: "How many consecutive classes should I attend to reach my target?" / "consecutive" / "recover"
    else if (qLower.includes("consecutive") || qLower.includes("recover") || qLower.includes("reach")) {
      const belowSubs = stats.subjectsList.filter(s => s.pct < currentRecoveryTarget);

      if (belowSubs.length === 0) {
        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Recovery Projection</span></div>
          <div class="ai-msg-body">
            🎉 Great news! All your subjects are currently at or above your <strong>${currentRecoveryTarget}%</strong> target. None require emergency recovery. Maintain regular attendance to keep your safe bunk allowance intact.
          </div>
        `;
      } else {
        const rows = belowSubs.map(s => {
          const rec = calculateRecovery(s.attended, s.conducted, currentRecoveryTarget);
          return `• <strong>${escapeHTML(s.code)}: ${escapeHTML(s.name)}</strong>: Currently at <strong>${s.pct}%</strong> (${s.attended}/${s.conducted}). Must attend next <strong>${rec.required} consecutive lectures</strong> to reach ${currentRecoveryTarget}%.`;
        }).join("<br>");

        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Target Recovery Requirements</span></div>
          <div class="ai-msg-body">
            You currently have <strong>${belowSubs.length} subject${belowSubs.length > 1 ? "s" : ""}</strong> below your ${currentRecoveryTarget}% minimum threshold:
            <div class="ai-stat-callout ai-callout-warning" style="margin:0.5rem 0; line-height:1.6;">
              ${rows}
            </div>
            <em>Recovery Formula Applied:</em> <code>ceil((Target × Conducted - Attended) / (1 - Target))</code>.
          </div>
        `;
      }
    }
    // Intent 5: "What will happen if I miss three more classes?" / "miss 3" / "three more"
    else if (qLower.includes("miss") && (qLower.includes("3") || qLower.includes("three") || qLower.includes("more"))) {
      const simConducted = stats.totalConducted + 3;
      const simOverallPct = Math.round((stats.totalAttended / simConducted) * 1000) / 10;
      const delta = Math.round((stats.overallPct - simOverallPct) * 10) / 10;

      replyHTML = `
        <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Multi-Class Absence Simulation</span></div>
        <div class="ai-msg-body">
          If you miss <strong>3 additional classes</strong> without attending any:
          <div class="ai-stat-callout ${simOverallPct < currentRecoveryTarget ? "ai-callout-warning" : "ai-callout-attention"}" style="margin:0.5rem 0;">
            • Overall Attendance will drop from <strong>${stats.overallPct}%</strong> &rarr; <strong>${simOverallPct}%</strong> (a decrease of -${delta}%).<br>
            • Status: ${simOverallPct >= currentRecoveryTarget ? `Still above your ${currentRecoveryTarget}% target, but cuts your buffer substantially.` : `🚨 <strong>Breaches your ${currentRecoveryTarget}% minimum cutoff!</strong>`}
          </div>
          <strong>Recommendation:</strong> Spread any absences out across high-attendance courses rather than taking 3 consecutive misses in the same subject.
        </div>
      `;
    }
    // Intent 6: "Which subject needs the most attention?" / "attention"
    else if (qLower.includes("attention") || qLower.includes("focus") || qLower.includes("warning")) {
      const needy = stats.subjectsList.filter(s => s.pct < currentRecoveryTarget + 5).sort((a, b) => a.pct - b.pct);
      if (needy.length === 0) {
        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Risk Inspection</span></div>
          <div class="ai-msg-body">
            All subjects are in healthy standing (> ${currentRecoveryTarget + 5}%). You have no subjects currently flagged for high exam eligibility risk!
          </div>
        `;
      } else {
        const rows = needy.map(s => {
          const isBelow = s.pct < currentRecoveryTarget;
          const rec = calculateRecovery(s.attended, s.conducted, currentRecoveryTarget);
          return `• <strong>${escapeHTML(s.code)}: ${escapeHTML(s.name)}</strong>: ${s.pct}% ${isBelow ? `🚨 (Below target! Needs ${rec.required} recovery classes)` : `⚠️ (Hovering near cutoff with ${rec.safeBunks} safe miss left)`}`;
        }).join("<br>");

        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Critical Attention List</span></div>
          <div class="ai-msg-body">
            The following subjects require your immediate attention to safeguard your exam hall ticket:
            <div class="ai-stat-callout ai-callout-warning" style="margin:0.5rem 0; line-height:1.6;">
              ${rows}
            </div>
            Make sure not to schedule any optional leaves during these periods.
          </div>
        `;
      }
    }
    // Intent 7: Specific Subject Check
    else {
      const matchedSub = stats.subjectsList.find(s =>
        qLower.includes(s.code.toLowerCase()) ||
        qLower.includes(s.name.toLowerCase()) ||
        (s.code.toLowerCase().includes("bcecce3101") && (qLower.includes("python") || qLower.includes("py"))) ||
        (s.code.toLowerCase().includes("bcecce3102") && (qLower.includes("dsa") || qLower.includes("data structure"))) ||
        (s.code.toLowerCase().includes("bcecce3103") && (qLower.includes("os") || qLower.includes("operating"))) ||
        (s.code.toLowerCase().includes("bcecce3104") && (qLower.includes("rdbms") || qLower.includes("database") || qLower.includes("sql"))) ||
        (s.code.toLowerCase().includes("bamece3111") && (qLower.includes("sas") || qLower.includes("viya"))) ||
        (s.code.toLowerCase().includes("buvcva3106") && (qLower.includes("iks") || qLower.includes("knowledge") || qLower.includes("indian"))) ||
        (s.code.toLowerCase().includes("bcesec3101") && (qLower.includes("sec") || qLower.includes("skill enhancement") || qLower.includes("skill"))) ||
        (s.code.toLowerCase().includes("bcemoc3101") && (qLower.includes("mooc") || qLower.includes("online course"))) ||
        (s.code.toLowerCase().includes("bcecrt3101") && (qLower.includes("crt") || qLower.includes("placement") || qLower.includes("campus recruitment"))) ||
        (s.code.toLowerCase().includes("bcecce3201") && (qLower.includes("python lab") || qLower.includes("py lab"))) ||
        (s.code.toLowerCase().includes("bcecce3202") && (qLower.includes("dsa lab") || qLower.includes("data structures lab"))) ||
        (s.code.toLowerCase().includes("bcecce3203") && (qLower.includes("os lab") || qLower.includes("operating systems lab"))) ||
        (s.code.toLowerCase().includes("cs 302") && (qLower.includes("dbms") || qLower.includes("database")))
      );

      if (matchedSub) {
        const rec = calculateRecovery(matchedSub.attended, matchedSub.conducted, currentRecoveryTarget);
        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>Subject Dossier: ${escapeHTML(matchedSub.code)}</span></div>
          <div class="ai-msg-body">
            <strong>${escapeHTML(matchedSub.name)} (${matchedSub.code})</strong>:<br>
            • Attendance: <strong>${matchedSub.pct}%</strong> (${matchedSub.attended}/${matchedSub.conducted} lectures attended, ${matchedSub.absent} missed)<br>
            • Safe Absences: <strong>${rec.safeBunks}</strong> class${rec.safeBunks === 1 ? "" : "es"} allowable before dropping below ${currentRecoveryTarget}%<br>
            • Consecutive Recovery: ${rec.status === "critical" ? `<strong>${rec.required} consecutive classes needed</strong>` : `None needed (On Track)`}<br>
            <div class="ai-stat-callout ${rec.status === "critical" ? "ai-callout-warning" : "ai-callout-safe"}" style="margin-top:0.4rem;">
              ${rec.message}
            </div>
          </div>
        `;
      } else {
        replyHTML = `
          <div class="ai-msg-header"><span class="ai-badge">AI ADVISOR</span><span>General Intelligence Analysis</span></div>
          <div class="ai-msg-body">
            I analyzed your request. Here is your current academic profile:<br>
            • <strong>Overall Semester Attendance:</strong> ${stats.overallPct}% (${stats.totalAttended}/${stats.totalConducted} classes)<br>
            • <strong>Active Target:</strong> ${currentRecoveryTarget}% (${stats.criticalCount} subject${stats.criticalCount === 1 ? "" : "s"} below target)<br>
            • <strong>Lowest Subject:</strong> ${stats.subjectsList.slice().sort((a, b) => a.pct - b.pct)[0]?.name || "None"}<br><br>
            <em>Try tapping any of the suggested questions above, or ask specifically about "tomorrow's leave", "maths", or "weekly safe misses"!</em>
          </div>
        `;
      }
    }

    aiChatHistory.push({
      sender: "assistant",
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      html: replyHTML
    });

    renderAIChatStream();
  }

  // ── Leave Impact Prediction Simulator (Part 5) ───────────────────────────
  let activeSimDate = "";

  function renderLeaveSimulator(stats) {
    if (!leaveSimulatorCard) return;

    if (!activeSimDate) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      activeSimDate = formatDateKey(tomorrow);
    }

    if (simDateSelect) {
      simDateSelect.value = activeSimDate;
    }

    calculateLeaveImpact(activeSimDate);
  }

  function calculateLeaveImpact(targetDateStr) {
    if (!simResultsPanel) return;

    const stats = calculateAttendanceStats();
    const d = new Date(targetDateStr + "T00:00:00");
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[d.getDay()];
    const scheduledPeriods = (attConfig.timetable && attConfig.timetable[dayName]) || [];

    const displayDate = d.toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric", year: "numeric" });

    if (scheduledPeriods.length === 0) {
      simResultsPanel.innerHTML = `
        <div class="sim-outcome-hero safe">
          <div class="sim-hero-metrics">
            <div class="sim-metric-block">
              <span class="sim-metric-lbl">Target Date</span>
              <span class="sim-metric-val" style="font-size:1.1rem">${displayDate}</span>
            </div>
            <div class="sim-metric-block">
              <span class="sim-metric-lbl">Scheduled Classes</span>
              <span class="sim-metric-val text-safe">0 Classes</span>
            </div>
          </div>
          <p style="font-size:0.85rem; margin:0; color:#1b5e20;">
            ✓ <strong>No Classes Scheduled:</strong> You have 0 college lectures on ${dayName}. Taking this day off has <strong>zero negative impact</strong> on your attendance percentages!
          </p>
        </div>
      `;
      return;
    }

    // Simulate missing scheduled periods
    const subjectsMap = {};
    stats.subjectsList.forEach(s => {
      subjectsMap[s.id] = { ...s };
    });

    const affectedSubjectIds = new Set();
    scheduledPeriods.forEach(p => {
      affectedSubjectIds.add(p.subjectId);
      if (subjectsMap[p.subjectId]) {
        subjectsMap[p.subjectId].conducted += 1;
        subjectsMap[p.subjectId].absent += 1;
        subjectsMap[p.subjectId].pct = Math.round((subjectsMap[p.subjectId].attended / subjectsMap[p.subjectId].conducted) * 1000) / 10;
      }
    });

    const newTotalConducted = stats.totalConducted + scheduledPeriods.length;
    const newOverallPct = Math.round((stats.totalAttended / newTotalConducted) * 1000) / 10;
    const deltaOverall = Math.round((stats.overallPct - newOverallPct) * 10) / 10;

    let hasCritical = false;
    let hasAttention = false;

    const affectedRows = Array.from(affectedSubjectIds).map(subId => {
      const orig = stats.subjectsList.find(s => s.id === subId);
      const sim = subjectsMap[subId];
      if (!orig || !sim) return "";

      const deltaSub = Math.round((orig.pct - sim.pct) * 10) / 10;
      const isBelow = sim.pct < currentRecoveryTarget;
      if (isBelow) hasCritical = true;
      else if (sim.pct < currentRecoveryTarget + 5) hasAttention = true;

      return `
        <tr>
          <td><strong>${escapeHTML(orig.code)}</strong>: ${escapeHTML(orig.name)}</td>
          <td>${orig.pct}%</td>
          <td><strong class="${isBelow ? "text-warning" : "text-safe"}">${sim.pct}%</strong> (-${deltaSub}%)</td>
          <td>
            <span class="badge-status ${isBelow ? "tag-warning" : (sim.pct < currentRecoveryTarget + 5 ? "tag-next" : "tag-done")}">
              ${isBelow ? "Critical Breach" : (sim.pct < currentRecoveryTarget + 5 ? "Caution" : "Safe")}
            </span>
          </td>
        </tr>
      `;
    }).join("");

    let outcomeClass = "safe";
    let outcomeTitle = "Safe to Take Leave ✓";
    let recommendation = "All affected subjects will remain comfortably above your target percentage. You can safely proceed with this planned absence.";

    if (hasCritical) {
      outcomeClass = "critical";
      outcomeTitle = "🚨 Critical Leave Risk Detected";
      recommendation = `Taking full leave on this date will cause one or more subjects to drop below your ${currentRecoveryTarget}% requirement. If taking leave is unavoidable, attend the critical period(s) and only skip subjects that maintain a safe buffer.`;
    } else if (hasAttention) {
      outcomeClass = "attention";
      outcomeTitle = "⚠️ Caution: Buffer Narrowed";
      recommendation = `Taking leave keeps you above ${currentRecoveryTarget}%, but places one or more subjects within the caution zone (< ${currentRecoveryTarget + 5}%). Avoid further unplanned absences afterwards.`;
    }

    simResultsPanel.innerHTML = `
      <div class="sim-outcome-hero ${outcomeClass}">
        <div class="sim-hero-metrics">
          <div class="sim-metric-block">
            <span class="sim-metric-lbl">Simulated Date</span>
            <span class="sim-metric-val" style="font-size:1.05rem">${displayDate}</span>
          </div>
          <div class="sim-metric-block">
            <span class="sim-metric-lbl">Current Overall</span>
            <span class="sim-metric-val">${stats.overallPct}%</span>
          </div>
          <div class="sim-metric-block">
            <span class="sim-metric-lbl">Projected Overall</span>
            <span class="sim-metric-val ${hasCritical ? "text-warning" : "text-safe"}">${newOverallPct}%</span>
            <span class="sim-delta-indicator ${hasCritical ? "text-warning" : "text-tertiary"}">-${deltaOverall}% drop (${scheduledPeriods.length} classes)</span>
          </div>
          <div class="sim-metric-block">
            <span class="sim-metric-lbl">Leave Verdict</span>
            <span class="badge-status ${hasCritical ? "tag-warning" : (hasAttention ? "tag-next" : "tag-done")}" style="margin-top:0.25rem;">
              ${outcomeTitle}
            </span>
          </div>
        </div>
        <p style="font-size:0.83rem; margin:0.35rem 0 0; line-height:1.45;">
          <strong>Advisor Recommendation:</strong> ${recommendation}
        </p>
      </div>

      <div style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:8px; overflow:hidden;">
        <table class="sim-subjects-table">
          <thead>
            <tr>
              <th>Subject Affected</th>
              <th>Current %</th>
              <th>Projected %</th>
              <th>Target Status</th>
            </tr>
          </thead>
          <tbody>
            ${affectedRows}
          </tbody>
        </table>
      </div>
    `;
  }

  // ── Render Weekly Digital Timetable (Part 2) ──────────────────────────────
  function renderWeeklyDigitalTimetable() {
    if (!timetableGrid || !attConfig.timetable) return;

    if (ttActiveDayHeading) {
      const periods = attConfig.timetable[activeDigitalTimetableDay] || [];
      ttActiveDayHeading.textContent = `${activeDigitalTimetableDay}'s Schedule (${periods.length} Period${periods.length === 1 ? "" : "s"})`;
    }

    if (timetableWeekdaysBar) {
      timetableWeekdaysBar.querySelectorAll(".tt-day-pill").forEach(pill => {
        pill.classList.toggle("active", pill.dataset.day === activeDigitalTimetableDay);
      });
    }

    timetableGrid.innerHTML = "";
    const dayPeriods = attConfig.timetable[activeDigitalTimetableDay] || [];

    if (dayPeriods.length === 0) {
      timetableGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 2rem 1rem; text-align: center; color: var(--text-tertiary); background: var(--bg-hover); border-radius: 8px;">
          <p style="margin:0 0 0.5rem; font-size: 0.9rem;">No lectures or lab sessions scheduled for <strong>${activeDigitalTimetableDay}</strong>.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="ttDayEmptyAddBtn">+ Add Period for ${activeDigitalTimetableDay}</button>
        </div>
      `;
      const addBtn = document.getElementById("ttDayEmptyAddBtn");
      if (addBtn) {
        addBtn.addEventListener("click", () => addPeriodToActiveDay(activeDigitalTimetableDay));
      }
      return;
    }

    const subjectsMap = {};
    (attConfig.subjects || []).forEach(s => { subjectsMap[s.id] = s; });

    dayPeriods.forEach((p, idx) => {
      const sub = subjectsMap[p.subjectId] || { code: "GEN", name: "General Lecture" };
      const isLab = p.isLab || (sub.name && sub.name.toLowerCase().includes("lab")) || (p.endTime && timeToMinutes(p.endTime) - timeToMinutes(p.startTime) >= 90);
      const isBreak = p.isBreak || (sub.name && sub.name.toLowerCase().includes("break"));

      const card = document.createElement("div");
      card.className = `tt-period-card ${isLab ? "is-lab" : ""} ${isBreak ? "is-break" : ""}`;

      card.innerHTML = `
        <div class="tt-card-top">
          <span class="tt-period-num-badge">Period ${p.period}</span>
          <span class="tt-period-time">${formatTime12h(p.startTime)} - ${formatTime12h(p.endTime)}</span>
        </div>
        <div class="tt-period-main">
          <span class="tt-period-code">${escapeHTML(sub.code)}</span>
          <span class="tt-period-name">${escapeHTML(sub.name)}</span>
          ${sub.faculty ? `<span style="font-size:0.75rem; color:var(--text-tertiary); display:block; margin-top:2px;">👨‍🏫 ${escapeHTML(sub.faculty)}</span>` : ""}
        </div>
        <div class="tt-card-bottom">
          <span class="tt-type-pill ${isLab ? "tt-type-lab" : (isBreak ? "tt-type-break" : "tt-type-lecture")}">
            ${isLab ? (p.labConsecutive ? "🔬 2-Period Lab" : "🔬 Laboratory") : (isBreak ? "☕ Break" : "📚 Lecture")}
          </span>
          <div style="display:flex; gap:0.25rem;">
            <button type="button" class="tt-card-del-btn" title="Remove class">&times;</button>
          </div>
        </div>
      `;

      card.querySelector(".tt-card-del-btn").addEventListener("click", () => {
        if (confirm(`Remove Period ${p.period} (${sub.code}) from ${activeDigitalTimetableDay}?`)) {
          dayPeriods.splice(idx, 1);
          dayPeriods.forEach((item, i) => { item.period = i + 1; });
          saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
          renderAttendance();
        }
      });

      timetableGrid.appendChild(card);
    });
  }

  function addPeriodToActiveDay(dayName) {
    if (!attConfig.timetable) attConfig.timetable = {};
    if (!attConfig.timetable[dayName]) attConfig.timetable[dayName] = [];
    const periods = attConfig.timetable[dayName];
    const nextNum = periods.length + 1;
    const defaultSub = (attConfig.subjects && attConfig.subjects[0]) ? attConfig.subjects[0].id : "sub-1";

    let sTime = "09:00";
    let eTime = "10:00";
    if (periods.length > 0) {
      sTime = periods[periods.length - 1].endTime || "10:00";
      const [h, m] = sTime.split(":").map(Number);
      eTime = `${String(Math.min(23, h + 1)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    }

    periods.push({
      period: nextNum,
      startTime: sTime,
      endTime: eTime,
      subjectId: defaultSub
    });

    saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
    renderAttendance();
  }

  // ── Student Profile & Onboarding Engine (Part 1) ──────────────────────────
  function applyStudentProfile(profile) {
    if (!profile) return;
    if (sidebarStudentName) sidebarStudentName.textContent = profile.fullName || "Student";
    if (sidebarStudentBranch) {
      const bShort = profile.branch ? profile.branch.split(" ")[0] : "AIML";
      sidebarStudentBranch.textContent = `${profile.course || "B.Tech"} ${bShort} • Sem ${profile.semester || "III"}`;
    }
    if (studentAvatar) {
      const initials = (profile.fullName || "RS").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      studentAvatar.textContent = initials || "SS";
    }
    if (welcomeGreeting) {
      const currentHour = new Date().getHours();
      let timeGreeting = "Good afternoon";
      if (currentHour < 12) timeGreeting = "Good morning";
      else if (currentHour >= 17) timeGreeting = "Good evening";
      welcomeGreeting.textContent = `${timeGreeting}, ${(profile.fullName || "Student").split(" ")[0]}.`;
    }
    if (attHeaderUniversityTag) {
      attHeaderUniversityTag.textContent = `${(profile.university || "POORNIMA UNIVERSITY").toUpperCase()} • ${(profile.course || "B.TECH").toUpperCase()} (SEM ${profile.semester || "III"}, SEC ${profile.section || "D"})`;
    }

    if (attConfig) {
      attConfig.university = profile.university || attConfig.university;
      attConfig.course = `${profile.course || "B.Tech"} ${profile.branch || ""}`.trim();
      attConfig.semester = profile.semester || attConfig.semester;
      attConfig.section = profile.section || attConfig.section;
      if (profile.targetPct) {
        attConfig.minAttendancePct = Number(profile.targetPct);
        currentRecoveryTarget = Number(profile.targetPct);
      }
      saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
    }

    if (typeof renderSettingsView === "function") {
      renderSettingsView();
    }
  }

  function openStudentOnboardingModal() {
    if (!studentOnboardingModal) return;
    if (onboardingFullName) onboardingFullName.value = studentProfile.fullName || "";
    if (onboardingRollNo) onboardingRollNo.value = studentProfile.rollNo || "";
    if (onboardingUniversity) onboardingUniversity.value = studentProfile.university || "Poornima University, Jaipur";
    if (onboardingCourse) onboardingCourse.value = studentProfile.course || "B.Tech";
    if (onboardingBranch) onboardingBranch.value = studentProfile.branch || "Artificial Intelligence & Machine Learning";
    if (onboardingSemester) onboardingSemester.value = studentProfile.semester || "III";
    if (onboardingSection) onboardingSection.value = studentProfile.section || "D";
    if (onboardingTargetPct) onboardingTargetPct.value = studentProfile.targetPct || 75;

    // Highlight target chips
    const targetChips = studentOnboardingModal.querySelectorAll(".setup-target-chip");
    targetChips.forEach(c => {
      c.classList.toggle("active", Number(c.dataset.target) === (studentProfile.targetPct || 75));
    });

    studentOnboardingModal.classList.add("active");
  }

  function closeStudentOnboardingModal() {
    if (studentOnboardingModal) studentOnboardingModal.classList.remove("active");
  }

  // ── Manual Timetable Setup Modal Engine (Part 2) ───────────────────────────
  function openManualTimetableModal() {
    if (!manualTimetableSetupModal) return;
    tempManualConfig = JSON.parse(JSON.stringify(attConfig));
    activeManualSetupDay = "Monday";

    // Pre-fill Criteria Tab
    if (manualTargetPctInput) manualTargetPctInput.value = tempManualConfig.minAttendancePct || 75;
    if (manualClassesPerDayInput) manualClassesPerDayInput.value = tempManualConfig.classesPerDay || 5;

    // Reset tabs to Tab 1 (Subjects)
    const tabsBar = document.getElementById("manualTimetableTabsBar");
    if (tabsBar) {
      tabsBar.querySelectorAll(".setup-tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === "subjects"));
    }
    const tSubjects = document.getElementById("manualTabSubjects");
    const tTimetable = document.getElementById("manualTabTimetable");
    const tTiming = document.getElementById("manualTabTiming");
    if (tSubjects) tSubjects.style.display = "block";
    if (tTimetable) tTimetable.style.display = "none";
    if (tTiming) tTiming.style.display = "none";

    renderManualSubjectsList();
    renderManualTimetableDay();
    manualTimetableSetupModal.classList.add("active");
  }

  function closeManualTimetableModal() {
    if (manualTimetableSetupModal) manualTimetableSetupModal.classList.remove("active");
  }

  function renderManualSubjectsList() {
    if (!manualSubjectsList || !tempManualConfig) return;
    manualSubjectsList.innerHTML = "";

    const subjects = tempManualConfig.subjects || [];
    if (subjects.length === 0) {
      manualSubjectsList.innerHTML = `<p style="text-align:center;color:var(--text-tertiary);padding:1rem;font-size:0.85rem;">No subjects registered yet. Add your courses above.</p>`;
      return;
    }

    subjects.forEach((sub, idx) => {
      const row = document.createElement("div");
      row.className = "setup-subject-item-row";
      row.innerHTML = `
        <span class="course-code-badge">${escapeHTML(sub.code)}</span>
        <div><strong>${escapeHTML(sub.name)}</strong></div>
        <span style="font-size:0.78rem;color:var(--text-secondary);">${escapeHTML(sub.faculty || "Faculty Assigned")}</span>
        <span class="badge-status ${sub.isLab ? "tag-next" : "tag-done"}">${escapeHTML(sub.type || (sub.isLab ? "Laboratory" : "Theory"))}</span>
        <button type="button" class="btn-inline-delete" title="Remove Course">&times;</button>
      `;

      row.querySelector(".btn-inline-delete").addEventListener("click", () => {
        if (confirm(`Remove "${sub.name}" (${sub.code}) from your registered subjects?`)) {
          tempManualConfig.subjects.splice(idx, 1);
          renderManualSubjectsList();
          renderManualTimetableDay();
        }
      });

      manualSubjectsList.appendChild(row);
    });
  }

  function renderManualTimetableDay() {
    if (!manualDayPeriodsList || !tempManualConfig) return;
    manualDayPeriodsList.innerHTML = "";

    if (!tempManualConfig.timetable) tempManualConfig.timetable = {};
    if (!tempManualConfig.timetable[activeManualSetupDay]) tempManualConfig.timetable[activeManualSetupDay] = [];
    const periods = tempManualConfig.timetable[activeManualSetupDay];

    if (manualCurrentDayTitle) {
      manualCurrentDayTitle.textContent = `${activeManualSetupDay}'s Schedule (${periods.length} Periods)`;
    }

    if (manualWeekdayTabs) {
      manualWeekdayTabs.querySelectorAll(".setup-day-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.day === activeManualSetupDay);
      });
    }

    if (periods.length === 0) {
      manualDayPeriodsList.innerHTML = `<p style="text-align:center;color:var(--text-tertiary);padding:1.5rem;font-size:0.85rem;">No periods scheduled for ${activeManualSetupDay}. Click "+ Add Class Period" to configure a class.</p>`;
      return;
    }

    periods.forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "setup-periods-table-row";

      let options = "";
      (tempManualConfig.subjects || []).forEach(s => {
        options += `<option value="${s.id}" ${s.id === p.subjectId ? "selected" : ""}>${s.code}: ${s.name}</option>`;
      });

      row.innerHTML = `
        <span style="font-weight:600;font-size:0.8rem;color:var(--text-secondary);">Period ${p.period}</span>
        <div style="display:flex;align-items:center;gap:4px;">
          <input type="time" class="form-input s-time" value="${p.startTime}" style="padding:0.25rem 0.35rem;font-size:0.75rem;">
          <span style="font-size:0.7rem;color:var(--text-tertiary);">-</span>
          <input type="time" class="form-input e-time" value="${p.endTime}" style="padding:0.25rem 0.35rem;font-size:0.75rem;">
        </div>
        <select class="form-input sub-sel" style="font-size:0.78rem;padding:0.3rem 0.5rem;">${options}</select>
        <select class="form-input type-sel" style="font-size:0.78rem;padding:0.3rem 0.5rem;">
          <option value="theory" ${!p.isLab ? "selected" : ""}>Theory (1 Period)</option>
          <option value="lab" ${p.isLab ? "selected" : ""}>Lab (2 Periods)</option>
        </select>
        <span class="badge-status ${p.isLab ? "tag-next" : "tag-done"}">${p.isLab ? "2 Periods" : "1 Period"}</span>
        <button type="button" class="btn-inline-delete" title="Delete Period">&times;</button>
      `;

      row.querySelector(".s-time").addEventListener("change", e => { p.startTime = e.target.value; });
      row.querySelector(".e-time").addEventListener("change", e => { p.endTime = e.target.value; });
      row.querySelector(".sub-sel").addEventListener("change", e => { p.subjectId = e.target.value; });
      row.querySelector(".type-sel").addEventListener("change", e => {
        p.isLab = e.target.value === "lab";
        if (p.isLab) p.labConsecutive = true;
        renderManualTimetableDay();
      });
      row.querySelector(".btn-inline-delete").addEventListener("click", () => {
        periods.splice(idx, 1);
        periods.forEach((item, i) => { item.period = i + 1; });
        renderManualTimetableDay();
      });

      manualDayPeriodsList.appendChild(row);
    });
  }

  // ── Daily Attendance Modal (Mark Today's Attendance) Engine (Part 3) ───────
  let activeDailyModalDate = formatDateKey(new Date());
  let stagedModalMarks = {};

  function openDailyAttendanceModal(dateStr) {
    if (!dailyAttendanceModal) return;
    activeDailyModalDate = dateStr || formatDateKey(new Date());
    stagedModalMarks = {};

    if (modalAttDateInput) modalAttDateInput.value = activeDailyModalDate;
    if (dailyModalFeedback) dailyModalFeedback.textContent = "";

    renderModalDailyClasses();
    dailyAttendanceModal.classList.add("active");
  }

  function closeDailyAttendanceModal() {
    if (dailyAttendanceModal) dailyAttendanceModal.classList.remove("active");
  }

  function renderModalDailyClasses() {
    if (!modalDailyClassesList || !attConfig.timetable) return;
    modalDailyClassesList.innerHTML = "";

    const d = new Date(activeDailyModalDate + "T00:00:00");
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[d.getDay()];
    const isToday = activeDailyModalDate === formatDateKey(new Date());

    const scheduledPeriods = attConfig.timetable[dayName] || [];

    if (modalAttDayBadge) {
      const displayDateStr = d.toLocaleDateString("en-IN", { month: "short", day: "numeric", weekday: "short" });
      modalAttDayBadge.textContent = `${displayDateStr} (${dayName}) • ${scheduledPeriods.length} Scheduled Class${scheduledPeriods.length === 1 ? "" : "es"}${isToday ? " • TODAY" : ""}`;
    }

    if (scheduledPeriods.length === 0) {
      modalDailyClassesList.innerHTML = `
        <div style="padding: 2.5rem 1rem; text-align: center; color: var(--text-tertiary); background: var(--bg-hover); border-radius: 8px;">
          <p style="font-size: 0.95rem; margin-bottom: 0.25rem;">No college classes scheduled for <strong>${dayName}</strong>.</p>
          <span style="font-size: 0.8rem;">You can select another date above or configure periods in Configure Timetable.</span>
        </div>
      `;
      return;
    }

    const subjectsMap = {};
    (attConfig.subjects || []).forEach(s => { subjectsMap[s.id] = s; });

    // Group 2-period labs
    const groupedItems = groupScheduledPeriods(scheduledPeriods);

    groupedItems.forEach((item, itemIdx) => {
      const sub = subjectsMap[item.subjectId] || { code: "GEN", name: "College Session", faculty: "" };
      const card = document.createElement("div");
      card.className = `modal-class-period-card ${item.isGroupedLab ? "is-lab" : ""}`;

      if (item.isGroupedLab) {
        // Consecutive 2-Period Lab
        const p1 = item.periods[0];
        const p2 = item.periods[1];
        const existingLog1 = attendanceLogs.find(l => l.date === activeDailyModalDate && l.period === p1.period);
        const existingLog2 = attendanceLogs.find(l => l.date === activeDailyModalDate && l.period === p2.period);

        let initialStatus = "unmarked";
        if (existingLog1 && existingLog2 && existingLog1.status === existingLog2.status) {
          initialStatus = existingLog1.status;
        } else if (existingLog1 || existingLog2) {
          initialStatus = (existingLog1 || existingLog2).status;
        }

        const markKey = `lab-${item.periodNums.join("-")}`;
        if (!stagedModalMarks[markKey]) stagedModalMarks[markKey] = initialStatus;
        const curStatus = stagedModalMarks[markKey];

        card.innerHTML = `
          <div class="modal-class-info">
            <div class="modal-class-title-line">
              <span class="course-code-badge">${escapeHTML(sub.code)}</span>
              <span class="badge-status tag-next">🔬 2-Period Lab (2 Periods Weight)</span>
            </div>
            <div class="modal-class-name">${escapeHTML(sub.name)}</div>
            <div class="modal-class-meta">
              Periods ${item.periodNums.join(" & ")} • ${formatTime12h(item.startTime)} – ${formatTime12h(item.endTime)}
              ${sub.faculty ? ` • 👨‍🏫 ${escapeHTML(sub.faculty)}` : ""}
            </div>
          </div>
          <div class="modal-class-toggle-group">
            <button type="button" class="status-toggle-btn btn-status-present ${curStatus === "present" ? "active" : ""}" data-val="present">
              ✓ Present (+2)
            </button>
            <button type="button" class="status-toggle-btn btn-status-absent ${curStatus === "absent" ? "active" : ""}" data-val="absent">
              ✗ Absent (+2 Missed)
            </button>
            <button type="button" class="status-toggle-btn btn-status-notheld ${curStatus === "not_conducted" ? "active" : ""}" data-val="not_conducted">
              ⊘ Not Held (0)
            </button>
          </div>
        `;

        card.querySelectorAll(".status-toggle-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            stagedModalMarks[markKey] = btn.dataset.val;
            card.querySelectorAll(".status-toggle-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
          });
        });

      } else {
        // 1-Period Lecture
        const p = item.periodNums[0];
        const periodObj = item.periods[0];
        const existingLog = attendanceLogs.find(l => l.date === activeDailyModalDate && l.period === p);
        const initialStatus = existingLog ? existingLog.status : "unmarked";

        const markKey = `p-${p}`;
        if (!stagedModalMarks[markKey]) stagedModalMarks[markKey] = initialStatus;
        const curStatus = stagedModalMarks[markKey];

        card.innerHTML = `
          <div class="modal-class-info">
            <div class="modal-class-title-line">
              <span class="course-code-badge">${escapeHTML(sub.code)}</span>
              <span class="badge-status tag-done">1 Period Lecture</span>
            </div>
            <div class="modal-class-name">${escapeHTML(sub.name)}</div>
            <div class="modal-class-meta">
              Period ${p} • ${formatTime12h(periodObj.startTime)} – ${formatTime12h(periodObj.endTime)}
              ${sub.faculty ? ` • 👨‍🏫 ${escapeHTML(sub.faculty)}` : ""}
            </div>
          </div>
          <div class="modal-class-toggle-group">
            <button type="button" class="status-toggle-btn btn-status-present ${curStatus === "present" ? "active" : ""}" data-val="present">
              ✓ Present (+1)
            </button>
            <button type="button" class="status-toggle-btn btn-status-absent ${curStatus === "absent" ? "active" : ""}" data-val="absent">
              ✗ Absent (+1 Missed)
            </button>
            <button type="button" class="status-toggle-btn btn-status-notheld ${curStatus === "not_conducted" ? "active" : ""}" data-val="not_conducted">
              ⊘ Not Held (0)
            </button>
          </div>
        `;

        card.querySelectorAll(".status-toggle-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            stagedModalMarks[markKey] = btn.dataset.val;
            card.querySelectorAll(".status-toggle-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
          });
        });
      }

      modalDailyClassesList.appendChild(card);
    });
  }

  function saveDailyModalAttendance() {
    const d = new Date(activeDailyModalDate + "T00:00:00");
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[d.getDay()];
    const scheduledPeriods = (attConfig.timetable && attConfig.timetable[dayName]) || [];
    const groupedItems = groupScheduledPeriods(scheduledPeriods);

    let recordedCount = 0;

    groupedItems.forEach(item => {
      if (item.isGroupedLab) {
        const markKey = `lab-${item.periodNums.join("-")}`;
        const status = stagedModalMarks[markKey];
        if (status && status !== "unmarked") {
          const p1 = item.periods[0];
          const p2 = item.periods[1];
          // Record both periods for the 2-period lab
          setAttendanceStatus(activeDailyModalDate, p1, item.subjectId, status, false);
          setAttendanceStatus(activeDailyModalDate, p2, item.subjectId, status, false);
          recordedCount += 2;
        }
      } else {
        const p = item.periodNums[0];
        const markKey = `p-${p}`;
        const status = stagedModalMarks[markKey];
        if (status && status !== "unmarked") {
          setAttendanceStatus(activeDailyModalDate, item.periods[0], item.subjectId, status, false);
          recordedCount += 1;
        }
      }
    });

    saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
    renderAttendance();

    if (dailyModalFeedback) {
      dailyModalFeedback.style.color = "#16a34a";
      dailyModalFeedback.textContent = `✓ Successfully saved ${recordedCount} attendance period${recordedCount === 1 ? "" : "s"} for ${activeDailyModalDate}!`;
    }

    setTimeout(() => {
      closeDailyAttendanceModal();
    }, 700);
  }

  // ── Dedicated Subject Attendance Details View (Dual Access Synchronization) ─
  function openSubjectAttendanceView(subjectId) {
    activeDetailSubjectId = subjectId;
    const sub = (attConfig.subjects || []).find(s => s.id === subjectId);
    if (!sub) return;

    // Switch view
    viewPanels.forEach(panel => {
      const isTarget = panel.id === "view-subject-attendance";
      panel.classList.toggle("active", isTarget);
      panel.style.display = isTarget ? "block" : "";
    });
    sidebarItems.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === "attendance");
    });
    if (currentViewCrumb) currentViewCrumb.textContent = `Subject: ${sub.code} - ${sub.name}`;

    // Header info
    if (subDetailCode) subDetailCode.textContent = sub.code;
    if (subDetailName) subDetailName.textContent = sub.name;
    if (subDetailTypeBadge) {
      subDetailTypeBadge.textContent = sub.type || (sub.isLab ? "Laboratory (2 Periods)" : "Theory Lecture");
      subDetailTypeBadge.className = `badge-status ${sub.isLab ? "tag-next" : "tag-done"}`;
    }
    if (subDetailMeta) {
      subDetailMeta.textContent = `Faculty: ${sub.faculty || "Faculty Coordinator"} • Section: ${attConfig.section || "D"} • Sem: ${attConfig.semester || "III"} • ${attConfig.university || "Poornima University"}`;
    }

    renderSubjectDetailContent();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSubjectDetailContent() {
    if (!activeDetailSubjectId) return;
    const sub = (attConfig.subjects || []).find(s => s.id === activeDetailSubjectId);
    if (!sub) return;

    // Calculate this subject's stats from attendanceLogs
    const subLogs = attendanceLogs.filter(l => l.subjectId === activeDetailSubjectId);
    let attended = 0;
    let conducted = 0;
    let absent = 0;

    subLogs.forEach(entry => {
      const weight = Number(entry.weight) || 1;
      if (entry.status === "present") {
        attended += weight;
        conducted += weight;
      } else if (entry.status === "absent") {
        absent += weight;
        conducted += weight;
      }
    });

    const pct = conducted > 0 ? Math.round((attended / conducted) * 1000) / 10 : 0;
    const target = activeDetailRecoveryTarget || 75;
    const isShort = pct < target;

    // Update 4 Metric cards
    if (subDetailPct) {
      subDetailPct.textContent = `${pct}%`;
      subDetailPct.className = `att-metric-number ${isShort ? "text-warning" : "text-safe"}`;
    }
    if (subDetailStatusBadge) {
      subDetailStatusBadge.textContent = isShort ? `Shortage (<${target}%)` : `Safe (≥${target}%)`;
      subDetailStatusBadge.className = `badge-status ${isShort ? "tag-warning" : "tag-done"}`;
    }
    if (subDetailTargetCriteria) subDetailTargetCriteria.textContent = `Target: ${target}% Required`;
    if (subDetailAttended) subDetailAttended.textContent = attended;
    if (subDetailConducted) subDetailConducted.textContent = conducted;
    if (subDetailAbsent) subDetailAbsent.textContent = absent;

    // Target chips active state
    if (viewSubjectAttendance) {
      viewSubjectAttendance.querySelectorAll(".target-chip").forEach(chip => {
        chip.classList.toggle("active", Number(chip.dataset.subtarget) === target);
      });
    }

    // Mathematical Recovery Calculations
    // Classes needed = ceil((target * conducted - attended) / (1 - target))
    // Safe bunks     = floor((attended / target) - conducted)
    const tFrac = target / 100;
    let recClasses = 0;
    let safeBunks = 0;

    if (pct < target) {
      if (tFrac < 1) {
        recClasses = Math.max(0, Math.ceil((tFrac * conducted - attended) / (1 - tFrac)));
      }
    } else {
      if (tFrac > 0) {
        safeBunks = Math.max(0, Math.floor((attended / tFrac) - conducted));
      }
    }

    if (subRecoveryResultBox) {
      if (conducted === 0) {
        subRecoveryResultBox.innerHTML = `
          <div class="recovery-alert-banner alert-safe">
            <div>
              <strong>No attendance logs recorded yet for this course.</strong>
              <p style="margin:0.25rem 0 0;font-size:0.83rem;">Mark attendance using "Mark Today's Attendance" or "+ Add Attendance Record" below.</p>
            </div>
          </div>
        `;
      } else if (isShort) {
        subRecoveryResultBox.innerHTML = `
          <div class="recovery-alert-banner alert-critical">
            <div>
              <strong>⚠️ Attendance Shortage Warning for ${escapeHTML(sub.name)}</strong>
              <p style="margin:0.35rem 0 0;font-size:0.85rem;line-height:1.45;">
                Your current attendance is <strong>${pct}%</strong>, which is below your university target of <strong>${target}%</strong>.
                You must attend the next <strong>${recClasses} consecutive class${recClasses === 1 ? "" : "es"}</strong> without any absence to restore your attendance to ${target}%.
              </p>
            </div>
          </div>
          <div class="recovery-metric-badges">
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Required Consecutive Classes</span>
              <span class="recovery-stat-pill-val text-warning">${recClasses}</span>
              <span class="recovery-stat-pill-sub">Must attend without skipping</span>
            </div>
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Safe Bunk Allowance</span>
              <span class="recovery-stat-pill-val text-warning">0 classes</span>
              <span class="recovery-stat-pill-sub">Buffer exhausted — high exam risk</span>
            </div>
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Post-Recovery Percentage</span>
              <span class="recovery-stat-pill-val text-safe">${Math.round(((attended + recClasses) / (conducted + recClasses)) * 100)}%</span>
              <span class="recovery-stat-pill-sub">Projected after attending ${recClasses} classes</span>
            </div>
          </div>
        `;
      } else {
        subRecoveryResultBox.innerHTML = `
          <div class="recovery-alert-banner alert-safe">
            <div>
              <strong>✓ Attendance On Track for ${escapeHTML(sub.name)}</strong>
              <p style="margin:0.35rem 0 0;font-size:0.85rem;line-height:1.45;">
                Your current attendance is <strong>${pct}%</strong>, comfortably maintaining your <strong>${target}%</strong> target.
                You can safely miss up to <strong>${safeBunks} class${safeBunks === 1 ? "" : "es"}</strong> while remaining eligible for your examinations.
              </p>
            </div>
          </div>
          <div class="recovery-metric-badges">
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Safe Bunk Allowance</span>
              <span class="recovery-stat-pill-val text-safe">${safeBunks}</span>
              <span class="recovery-stat-pill-sub">Classes you can skip safely</span>
            </div>
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Consecutive Required</span>
              <span class="recovery-stat-pill-val text-safe">0 classes</span>
              <span class="recovery-stat-pill-sub">No urgent recovery required</span>
            </div>
            <div class="recovery-stat-pill">
              <span class="recovery-stat-pill-label">Buffer Cushion</span>
              <span class="recovery-stat-pill-val text-safe">+${Math.round((pct - target) * 10) / 10}%</span>
              <span class="recovery-stat-pill-sub">Above required threshold</span>
            </div>
          </div>
        `;
      }
    }

    renderSubjectHistoryTable(sub, subLogs);
  }

  function renderSubjectHistoryTable(sub, subLogs) {
    if (!subDetailHistoryTableBody) return;
    subDetailHistoryTableBody.innerHTML = "";

    const filterVal = subHistoryFilterStatus ? subHistoryFilterStatus.value : "";
    let logs = [...subLogs].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.period || 0) - (a.period || 0));

    if (filterVal) {
      logs = logs.filter(l => l.status === filterVal);
    }

    if (logs.length === 0) {
      subDetailHistoryTableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;padding:2rem;color:var(--text-tertiary);">
            No attendance records match the selected filter. Click "+ Add Attendance Record" to log sessions.
          </td>
        </tr>
      `;
      return;
    }

    logs.forEach(log => {
      const tr = document.createElement("tr");
      const d = new Date((log.date || "") + "T00:00:00");
      const dayName = isNaN(d.getDay()) ? "" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];

      let statusBadge = `<span class="badge-status tag-done">✓ Present</span>`;
      if (log.status === "absent") statusBadge = `<span class="badge-status tag-warning">✗ Absent</span>`;
      else if (log.status === "not_conducted") statusBadge = `<span class="badge-status tag-next">⊘ Not Held</span>`;

      tr.innerHTML = `
        <td><strong>${escapeHTML(log.date || "N/A")}</strong> <span style="font-size:0.75rem;color:var(--text-tertiary)">(${dayName})</span></td>
        <td>${log.startTime && log.endTime ? `${formatTime12h(log.startTime)} - ${formatTime12h(log.endTime)}` : (log.period === 99 ? "Manual Record" : `Period ${log.period}`)}</td>
        <td><span class="badge-status ${sub.isLab ? "tag-next" : "tag-done"}">${sub.isLab ? "Laboratory" : "Theory"}</span></td>
        <td>${log.weight || (sub.isLab ? 2 : 1)} Period${(log.weight || (sub.isLab ? 2 : 1)) === 1 ? "" : "s"}</td>
        <td>${statusBadge}</td>
        <td style="text-align: right;">
          <div class="inline-status-actions">
            <button type="button" class="btn-inline-status ${log.status === "present" ? "active-present" : ""}" title="Set Present">Present</button>
            <button type="button" class="btn-inline-status ${log.status === "absent" ? "active-absent" : ""}" title="Set Absent">Absent</button>
            <button type="button" class="btn-inline-status ${log.status === "not_conducted" ? "active-notheld" : ""}" title="Set Not Held">Not Held</button>
            <button type="button" class="btn-inline-delete" title="Delete this log">&times;</button>
          </div>
        </td>
      `;

      // Inline action buttons
      const btns = tr.querySelectorAll(".btn-inline-status");
      btns[0].addEventListener("click", () => updateLogStatusInline(log.id, "present"));
      btns[1].addEventListener("click", () => updateLogStatusInline(log.id, "absent"));
      btns[2].addEventListener("click", () => updateLogStatusInline(log.id, "not_conducted"));
      tr.querySelector(".btn-inline-delete").addEventListener("click", () => deleteLogInline(log.id));

      subDetailHistoryTableBody.appendChild(tr);
    });
  }

  function updateLogStatusInline(logId, newStatus) {
    const entry = attendanceLogs.find(l => l.id === logId);
    if (!entry) return;
    entry.status = newStatus;
    saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
    renderSubjectDetailContent();
    renderAttendance();
    if (typeof renderOverviewWidgets === "function") renderOverviewWidgets();
  }

  function deleteLogInline(logId) {
    if (!confirm("Delete this attendance entry from your record history?")) return;
    const idx = attendanceLogs.findIndex(l => l.id === logId);
    if (idx !== -1) {
      attendanceLogs.splice(idx, 1);
      saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
      renderSubjectDetailContent();
      renderAttendance();
      if (typeof renderOverviewWidgets === "function") renderOverviewWidgets();
    }
  }

  // ── Manual Add Log Modal Engine ───────────────────────────────────────────
  function openManualAddLogModal(subjectId) {
    if (!manualAddLogModal) return;
    const sub = (attConfig.subjects || []).find(s => s.id === (subjectId || activeDetailSubjectId));
    if (!sub) return;

    if (manualLogSubjectId) manualLogSubjectId.value = sub.id;
    if (manualLogSubjectTitle) manualLogSubjectTitle.textContent = `For Subject: ${sub.code} - ${sub.name}`;
    if (manualLogDateInput) manualLogDateInput.value = formatDateKey(new Date());
    if (manualLogTimeSlot) manualLogTimeSlot.value = "08:00 – 08:55 AM";
    if (manualLogWeight) manualLogWeight.value = sub.isLab ? "2" : "1";

    manualAddLogModal.classList.add("active");
  }

  function closeManualAddLogModal() {
    if (manualAddLogModal) manualAddLogModal.classList.remove("active");
  }

  // ── Helper: Group Consecutive Lab Periods (Critical 2-Period Lab Rule) ────
  function groupScheduledPeriods(periods) {
    const grouped = [];
    let i = 0;
    while (i < periods.length) {
      const current = periods[i];
      const next = periods[i + 1];
      // Consecutive periods for the same laboratory course
      if (
        next &&
        current.subjectId === next.subjectId &&
        (current.isLab || current.labConsecutive) &&
        next.period === current.period + 1
      ) {
        grouped.push({
          isGroupedLab: true,
          subjectId: current.subjectId,
          periodNums: [current.period, next.period],
          periods: [current, next],
          startTime: current.startTime,
          endTime: next.endTime
        });
        i += 2;
      } else {
        grouped.push({
          isGroupedLab: false,
          subjectId: current.subjectId,
          periodNums: [current.period],
          periods: [current],
          period: current.period,
          startTime: current.startTime,
          endTime: current.endTime
        });
        i += 1;
      }
    }
    return grouped;
  }

  // ── Render Daily Attendance Marking (Date-wise Attendance & Grouped Lab Rule) ───
  function renderDailyMarking() {
    if (!dailyClassesList) return;

    const now = new Date();
    const todayKey = formatDateKey(now);

    // 1. Update Small Today's Date Header (IST)
    if (attTodayDateText) {
      attTodayDateText.textContent = now.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    }

    if (attTodaySchedName) {
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const todayDay = dayNames[now.getDay()];
      const todayPeriods = (attConfig.timetable && attConfig.timetable[todayDay]) || [];
      attTodaySchedName.textContent = todayPeriods.length > 0 
        ? `${todayDay} (${todayPeriods.length} Scheduled Classes)`
        : `${todayDay} (Weekend Break • No Classes)`;
    }

    // 2. Prevent selecting future dates & sync date input
    if (activeMarkingDate > todayKey) {
      activeMarkingDate = todayKey;
    }

    if (attCurrentDateInput) {
      attCurrentDateInput.setAttribute("max", todayKey);
      attCurrentDateInput.value = activeMarkingDate;
    }

    if (attNextDayBtn) {
      const isAtToday = activeMarkingDate >= todayKey;
      attNextDayBtn.disabled = isAtToday;
      attNextDayBtn.style.opacity = isAtToday ? "0.45" : "1";
      attNextDayBtn.style.cursor = isAtToday ? "not-allowed" : "pointer";
    }

    // 3. Weekday identification and display
    const d = new Date(activeMarkingDate + "T00:00:00");
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[d.getDay()];
    const isToday = activeMarkingDate === todayKey;

    const scheduledPeriods = (attConfig.timetable && attConfig.timetable[dayName]) || [];

    if (attSelectedDayLabel) {
      const fullDateStr = d.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      attSelectedDayLabel.textContent = `${fullDateStr} • ${dayName}'s Schedule (${scheduledPeriods.length} Class${scheduledPeriods.length === 1 ? "" : "es"})${isToday ? " • TODAY" : ""}`;
    }

    // 4. Update Quick Stats Summary
    if (datewiseQuickStats) {
      if (scheduledPeriods.length === 0) {
        datewiseQuickStats.innerHTML = `<span class="badge-status tag-next">No Classes Scheduled</span>`;
      } else {
        const markedCount = scheduledPeriods.filter(p => {
          const log = attendanceLogs.find(l => l.date === activeMarkingDate && l.period === p.period);
          return log && log.status && log.status !== "unmarked";
        }).length;
        const allMarked = markedCount === scheduledPeriods.length && scheduledPeriods.length > 0;
        datewiseQuickStats.innerHTML = `
          <span class="badge-status ${allMarked ? "tag-done" : "tag-active"}">
            ${markedCount} of ${scheduledPeriods.length} Periods Marked
          </span>
        `;
      }
    }

    dailyClassesList.innerHTML = "";

    if (scheduledPeriods.length === 0) {
      dailyClassesList.innerHTML = `
        <div class="att-empty-day" style="padding: 2.25rem 1rem; text-align: center; background: var(--surface-subtle); border: 1px dashed var(--border-subtle); border-radius: var(--radius-sm);">
          <p style="font-size: 0.95rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.35rem;">No college classes scheduled for <strong>${dayName}</strong>.</p>
          <span style="font-size: 0.82rem; color: var(--text-tertiary);">Use the date picker or "Prev Day" button above to inspect or mark attendance for college working days (Monday–Saturday).</span>
        </div>
      `;
      return;
    }

    // Lookup subjects dictionary
    const subjectsMap = {};
    (attConfig.subjects || []).forEach(s => { subjectsMap[s.id] = s; });

    // Group consecutive 2-period lab blocks
    const groupedItems = groupScheduledPeriods(scheduledPeriods);

    groupedItems.forEach(item => {
      const sub = subjectsMap[item.subjectId] || { code: "GEN", name: "General Lecture", faculty: "" };

      if (item.isGroupedLab) {
        // ── 2-Period Grouped Lab Card ──────────────────────────────────────
        const p1 = item.periods[0];
        const p2 = item.periods[1];
        const log1 = attendanceLogs.find(l => l.date === activeMarkingDate && l.period === p1.period);
        const log2 = attendanceLogs.find(l => l.date === activeMarkingDate && l.period === p2.period);

        const status1 = log1 ? log1.status : "unmarked";
        const status2 = log2 ? log2.status : "unmarked";

        let overallStatus = "unmarked";
        if (status1 === "present" && status2 === "present") overallStatus = "present";
        else if (status1 === "absent" && status2 === "absent") overallStatus = "absent";
        else if (status1 === "not_conducted" && status2 === "not_conducted") overallStatus = "not_conducted";
        else if (status1 !== "unmarked" || status2 !== "unmarked") overallStatus = "split";

        const card = document.createElement("div");
        card.className = `daily-class-row is-grouped-lab marked-${overallStatus}`;

        card.innerHTML = `
          <div class="class-period-col">
            <span class="class-period-num">Periods ${item.periodNums.join(" & ")}</span>
            <span class="class-timing">${formatTime12h(item.startTime)} - ${formatTime12h(item.endTime)}</span>
          </div>

          <div class="class-subject-col">
            <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.2rem;">
              <span class="course-code-badge">${escapeHTML(sub.code)}</span>
              <span class="lab-periods-badge">🔬 2-Period Lab (2 Units Weight)</span>
              ${overallStatus === "split" ? `<span class="uncertain-chip" style="font-size:0.7rem;">Split (${status1} / ${status2})</span>` : ""}
            </div>
            <span class="class-subject-title">${escapeHTML(sub.name)} – 2 Attendance Periods</span>
            ${sub.faculty ? `<span class="faculty-info-sub">Faculty: ${escapeHTML(sub.faculty)}</span>` : ""}
          </div>

          <div class="class-status-actions">
            <button type="button" class="btn-mark-status btn-mark-present ${overallStatus === "present" ? "active" : ""}" title="Mark Both Periods Present (+2 Attended, +2 Conducted)">
              ✓ Present
            </button>
            <button type="button" class="btn-mark-status btn-mark-absent ${overallStatus === "absent" ? "active" : ""}" title="Mark Both Periods Absent (+0 Attended, +2 Conducted)">
              ✕ Absent
            </button>
            <button type="button" class="btn-mark-status btn-mark-notconducted ${overallStatus === "not_conducted" ? "active" : ""}" title="Lab Cancelled / Not Conducted (0 Conducted)">
              ⊘ Not Conducted
            </button>
            <button type="button" class="btn-split-lab" title="Toggle individual period marking for partial conduction">
              ⚡ Split Lab
            </button>
            ${overallStatus !== "unmarked" ? `<button type="button" class="btn-clear-marking" title="Clear both periods marking">&times;</button>` : ""}
          </div>

          <div class="split-periods-tray" style="display: ${overallStatus === "split" ? "flex" : "none"};">
            <div class="split-period-subrow">
              <span class="split-period-sublabel">Period ${p1.period} (${formatTime12h(p1.startTime)} - ${formatTime12h(p1.endTime)}):</span>
              <div class="class-status-actions" style="margin:0;">
                <button type="button" class="btn-mark-status btn-mark-present btn-sm ${status1 === "present" ? "active" : ""}" data-subp="1" data-val="present">✓ Present</button>
                <button type="button" class="btn-mark-status btn-mark-absent btn-sm ${status1 === "absent" ? "active" : ""}" data-subp="1" data-val="absent">✕ Absent</button>
                <button type="button" class="btn-mark-status btn-mark-notconducted btn-sm ${status1 === "not_conducted" ? "active" : ""}" data-subp="1" data-val="not_conducted">⊘ Not Conducted</button>
              </div>
            </div>
            <div class="split-period-subrow">
              <span class="split-period-sublabel">Period ${p2.period} (${formatTime12h(p2.startTime)} - ${formatTime12h(p2.endTime)}):</span>
              <div class="class-status-actions" style="margin:0;">
                <button type="button" class="btn-mark-status btn-mark-present btn-sm ${status2 === "present" ? "active" : ""}" data-subp="2" data-val="present">✓ Present</button>
                <button type="button" class="btn-mark-status btn-mark-absent btn-sm ${status2 === "absent" ? "active" : ""}" data-subp="2" data-val="absent">✕ Absent</button>
                <button type="button" class="btn-mark-status btn-mark-notconducted btn-sm ${status2 === "not_conducted" ? "active" : ""}" data-subp="2" data-val="not_conducted">⊘ Not Conducted</button>
              </div>
            </div>
          </div>
        `;

        // Group actions: mark both periods together
        const presentBtn = card.querySelector(".class-status-actions > .btn-mark-present");
        const absentBtn = card.querySelector(".class-status-actions > .btn-mark-absent");
        const noclassBtn = card.querySelector(".class-status-actions > .btn-mark-notconducted");
        const clearBtn = card.querySelector(".class-status-actions > .btn-clear-marking");
        const splitToggleBtn = card.querySelector(".btn-split-lab");
        const splitTray = card.querySelector(".split-periods-tray");

        presentBtn.addEventListener("click", () => {
          setAttendanceStatus(activeMarkingDate, p1, sub.id, "present", false);
          setAttendanceStatus(activeMarkingDate, p2, sub.id, "present", true);
        });

        absentBtn.addEventListener("click", () => {
          setAttendanceStatus(activeMarkingDate, p1, sub.id, "absent", false);
          setAttendanceStatus(activeMarkingDate, p2, sub.id, "absent", true);
        });

        noclassBtn.addEventListener("click", () => {
          setAttendanceStatus(activeMarkingDate, p1, sub.id, "not_conducted", false);
          setAttendanceStatus(activeMarkingDate, p2, sub.id, "not_conducted", true);
        });

        if (clearBtn) {
          clearBtn.addEventListener("click", () => clearAttendanceStatus(activeMarkingDate, [p1.period, p2.period]));
        }

        splitToggleBtn.addEventListener("click", () => {
          const isOpen = splitTray.style.display === "flex";
          splitTray.style.display = isOpen ? "none" : "flex";
        });

        // Split Sub-rows actions
        card.querySelectorAll(".split-period-subrow button").forEach(btn => {
          btn.addEventListener("click", () => {
            const subPeriodNum = btn.dataset.subp === "1" ? p1 : p2;
            const targetVal = btn.dataset.val;
            setAttendanceStatus(activeMarkingDate, subPeriodNum, sub.id, targetVal, true);
          });
        });

        dailyClassesList.appendChild(card);
      } else {
        // ── Single Period Card ─────────────────────────────────────────────
        const p = item.periodNums[0];
        const periodObj = item.periods[0];
        const logEntry = attendanceLogs.find(l => l.date === activeMarkingDate && l.period === p);
        const currentStatus = logEntry ? logEntry.status : "unmarked";

        const row = document.createElement("div");
        row.className = `daily-class-row marked-${currentStatus}`;

        row.innerHTML = `
          <div class="class-period-col">
            <span class="class-period-num">Period ${p}</span>
            <span class="class-timing">${formatTime12h(periodObj.startTime)} - ${formatTime12h(periodObj.endTime)}</span>
          </div>

          <div class="class-subject-col">
            <div style="display:flex; align-items:center; gap:0.4rem; margin-bottom:0.2rem;">
              <span class="course-code-badge">${escapeHTML(sub.code)}</span>
              ${sub.faculty ? `<span class="faculty-info-sub">Faculty: ${escapeHTML(sub.faculty)}</span>` : ""}
            </div>
            <span class="class-subject-title">${escapeHTML(sub.name)}</span>
          </div>

          <div class="class-status-actions">
            <button type="button" class="btn-mark-status btn-mark-present ${currentStatus === "present" ? "active" : ""}" title="Mark Attended & Conducted">
              ✓ Present
            </button>
            <button type="button" class="btn-mark-status btn-mark-absent ${currentStatus === "absent" ? "active" : ""}" title="Mark Absent (Conducted)">
              ✕ Absent
            </button>
            <button type="button" class="btn-mark-status btn-mark-notconducted ${currentStatus === "not_conducted" ? "active" : ""}" title="Not Conducted / Class Cancelled">
              ⊘ Not Conducted
            </button>
            ${currentStatus !== "unmarked" ? `<button type="button" class="btn-clear-marking" title="Clear marking">&times;</button>` : ""}
          </div>
        `;

        const presentBtn = row.querySelector(".btn-mark-present");
        const absentBtn = row.querySelector(".btn-mark-absent");
        const noclassBtn = row.querySelector(".btn-mark-notconducted");
        const clearBtn = row.querySelector(".btn-clear-marking");

        presentBtn.addEventListener("click", () => setAttendanceStatus(activeMarkingDate, periodObj, sub.id, "present", true));
        absentBtn.addEventListener("click", () => setAttendanceStatus(activeMarkingDate, periodObj, sub.id, "absent", true));
        noclassBtn.addEventListener("click", () => setAttendanceStatus(activeMarkingDate, periodObj, sub.id, "not_conducted", true));

        if (clearBtn) {
          clearBtn.addEventListener("click", () => clearAttendanceStatus(activeMarkingDate, p));
        }

        dailyClassesList.appendChild(row);
      }
    });

    // 5. Attach Save Button Handler with Instant Feedback
    if (btnSaveDatewiseAttendance) {
      btnSaveDatewiseAttendance.onclick = () => {
        saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
        renderAttendance();
        if (datewiseFeedbackText) {
          datewiseFeedbackText.innerHTML = `<span style="color: var(--accent-green); font-weight: 600;">✓ Attendance for ${activeMarkingDate} saved and synced with Attendance Calculator!</span>`;
          setTimeout(() => {
            if (datewiseFeedbackText) datewiseFeedbackText.innerHTML = "";
          }, 3500);
        }
      };
    }
  }

  // Set or update marked class status (with optional render suppression for batch marking)
  function setAttendanceStatus(dateStr, periodObj, subjectId, newStatus, shouldRender = true) {
    const existingIndex = attendanceLogs.findIndex(l => l.date === dateStr && l.period === periodObj.period);
    if (existingIndex !== -1) {
      attendanceLogs[existingIndex].status = newStatus;
      attendanceLogs[existingIndex].subjectId = subjectId;
      attendanceLogs[existingIndex].timestamp = Date.now();
    } else {
      attendanceLogs.unshift({
        id: `att-log-${dateStr}-p${periodObj.period}`,
        date: dateStr,
        period: periodObj.period,
        startTime: periodObj.startTime,
        endTime: periodObj.endTime,
        subjectId: subjectId,
        status: newStatus,
        timestamp: Date.now()
      });
    }

    if (shouldRender) {
      saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
      renderAttendance();
    }
  }

  function clearAttendanceStatus(dateStr, periodNums) {
    const pSet = new Set(Array.isArray(periodNums) ? periodNums : [periodNums]);
    attendanceLogs = attendanceLogs.filter(l => !(l.date === dateStr && pSet.has(l.period)));
    saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
    renderAttendance();
  }

  // ── Render Recovery Calculator Cards (Part 4) ─────────────────────────────
  function renderRecoveryCalculator(stats) {
    if (!recoveryCardsGrid) return;
    recoveryCardsGrid.innerHTML = "";

    stats.subjectsList.forEach(sub => {
      const rec = calculateRecovery(sub.attended, sub.conducted, currentRecoveryTarget);
      const isCritical = rec.status === "critical";
      const isSafe = rec.status === "safe";

      const card = document.createElement("div");
      card.className = `recovery-item-card ${isCritical ? "is-critical" : ""}`;

      let adviceClass = "advice-safe";
      let statusTag = "tag-done";
      let statusLabel = "On Track";
      if (isCritical) {
        adviceClass = "advice-critical";
        statusTag = "tag-warning";
        statusLabel = "Recovery Required";
      } else if (sub.pct < currentRecoveryTarget + 5) {
        adviceClass = "advice-attention";
        statusTag = "tag-next";
        statusLabel = "Caution Buffer";
      }

      card.innerHTML = `
        <div class="recovery-item-header">
          <div>
            <span class="course-code-badge">${escapeHTML(sub.code)}</span>
            <h4 class="recovery-item-title">${escapeHTML(sub.name)}</h4>
          </div>
          <span class="recovery-percent-pill ${isCritical ? "text-warning" : "text-safe"}">${sub.pct}%</span>
        </div>

        <div class="recovery-advice-box ${adviceClass}">
          ${rec.message}
        </div>

        <div class="recovery-stats-table">
          <span>Target: <strong>${currentRecoveryTarget}%</strong></span>
          <span>Conducted: <strong>${sub.conducted}</strong></span>
          <span>Attended: <strong>${sub.attended}</strong></span>
          <span>Missed: <strong>${sub.absent}</strong></span>
          ${isCritical ? `<span>Projected after recovery: <strong>${rec.projectedPct}%</strong></span>` : `<span>Safe Bunks: <strong>${rec.safeBunks}</strong></span>`}
          <span>Status: <span class="badge-status ${statusTag}">${statusLabel}</span></span>
        </div>

        <div class="simulation-bar">
          <span>Simulate:</span>
          <button type="button" class="sim-chip" data-delta="1">+1 Class</button>
          <button type="button" class="sim-chip" data-delta="2">+2 Classes</button>
          <button type="button" class="sim-chip" data-delta="5">+5 Classes</button>
          <button type="button" class="sim-chip" data-miss="1">-1 Miss</button>
        </div>
      `;

      // Quick simulations
      card.querySelectorAll(".sim-chip").forEach(btn => {
        btn.addEventListener("click", e => {
          e.stopPropagation();
          const addAttend = Number(btn.dataset.delta) || 0;
          const addMiss = Number(btn.dataset.miss) || 0;
          const simAtt = sub.attended + addAttend;
          const simCond = sub.conducted + addAttend + addMiss;
          const simPct = Math.round((simAtt / simCond) * 1000) / 10;
          alert(`Simulation for ${sub.code}:\nAttending ${addAttend > 0 ? addAttend : 0} and missing ${addMiss > 0 ? addMiss : 0} upcoming classes would yield ${simAtt}/${simCond} = ${simPct}% attendance.`);
        });
      });

      // Click card to open subject attendance view
      card.style.cursor = "pointer";
      card.title = `Click to view attendance history & recovery details for ${sub.name}`;
      card.addEventListener("click", () => openSubjectAttendanceView(sub.id));

      recoveryCardsGrid.appendChild(card);
    });
  }

  // ── Render Detailed Subject Cards Grid (Part 3) ───────────────────────────
  function renderSubjectDetailedCards(stats) {
    if (!attendanceCardsGrid) return;
    attendanceCardsGrid.innerHTML = "";

    stats.subjectsList.forEach(sub => {
      const isShort = sub.pct < currentRecoveryTarget;
      const rec = calculateRecovery(sub.attended, sub.conducted, currentRecoveryTarget);

      const card = document.createElement("div");
      card.className = `dash-card attendance-card clickable-card ${isShort ? "border-warning" : ""}`;
      card.setAttribute("title", `Click to open complete attendance history & recovery planner for ${sub.name}`);

      card.innerHTML = `
        <div class="dash-card-header">
          <div>
            <span class="course-code-badge">${escapeHTML(sub.code)}</span>
            <h3 class="dash-card-title">${escapeHTML(sub.name)}</h3>
          </div>
          <span class="attendance-big-percent ${isShort ? "text-warning" : "text-safe"}">${sub.pct}%</span>
        </div>

        <div class="progress-track">
          <div class="progress-indicator ${isShort ? "bg-warning" : ""}" style="width: ${Math.min(100, sub.pct)}%;"></div>
        </div>

        <div class="attendance-card-stats">
          <span>Attended: <strong>${sub.attended}</strong></span>
          <span>Conducted: <strong>${sub.conducted}</strong></span>
          <span>Absent: <strong>${sub.absent}</strong></span>
        </div>

        <div class="attendance-advice-callout ${isShort ? "callout-warning" : "callout-safe"}">
          ${rec.message}
        </div>

        <div class="attendance-card-link-prompt">
          <span>View Subject Details &amp; History</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </div>
      `;

      // Click anywhere on card to open the dedicated subject attendance details page
      card.addEventListener("click", () => {
        openSubjectAttendanceView(sub.id);
      });

      attendanceCardsGrid.appendChild(card);
    });
  }

  // ── Render Analytics & History Log (Part 6) ───────────────────────────────
  function renderAnalytics(stats) {
    // 1. Subject Comparison Horizontal Bars
    if (subjectComparisonBars) {
      subjectComparisonBars.innerHTML = "";
      stats.subjectsList.forEach(sub => {
        const isShort = sub.pct < currentRecoveryTarget;
        const barItem = document.createElement("div");
        barItem.className = "comp-bar-item";
        barItem.innerHTML = `
          <div class="comp-bar-meta">
            <span class="comp-bar-title">${escapeHTML(sub.code)}: ${escapeHTML(sub.name)}</span>
            <span class="comp-bar-pct ${isShort ? "text-warning" : "text-safe"}">${sub.pct}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-indicator ${isShort ? "bg-warning" : ""}" style="width: ${Math.min(100, sub.pct)}%;"></div>
          </div>
        `;
        subjectComparisonBars.appendChild(barItem);
      });
    }

    // 2. Populate History Filter dropdowns
    if (attHistorySubjectFilter && attHistorySubjectFilter.options.length <= 1) {
      attHistorySubjectFilter.innerHTML = `<option value="">All Subjects</option>`;
      stats.subjectsList.forEach(s => {
        const o = document.createElement("option");
        o.value = s.id;
        o.textContent = `${s.code}: ${s.name}`;
        attHistorySubjectFilter.appendChild(o);
      });
    }

    // 3. History Table Body
    if (attHistoryTableBody) {
      attHistoryTableBody.innerHTML = "";

      const selectedSubId = attHistorySubjectFilter ? attHistorySubjectFilter.value : "";
      const selectedStatus = attHistoryStatusFilter ? attHistoryStatusFilter.value : "";

      const subjectsMap = {};
      (attConfig.subjects || []).forEach(s => { subjectsMap[s.id] = s; });

      const filteredLogs = attendanceLogs.filter(l => {
        const matchesSub = !selectedSubId || l.subjectId === selectedSubId;
        const matchesStatus = !selectedStatus || l.status === selectedStatus;
        return matchesSub && matchesStatus;
      }).slice(0, 35); // Show latest 35 entries

      if (filteredLogs.length === 0) {
        attHistoryTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-tertiary);padding:1.5rem">No matching attendance logs found.</td></tr>`;
        return;
      }

      filteredLogs.forEach(entry => {
        const sub = subjectsMap[entry.subjectId] || { code: "GEN", name: "Lecture" };
        let statusBadge = `<span class="badge-status tag-done">Present</span>`;
        if (entry.status === "absent") {
          statusBadge = `<span class="badge-status tag-warning">Absent</span>`;
        } else if (entry.status === "not_conducted") {
          statusBadge = `<span class="badge-status tag-next">Not Held</span>`;
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${entry.date}</strong></td>
          <td><span class="course-code-badge">${escapeHTML(sub.code)}</span> ${escapeHTML(sub.name)}</td>
          <td>${entry.period === 99 ? "Manual Entry" : `Period ${entry.period}`}</td>
          <td>${statusBadge}</td>
        `;
        attHistoryTableBody.appendChild(tr);
      });
    }
  }

  // ── Main Controller Entry: renderAttendance() ─────────────────────────────
  function renderAttendance() {
    const stats = calculateAttendanceStats();
    renderOverviewMetrics(stats);
    renderAIAdvisor(stats);
    renderLeaveSimulator(stats);
    renderWeeklyDigitalTimetable();
    renderDailyMarking();
    renderRecoveryCalculator(stats);
    renderSubjectDetailedCards(stats);
    renderAnalytics(stats);
  }

  // ── Weekly Digital Timetable Listeners ────────────────────────────────────
  if (timetableWeekdaysBar) {
    timetableWeekdaysBar.querySelectorAll(".tt-day-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        activeDigitalTimetableDay = pill.dataset.day;
        renderWeeklyDigitalTimetable();
      });
    });
  }

  if (ttAddPeriodQuickBtn) {
    ttAddPeriodQuickBtn.addEventListener("click", () => addPeriodToActiveDay(activeDigitalTimetableDay));
  }

  // ── Modal Launching Triggers ───────────────────────────────────────────────
  // Mark Today's Attendance (from Header or Timetable card)
  if (openDailyAttendanceModalBtn) {
    openDailyAttendanceModalBtn.addEventListener("click", () => openDailyAttendanceModal());
  }
  if (btnMarkTimetableQuick) {
    btnMarkTimetableQuick.addEventListener("click", () => openDailyAttendanceModal());
  }

  // Configure Timetable (from Header or Timetable card)
  if (openManualTimetableBtn) {
    openManualTimetableBtn.addEventListener("click", openManualTimetableModal);
  }
  if (btnEditTimetableDirect) {
    btnEditTimetableDirect.addEventListener("click", openManualTimetableModal);
  }

  // Student Profile Editing (from Header, Sidebar Chip, or Quick Edit icon)
  if (openProfileModalBtn) {
    openProfileModalBtn.addEventListener("click", openStudentOnboardingModal);
  }
  if (btnEditProfileQuick) {
    btnEditProfileQuick.addEventListener("click", (e) => {
      e.stopPropagation();
      openStudentOnboardingModal();
    });
  }
  if (sidebarProfileChip) {
    sidebarProfileChip.addEventListener("click", openStudentOnboardingModal);
  }

  // ── Student Onboarding Modal Listeners ────────────────────────────────────
  if (closeOnboardingModalBtn) closeOnboardingModalBtn.addEventListener("click", closeStudentOnboardingModal);
  if (cancelOnboardingBtn) cancelOnboardingBtn.addEventListener("click", closeStudentOnboardingModal);

  if (studentOnboardingModal) {
    studentOnboardingModal.querySelectorAll(".setup-target-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        studentOnboardingModal.querySelectorAll(".setup-target-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        if (onboardingTargetPct) onboardingTargetPct.value = chip.dataset.target;
      });
    });
  }

  if (studentOnboardingForm) {
    studentOnboardingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      studentProfile = {
        fullName: onboardingFullName ? onboardingFullName.value.trim() : "Rahul Sharma",
        rollNo: onboardingRollNo ? onboardingRollNo.value.trim() : "",
        university: onboardingUniversity ? onboardingUniversity.value.trim() : "Poornima University, Jaipur",
        course: onboardingCourse ? onboardingCourse.value.trim() : "B.Tech",
        branch: onboardingBranch ? onboardingBranch.value.trim() : "Artificial Intelligence & Machine Learning",
        semester: onboardingSemester ? onboardingSemester.value : "III",
        section: onboardingSection ? onboardingSection.value.trim() : "D",
        targetPct: onboardingTargetPct ? Number(onboardingTargetPct.value) || 75 : 75
      };

      saveStorage(STUDENT_PROFILE_KEY, studentProfile);
      applyStudentProfile(studentProfile);
      closeStudentOnboardingModal();
      renderAttendance();
    });
  }

  // ── Manual Timetable Setup Modal Listeners ─────────────────────────────────
  if (closeManualTimetableModalBtn) closeManualTimetableModalBtn.addEventListener("click", closeManualTimetableModal);
  if (cancelManualTimetableBtn) cancelManualTimetableBtn.addEventListener("click", closeManualTimetableModal);

  const manualTabsBar = document.getElementById("manualTimetableTabsBar");
  if (manualTabsBar) {
    manualTabsBar.querySelectorAll(".setup-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        manualTabsBar.querySelectorAll(".setup-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const tab = btn.dataset.tab;
        const tSub = document.getElementById("manualTabSubjects");
        const tTime = document.getElementById("manualTabTimetable");
        const tCrit = document.getElementById("manualTabTiming");
        if (tSub) tSub.style.display = tab === "subjects" ? "block" : "none";
        if (tTime) tTime.style.display = tab === "timetable" ? "block" : "none";
        if (tCrit) tCrit.style.display = tab === "timing" ? "block" : "none";
      });
    });
  }

  if (manualAddSubjectBtn && manualSubCodeInput && manualSubNameInput) {
    manualAddSubjectBtn.addEventListener("click", () => {
      const code = manualSubCodeInput.value.trim();
      const name = manualSubNameInput.value.trim();
      const faculty = manualSubFacultyInput ? manualSubFacultyInput.value.trim() : "";
      const type = manualSubTypeInput ? manualSubTypeInput.value : "Theory";
      if (!code || !name) {
        alert("Please enter both Course Code and Subject Name.");
        return;
      }
      const isLab = type.toLowerCase().includes("lab");
      const newId = `sub-${Date.now()}`;
      tempManualConfig.subjects.push({ id: newId, code, name, faculty, type, isLab });
      manualSubCodeInput.value = "";
      manualSubNameInput.value = "";
      if (manualSubFacultyInput) manualSubFacultyInput.value = "";
      renderManualSubjectsList();
      renderManualTimetableDay();
    });
  }

  if (manualWeekdayTabs) {
    manualWeekdayTabs.querySelectorAll(".setup-day-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        activeManualSetupDay = tab.dataset.day;
        renderManualTimetableDay();
      });
    });
  }

  if (manualAddPeriodBtn) {
    manualAddPeriodBtn.addEventListener("click", () => {
      if (!tempManualConfig.timetable) tempManualConfig.timetable = {};
      if (!tempManualConfig.timetable[activeManualSetupDay]) tempManualConfig.timetable[activeManualSetupDay] = [];
      const periods = tempManualConfig.timetable[activeManualSetupDay];
      const nextNum = periods.length + 1;
      const defaultSub = (tempManualConfig.subjects && tempManualConfig.subjects[0]) ? tempManualConfig.subjects[0].id : "sub-1";

      let sTime = "08:00";
      let eTime = "08:55";
      if (periods.length > 0) {
        const last = periods[periods.length - 1];
        sTime = last.endTime || "08:55";
        const [h, m] = sTime.split(":").map(Number);
        const endH = Math.min(23, h + 1);
        eTime = `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      }

      periods.push({
        id: `tt-${activeManualSetupDay.toLowerCase()}-${nextNum}-${Date.now()}`,
        period: nextNum,
        startTime: sTime,
        endTime: eTime,
        subjectId: defaultSub,
        isLab: false
      });

      renderManualTimetableDay();
    });
  }

  if (saveManualTimetableBtn) {
    saveManualTimetableBtn.addEventListener("click", () => {
      if (manualTargetPctInput) {
        tempManualConfig.minAttendancePct = Math.max(50, Math.min(99, Number(manualTargetPctInput.value) || 75));
      }
      if (manualClassesPerDayInput) {
        tempManualConfig.classesPerDay = Math.max(1, Number(manualClassesPerDayInput.value) || 5);
      }

      attConfig = JSON.parse(JSON.stringify(tempManualConfig));
      currentRecoveryTarget = attConfig.minAttendancePct;

      saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
      closeManualTimetableModal();
      renderAttendance();
      alert("✓ College Timetable Successfully Saved & Applied!");
    });
  }

  // ── Daily Attendance Modal Listeners ──────────────────────────────────────
  if (closeDailyAttendanceModalBtn) closeDailyAttendanceModalBtn.addEventListener("click", closeDailyAttendanceModal);
  if (closeDailyAttendanceFooterBtn) closeDailyAttendanceFooterBtn.addEventListener("click", closeDailyAttendanceModal);
  if (saveDailyAttendanceBtn) saveDailyAttendanceBtn.addEventListener("click", saveDailyModalAttendance);

  if (modalAttDateInput) {
    modalAttDateInput.addEventListener("change", (e) => {
      if (e.target.value) {
        activeDailyModalDate = e.target.value;
        stagedModalMarks = {};
        renderModalDailyClasses();
      }
    });
  }

  if (modalAttTodayBtn) {
    modalAttTodayBtn.addEventListener("click", () => {
      activeDailyModalDate = formatDateKey(new Date());
      if (modalAttDateInput) modalAttDateInput.value = activeDailyModalDate;
      stagedModalMarks = {};
      renderModalDailyClasses();
    });
  }

  if (modalAttPrevDayBtn) {
    modalAttPrevDayBtn.addEventListener("click", () => {
      const cur = new Date(activeDailyModalDate + "T00:00:00");
      cur.setDate(cur.getDate() - 1);
      activeDailyModalDate = formatDateKey(cur);
      if (modalAttDateInput) modalAttDateInput.value = activeDailyModalDate;
      stagedModalMarks = {};
      renderModalDailyClasses();
    });
  }

  if (modalAttNextDayBtn) {
    modalAttNextDayBtn.addEventListener("click", () => {
      const cur = new Date(activeDailyModalDate + "T00:00:00");
      cur.setDate(cur.getDate() + 1);
      activeDailyModalDate = formatDateKey(cur);
      if (modalAttDateInput) modalAttDateInput.value = activeDailyModalDate;
      stagedModalMarks = {};
      renderModalDailyClasses();
    });
  }

  // ── Dedicated Subject Attendance Details View Listeners ───────────────────
  if (btnBackToAttendance) {
    btnBackToAttendance.addEventListener("click", () => {
      switchView("attendance");
    });
  }

  if (viewSubjectAttendance) {
    viewSubjectAttendance.querySelectorAll(".target-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const val = Number(chip.dataset.subtarget) || 75;
        activeDetailRecoveryTarget = val;
        if (subCustomTargetInput) subCustomTargetInput.value = val;
        renderSubjectDetailContent();
      });
    });
  }

  if (subCustomTargetInput) {
    subCustomTargetInput.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      if (val >= 50 && val <= 99) {
        activeDetailRecoveryTarget = val;
        renderSubjectDetailContent();
      }
    });
  }

  if (subHistoryFilterStatus) {
    subHistoryFilterStatus.addEventListener("change", () => {
      renderSubjectDetailContent();
    });
  }

  if (openAddSubjectLogModalBtn) {
    openAddSubjectLogModalBtn.addEventListener("click", () => {
      openManualAddLogModal(activeDetailSubjectId);
    });
  }

  // ── Manual Add Log Modal Listeners ─────────────────────────────────────────
  if (closeManualAddLogModalBtn) closeManualAddLogModalBtn.addEventListener("click", closeManualAddLogModal);
  if (cancelManualAddLogBtn) cancelManualAddLogBtn.addEventListener("click", closeManualAddLogModal);

  if (manualAddLogForm) {
    manualAddLogForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const subId = manualLogSubjectId ? manualLogSubjectId.value : activeDetailSubjectId;
      const logDate = manualLogDateInput ? manualLogDateInput.value : formatDateKey(new Date());
      const timeSlot = manualLogTimeSlot ? manualLogTimeSlot.value : "08:00 – 08:55 AM";
      const weight = manualLogWeight ? Number(manualLogWeight.value) || 1 : 1;
      const selectedRadio = manualAddLogForm.querySelector('input[name="manualLogStatus"]:checked');
      const status = selectedRadio ? selectedRadio.value : "present";

      attendanceLogs.unshift({
        id: `att-log-${logDate}-manual-${Date.now()}`,
        date: logDate,
        period: 99,
        startTime: timeSlot.split("–")[0]?.trim() || "08:00",
        endTime: timeSlot.split("–")[1]?.trim() || "08:55",
        subjectId: subId,
        weight: weight,
        status: status,
        timestamp: Date.now()
      });

      saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
      closeManualAddLogModal();
      renderSubjectDetailContent();
      renderAttendance();
      if (typeof renderOverviewWidgets === "function") renderOverviewWidgets();
    });
  }

  // ── AI Attendance Advisor Event Listeners (Part 3 & 6) ─────────────────────
  aiPromptChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const q = chip.dataset.query;
      if (q) handleAIAdvisorQuery(q);
    });
  });

  if (aiAdvisorSendBtn && aiAdvisorInput) {
    aiAdvisorSendBtn.addEventListener("click", () => {
      const val = aiAdvisorInput.value.trim();
      if (val) {
        handleAIAdvisorQuery(val);
        aiAdvisorInput.value = "";
      }
    });

    aiAdvisorInput.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = aiAdvisorInput.value.trim();
        if (val) {
          handleAIAdvisorQuery(val);
          aiAdvisorInput.value = "";
        }
      }
    });
  }

  if (aiChangeTargetQuickBtn) {
    aiChangeTargetQuickBtn.addEventListener("click", openManualTimetableModal);
  }

  // ── Leave Impact Simulator Event Listeners (Part 5) ───────────────────────
  if (simDateSelect) {
    simDateSelect.addEventListener("change", e => {
      if (e.target.value) {
        activeSimDate = e.target.value;
        simDatePresets.forEach(b => b.classList.remove("active"));
        calculateLeaveImpact(activeSimDate);
      }
    });
  }

  simDatePresets.forEach(presetBtn => {
    presetBtn.addEventListener("click", () => {
      simDatePresets.forEach(b => b.classList.remove("active"));
      presetBtn.classList.add("active");
      const type = presetBtn.dataset.preset;
      const d = new Date();

      if (type === "tomorrow") {
        d.setDate(d.getDate() + 1);
      } else if (type === "day_after") {
        d.setDate(d.getDate() + 2);
      } else if (type === "next_monday") {
        const curDay = d.getDay(); // 0 is Sun, 1 is Mon
        const daysUntilMon = ((1 - curDay + 7) % 7) || 7;
        d.setDate(d.getDate() + daysUntilMon);
      }

      activeSimDate = formatDateKey(d);
      if (simDateSelect) simDateSelect.value = activeSimDate;
      calculateLeaveImpact(activeSimDate);
    });
  });

  if (simMinusBtn && simCustomMissCount) {
    simMinusBtn.addEventListener("click", () => {
      const cur = Math.max(1, (Number(simCustomMissCount.value) || 1) - 1);
      simCustomMissCount.value = cur;
    });
  }

  if (simPlusBtn && simCustomMissCount) {
    simPlusBtn.addEventListener("click", () => {
      const cur = Math.min(20, (Number(simCustomMissCount.value) || 1) + 1);
      simCustomMissCount.value = cur;
    });
  }

  if (runSimulationBtn) {
    runSimulationBtn.addEventListener("click", () => {
      const targetDate = (simDateSelect && simDateSelect.value) ? simDateSelect.value : activeSimDate;
      if (targetDate) calculateLeaveImpact(targetDate);
    });
  }

  // ── Date Navigation Listeners (Daily Card) ────────────────────────────────
  if (attCurrentDateInput) {
    attCurrentDateInput.addEventListener("change", e => {
      if (e.target.value) {
        const todayKey = formatDateKey(new Date());
        let chosenDate = e.target.value;
        if (chosenDate > todayKey) {
          chosenDate = todayKey;
          e.target.value = todayKey;
        }
        activeMarkingDate = chosenDate;
        renderDailyMarking();
      }
    });
  }

  if (attTodayBtn) {
    attTodayBtn.addEventListener("click", () => {
      activeMarkingDate = formatDateKey(new Date());
      renderDailyMarking();
    });
  }

  if (attPrevDayBtn) {
    attPrevDayBtn.addEventListener("click", () => {
      const cur = new Date(activeMarkingDate + "T00:00:00");
      cur.setDate(cur.getDate() - 1);
      activeMarkingDate = formatDateKey(cur);
      renderDailyMarking();
    });
  }

  if (attNextDayBtn) {
    attNextDayBtn.addEventListener("click", () => {
      const todayKey = formatDateKey(new Date());
      if (activeMarkingDate >= todayKey) return;
      const cur = new Date(activeMarkingDate + "T00:00:00");
      cur.setDate(cur.getDate() + 1);
      const nextKey = formatDateKey(cur);
      if (nextKey <= todayKey) {
        activeMarkingDate = nextKey;
        renderDailyMarking();
      }
    });
  }

  // ── Analytics Filters Listeners ───────────────────────────────────────────
  if (attHistorySubjectFilter) {
    attHistorySubjectFilter.addEventListener("change", () => {
      const stats = calculateAttendanceStats();
      renderAnalytics(stats);
    });
  }
  if (attHistoryStatusFilter) {
    attHistoryStatusFilter.addEventListener("change", () => {
      const stats = calculateAttendanceStats();
      renderAnalytics(stats);
    });
  }

  // ── Overview Navigation Links to Attendance Tracker ───────────────────────
  const viewAllAttendanceBtn = document.getElementById("viewAllAttendanceBtn");
  if (viewAllAttendanceBtn) {
    viewAllAttendanceBtn.addEventListener("click", () => switchView("attendance"));
  }
  const overviewAttMetricCard = document.getElementById("overviewAttMetricCard");
  if (overviewAttMetricCard) {
    overviewAttMetricCard.addEventListener("click", () => switchView("attendance"));
  }

  // ── Reset to Semester Defaults ────────────────────────────────────────────
  if (resetAttendanceBtn) {
    resetAttendanceBtn.addEventListener("click", () => {
      if (confirm("Reset attendance tracker and timetable to standard semester defaults?")) {
        attConfig = JSON.parse(JSON.stringify(DEFAULT_ATT_CONFIG));
        attendanceLogs = generateDefaultAttendanceLogs(attConfig);
        currentRecoveryTarget = 75;
        saveStorage(ATTENDANCE_CONFIG_KEY, attConfig);
        saveStorage(ATTENDANCE_LOG_KEY, attendanceLogs);
        renderAttendance();
      }
    });
  }

  // Initial attendance & profile system boot
  applyStudentProfile(studentProfile);
  renderAttendance();


  /* ==========================================================================
   9. SMART NOTES MODULE — with File & Image Attachments (Milestone 4+)
   ========================================================================== */

  // ── Allowed File Formats & Limits ──────────────────────────────────────────
  const ALLOWED_IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
  const ALLOWED_FILE_EXTS = [".pdf", ".doc", ".docx", ".txt"];
  const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain"
  ];
  const MAX_FILE_SIZE_MB = 25; // MB per file

  // ── UI References ──────────────────────────────────────────────────────────
  const recentNotesList = document.getElementById("recentNotesList");
  const fullNotesGrid = document.getElementById("fullNotesGrid");
  const viewAllNotesBtn = document.getElementById("viewAllNotesBtn");
  const newNoteModal = document.getElementById("newNoteModal");
  const quickNewNoteBtn = document.getElementById("quickNewNoteBtn");
  const notesAddBtn = document.getElementById("notesAddBtn");
  const closeNewNoteModalBtn = document.getElementById("closeNewNoteModalBtn");
  const newNoteForm = document.getElementById("newNoteForm");

  // Modal fields
  const editNoteIdField = document.getElementById("editNoteId");
  const noteModalTag = document.getElementById("noteModalTag");
  const noteModalTitle = document.getElementById("noteModalTitle");
  const noteModalSubtitle = document.getElementById("noteModalSubtitle");
  const noteSubmitBtn = document.getElementById("noteSubmitBtn");
  const noteCourseInput = document.getElementById("noteCourseInput");
  const noteTitleInput = document.getElementById("noteTitleInput");
  const noteContentEditable = document.getElementById("noteContentEditable");
  const noteContentInput = document.getElementById("noteContentInput");
  const noteTagsInput = document.getElementById("noteTagsInput");
  const noteSaveStatus = document.getElementById("noteSaveStatus");
  const noteCourseError = document.getElementById("noteCourseError");
  const noteTitleError = document.getElementById("noteTitleError");
  const noteContentError = document.getElementById("noteContentError");

  // Attachment controls
  const triggerImageUpload = document.getElementById("triggerImageUpload");
  const triggerFileUpload = document.getElementById("triggerFileUpload");
  const noteImageUploadInput = document.getElementById("noteImageUploadInput");
  const noteFileUploadInput = document.getElementById("noteFileUploadInput");
  const pendingAttachmentsPreview = document.getElementById("pendingAttachmentsPreview");
  const attachUploadError = document.getElementById("attachUploadError");

  // Image Lightbox
  const imageLightbox = document.getElementById("imageLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");

  // PDF Preview Modal
  const pdfPreviewModal = document.getElementById("pdfPreviewModal");
  const pdfPreviewTitle = document.getElementById("pdfPreviewTitle");
  const pdfPreviewFrame = document.getElementById("pdfPreviewFrame");
  const pdfDownloadLink = document.getElementById("pdfDownloadLink");
  const closePdfModalBtn = document.getElementById("closePdfModalBtn");
  let activePdfBlobUrl = null;

  // Filter controls
  const notesSearchInput = document.getElementById("notesSearchInput");
  const notesSubjectFilter = document.getElementById("notesSubjectFilter");
  const notesTagFilter = document.getElementById("notesTagFilter");
  const notesSortSelect = document.getElementById("notesSortSelect");

  // ── Pending and Modal Attachment State ────────────────────────────────────
  let pendingAttachments = []; // Array of new files: { tempId, name, type, size, file, objectURL, isImage, ext }
  let modalExistingAttach = []; // Array of already saved attachments in current note being edited: { id, name, type, size, isImage }
  let removedExistingIds = []; // Attachments removed while in edit mode

  // ── Migrate old notes that lack new fields ─────────────────────────────────
  notesList = notesList.map(n => ({
    tags: [],
    pinned: false,
    created: Date.now(),
    lastEdited: Date.now(),
    attachments: [],
    ...n
  }));
  saveStorage(NOTES_STORAGE_KEY, notesList);

  // ── Helper: unique sorted values ───────────────────────────────────────────
  function uniqueSubjects() {
    return [...new Set(notesList.map(n => (n.course || "").trim()).filter(Boolean))].sort();
  }
  function uniqueTags() {
    const all = [];
    notesList.forEach(n => (n.tags || []).forEach(t => all.push(t.trim())));
    return [...new Set(all.filter(Boolean))].sort();
  }

  // ── Populate filter dropdowns ──────────────────────────────────────────────
  function populateNoteFilters() {
    if (!notesSubjectFilter || !notesTagFilter) return;
    const curSubj = notesSubjectFilter.value;
    const curTag = notesTagFilter.value;

    notesSubjectFilter.innerHTML = `<option value="">All Subjects</option>`;
    uniqueSubjects().forEach(s => {
      const o = document.createElement("option");
      o.value = s; o.textContent = s;
      if (s === curSubj) o.selected = true;
      notesSubjectFilter.appendChild(o);
    });

    notesTagFilter.innerHTML = `<option value="">All Tags</option>`;
    uniqueTags().forEach(t => {
      const o = document.createElement("option");
      o.value = t; o.textContent = t;
      if (t === curTag) o.selected = true;
      notesTagFilter.appendChild(o);
    });
  }

  // ── Apply filters + sort → return filtered list ───────────────────────────
  function applyFiltersAndSort() {
    const q = notesSearchInput ? notesSearchInput.value.trim().toLowerCase() : "";
    const subj = notesSubjectFilter ? notesSubjectFilter.value.trim() : "";
    const tag = notesTagFilter ? notesTagFilter.value.trim() : "";
    const sortBy = notesSortSelect ? notesSortSelect.value : "edited";

    let list = notesList.filter(n => {
      const inSearch = !q ||
        (n.title || "").toLowerCase().includes(q) ||
        (n.course || "").toLowerCase().includes(q) ||
        (n.content || "").replace(/<[^>]+>/g, "").toLowerCase().includes(q);
      const inSubj = !subj || (n.course || "").trim() === subj;
      const inTag = !tag || (n.tags || []).map(t => t.trim()).includes(tag);
      return inSearch && inSubj && inTag;
    });

    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const aT = sortBy === "created" ? (a.created || 0) : (a.lastEdited || 0);
      const bT = sortBy === "created" ? (b.created || 0) : (b.lastEdited || 0);
      return bT - aT;
    });
    return list;
  }

  // ── Format relative timestamp ──────────────────────────────────────────────
  function relativeTime(ts) {
    if (!ts) return "";
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  // ── Build tag chip HTML ────────────────────────────────────────────────────
  function buildTagChips(tags) {
    if (!tags || tags.length === 0) return "";
    return `<div class="note-tags-row">${tags.map(t =>
      `<span class="note-tag-chip">${escapeHTML(t)}</span>`).join("")}</div>`;
  }

  // ── File formatting helpers ───────────────────────────────────────────────
  function getFileExtension(filename) {
    const parts = (filename || "").split(".");
    return parts.length > 1 ? ("." + parts.pop()).toLowerCase() : "";
  }

  function getFileIcon(type, filename = "") {
    const ext = getFileExtension(filename);
    if (type === "application/pdf" || ext === ".pdf") {
      return `<svg class="file-icon pdf" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    }
    if (type === "text/plain" || ext === ".txt") {
      return `<svg class="file-icon txt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    }
    return `<svg class="file-icon doc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
  }

  function formatFileSize(bytes) {
    if (!bytes || isNaN(bytes)) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  function getFileLabelType(mimeType, filename = "") {
    const ext = getFileExtension(filename);
    if (ext === ".pdf" || mimeType === "application/pdf") return "PDF";
    if (ext === ".doc" || mimeType === "application/msword") return "DOC";
    if (ext === ".docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "DOCX";
    if (ext === ".txt" || mimeType === "text/plain") return "TXT";
    if (ext === ".jpg" || ext === ".jpeg" || mimeType === "image/jpeg") return "JPG";
    if (ext === ".png" || mimeType === "image/png") return "PNG";
    if (ext === ".webp" || mimeType === "image/webp") return "WEBP";
    return ext ? ext.replace(".", "").toUpperCase() : "FILE";
  }

  // ── Lightbox for Images ───────────────────────────────────────────────────
  function openLightbox(src, caption) {
    if (!imageLightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || "Image Attachment";
    imageLightbox.style.display = "flex";
  }

  function closeLightbox() {
    if (!imageLightbox) return;
    imageLightbox.style.display = "none";
    if (lightboxImg) lightboxImg.src = "";
  }

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (imageLightbox) {
    imageLightbox.addEventListener("click", e => {
      if (e.target === imageLightbox) closeLightbox();
    });
  }

  // ── In-App PDF Preview Modal ──────────────────────────────────────────────
  function openPdfPreview(blobUrl, filename) {
    if (!pdfPreviewModal || !pdfPreviewFrame) return;
    if (activePdfBlobUrl) {
      URL.revokeObjectURL(activePdfBlobUrl);
    }
    activePdfBlobUrl = blobUrl;
    pdfPreviewFrame.src = blobUrl;
    if (pdfPreviewTitle) pdfPreviewTitle.textContent = filename || "Document Preview";
    if (pdfDownloadLink) {
      pdfDownloadLink.href = blobUrl;
      pdfDownloadLink.download = filename || "document.pdf";
    }
    pdfPreviewModal.classList.add("active");
    pdfPreviewModal.style.display = "flex";
  }

  function closePdfPreview() {
    if (!pdfPreviewModal) return;
    pdfPreviewModal.classList.remove("active");
    pdfPreviewModal.style.display = "none";
    if (pdfPreviewFrame) pdfPreviewFrame.src = "";
    if (activePdfBlobUrl) {
      URL.revokeObjectURL(activePdfBlobUrl);
      activePdfBlobUrl = null;
    }
  }

  if (closePdfModalBtn) closePdfModalBtn.addEventListener("click", closePdfPreview);
  if (pdfPreviewModal) {
    pdfPreviewModal.addEventListener("click", e => {
      if (e.target === pdfPreviewModal) closePdfPreview();
    });
  }

  // ── Error Message Banner ──────────────────────────────────────────────────
  function showAttachError(msg) {
    if (!attachUploadError) return;
    attachUploadError.textContent = msg;
    attachUploadError.style.display = "block";
    setTimeout(() => { if (attachUploadError) attachUploadError.style.display = "none"; }, 5000);
  }

  // ── Render Attachments inside the Modal (both existing & pending) ──────────
  function renderModalAttachments() {
    if (!pendingAttachmentsPreview) return;
    const totalCount = modalExistingAttach.length + pendingAttachments.length;
    if (totalCount === 0) {
      pendingAttachmentsPreview.style.display = "none";
      pendingAttachmentsPreview.innerHTML = "";
      return;
    }

    pendingAttachmentsPreview.style.display = "grid";
    pendingAttachmentsPreview.innerHTML = "";

    // 1. Existing Attachments (if editing)
    modalExistingAttach.forEach(att => {
      const item = document.createElement("div");
      item.className = `pending-attach-item${att.isImage ? " is-image" : ""}`;
      item.dataset.existingId = att.id;

      if (att.isImage) {
        item.innerHTML = `
          <div class="pending-img-wrap" id="modal-img-${att.id}">
            <div class="note-img-loading">Loading…</div>
            <button type="button" class="pending-remove-btn" title="Remove image">×</button>
          </div>
          <span class="pending-attach-name">${escapeHTML(att.name)}</span>
        `;
        // Load thumbnail async from IndexedDB
        NotesAttachmentsDB.getAttachment(att.id).then(rec => {
          const wrap = item.querySelector(`#modal-img-${att.id}`);
          if (wrap && rec) {
            const url = NotesAttachmentsDB.arrayBufferToObjectURL(rec.data, rec.type);
            wrap.innerHTML = `
              <img src="${url}" alt="${escapeHTML(att.name)}" class="pending-img-thumb">
              <button type="button" class="pending-remove-btn" title="Remove image">×</button>
            `;
            wrap.querySelector(".pending-remove-btn").addEventListener("click", () => {
              removedExistingIds.push(att.id);
              modalExistingAttach = modalExistingAttach.filter(a => a.id !== att.id);
              renderModalAttachments();
            });
          }
        }).catch(() => { });
      } else {
        item.innerHTML = `
          <div class="pending-file-wrap">
            ${getFileIcon(att.type, att.name)}
            <div class="pending-file-info">
              <span class="pending-attach-name">${escapeHTML(att.name)}</span>
              <span class="pending-attach-meta">${getFileLabelType(att.type, att.name)} · ${formatFileSize(att.size)}</span>
            </div>
            <button type="button" class="pending-remove-btn" title="Remove file">×</button>
          </div>
        `;
        item.querySelector(".pending-remove-btn").addEventListener("click", () => {
          removedExistingIds.push(att.id);
          modalExistingAttach = modalExistingAttach.filter(a => a.id !== att.id);
          renderModalAttachments();
        });
      }
      pendingAttachmentsPreview.appendChild(item);
    });

    // 2. Pending Attachments (newly added files)
    pendingAttachments.forEach(att => {
      const item = document.createElement("div");
      item.className = `pending-attach-item${att.isImage ? " is-image" : ""}`;
      item.dataset.tempId = att.tempId;

      if (att.isImage) {
        item.innerHTML = `
          <div class="pending-img-wrap">
            <img src="${att.objectURL}" alt="${escapeHTML(att.name)}" class="pending-img-thumb">
            <button type="button" class="pending-remove-btn" title="Remove image">×</button>
          </div>
          <span class="pending-attach-name">${escapeHTML(att.name)}</span>
        `;
      } else {
        item.innerHTML = `
          <div class="pending-file-wrap">
            ${getFileIcon(att.type, att.name)}
            <div class="pending-file-info">
              <span class="pending-attach-name">${escapeHTML(att.name)}</span>
              <span class="pending-attach-meta">${getFileLabelType(att.type, att.name)} · ${formatFileSize(att.size)}</span>
            </div>
            <button type="button" class="pending-remove-btn" title="Remove file">×</button>
          </div>
        `;
      }

      item.querySelector(".pending-remove-btn").addEventListener("click", () => {
        if (att.objectURL) URL.revokeObjectURL(att.objectURL);
        pendingAttachments = pendingAttachments.filter(a => a.tempId !== att.tempId);
        renderModalAttachments();
      });

      pendingAttachmentsPreview.appendChild(item);
    });
  }

  // ── Handle File Selection ─────────────────────────────────────────────────
  function handleFileSelection(fileList, forImagesOnly) {
    if (!fileList || fileList.length === 0) return;

    Array.from(fileList).forEach(file => {
      const ext = getFileExtension(file.name);
      const isImg = ALLOWED_IMAGE_EXTS.includes(ext) || ALLOWED_IMAGE_TYPES.includes(file.type);
      const isDoc = ALLOWED_FILE_EXTS.includes(ext) || ALLOWED_FILE_TYPES.includes(file.type);

      if (forImagesOnly && !isImg) {
        showAttachError(`"${file.name}" is not a supported image format. Please select JPG, PNG, or WEBP.`);
        return;
      }
      if (!isImg && !isDoc) {
        showAttachError(`"${file.name}" is unsupported. Supported: PDF, DOC, DOCX, TXT, JPG, PNG, WEBP.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        showAttachError(`"${file.name}" exceeds the ${MAX_FILE_SIZE_MB}MB size limit.`);
        return;
      }

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const objectURL = isImg ? URL.createObjectURL(file) : null;

      pendingAttachments.push({
        tempId,
        name: file.name,
        type: file.type || (isImg ? "image/jpeg" : "application/octet-stream"),
        size: file.size,
        file,
        objectURL,
        isImage: isImg,
        ext
      });
    });

    renderModalAttachments();
  }

  // File button listeners
  if (triggerImageUpload && noteImageUploadInput) {
    triggerImageUpload.addEventListener("click", () => noteImageUploadInput.click());
    noteImageUploadInput.addEventListener("change", e => {
      handleFileSelection(e.target.files, true);
      noteImageUploadInput.value = "";
    });
  }

  if (triggerFileUpload && noteFileUploadInput) {
    triggerFileUpload.addEventListener("click", () => noteFileUploadInput.click());
    noteFileUploadInput.addEventListener("change", e => {
      handleFileSelection(e.target.files, false);
      noteFileUploadInput.value = "";
    });
  }

  // ── Save Pending Attachments to IndexedDB ──────────────────────────────────
  async function persistPendingAttachments(noteId) {
    const savedList = [];
    for (const att of pendingAttachments) {
      try {
        const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const buffer = await att.file.arrayBuffer();
        await NotesAttachmentsDB.saveAttachment({
          id,
          noteId,
          name: att.name,
          type: att.type,
          size: att.size,
          data: buffer,
          isImage: att.isImage,
          createdAt: Date.now()
        });
        savedList.push({
          id,
          name: att.name,
          type: att.type,
          size: att.size,
          isImage: att.isImage
        });
        if (att.objectURL) URL.revokeObjectURL(att.objectURL);
      } catch (err) {
        console.error("Attachment save error:", att.name, err);
        showAttachError(`Could not save "${att.name}" to offline storage.`);
      }
    }
    pendingAttachments = [];
    return savedList;
  }

  // ── Render Saved Attachments on Note Card ─────────────────────────────────
  async function buildCardAttachments(note) {
    const list = note.attachments || [];
    if (list.length === 0) return null;

    const container = document.createElement("div");
    container.className = "note-attach-display";

    // Separate Images & Files
    const images = list.filter(a => a.isImage);
    const files = list.filter(a => !a.isImage);

    // 1. Image Thumbnails Grid
    if (images.length > 0) {
      const imgGrid = document.createElement("div");
      imgGrid.className = "note-card-images-grid";

      for (const meta of images) {
        const wrap = document.createElement("div");
        wrap.className = "note-img-thumb-wrap";
        wrap.title = `Click to expand: ${meta.name}`;
        wrap.innerHTML = `<div class="note-img-loading">Loading…</div>`;

        const removeBtn = document.createElement("button");
        removeBtn.className = "note-attach-remove-btn";
        removeBtn.title = "Delete image";
        removeBtn.innerHTML = "×";
        removeBtn.addEventListener("click", async e => {
          e.stopPropagation();
          if (!confirm(`Delete image "${meta.name}"?`)) return;
          await deleteSingleAttachment(note, meta.id);
        });

        wrap.appendChild(removeBtn);
        imgGrid.appendChild(wrap);

        // Load image data from IndexedDB
        NotesAttachmentsDB.getAttachment(meta.id).then(rec => {
          if (!rec) {
            wrap.innerHTML = `<span class="attach-missing">Missing</span>`;
            return;
          }
          const url = NotesAttachmentsDB.arrayBufferToObjectURL(rec.data, rec.type);
          wrap.innerHTML = `<img src="${url}" alt="${escapeHTML(meta.name)}" class="note-img-thumb" loading="lazy">`;
          wrap.appendChild(removeBtn);
          wrap.addEventListener("click", () => openLightbox(url, meta.name));
        }).catch(() => {
          wrap.innerHTML = `<span class="attach-missing">Error</span>`;
        });
      }
      container.appendChild(imgGrid);
    }

    // 2. Document File Attachments
    if (files.length > 0) {
      for (const meta of files) {
        const ext = getFileExtension(meta.name);
        const isPdf = ext === ".pdf" || meta.type === "application/pdf";
        const item = document.createElement("div");
        item.className = "note-file-attach";

        item.innerHTML = `
          ${getFileIcon(meta.type, meta.name)}
          <div class="note-file-attach-info">
            <span class="note-file-attach-name" title="${escapeHTML(meta.name)}">${escapeHTML(meta.name)}</span>
            <span class="note-file-attach-meta">${getFileLabelType(meta.type, meta.name)} &bull; ${formatFileSize(meta.size)}</span>
          </div>
          <div class="note-file-attach-actions">
            ${isPdf ? `<button class="note-attach-action-btn btn-open-file" title="In-app PDF Preview">Preview</button>` : ""}
            <button class="note-attach-action-btn btn-download-file" title="Download ${escapeHTML(meta.name)}">Download</button>
            <button class="note-attach-action-btn btn-remove-file" title="Remove attachment">&times;</button>
          </div>
        `;

        // PDF In-App Preview
        if (isPdf) {
          const previewBtn = item.querySelector(".btn-open-file");
          if (previewBtn) {
            previewBtn.addEventListener("click", async e => {
              e.stopPropagation();
              try {
                const rec = await NotesAttachmentsDB.getAttachment(meta.id);
                if (!rec) { alert("File not found in storage."); return; }
                const url = NotesAttachmentsDB.arrayBufferToObjectURL(rec.data, rec.type || "application/pdf");
                openPdfPreview(url, meta.name);
              } catch (err) {
                alert("Failed to load PDF preview.");
              }
            });
          }
        }

        // Download Action
        item.querySelector(".btn-download-file").addEventListener("click", async e => {
          e.stopPropagation();
          try {
            const rec = await NotesAttachmentsDB.getAttachment(meta.id);
            if (!rec) { alert("File not found in offline storage."); return; }
            const url = NotesAttachmentsDB.arrayBufferToObjectURL(rec.data, rec.type || "application/octet-stream");
            const a = document.createElement("a");
            a.href = url;
            a.download = meta.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 60000);
          } catch (err) {
            alert("Could not download file.");
          }
        });

        // Remove Action
        item.querySelector(".btn-remove-file").addEventListener("click", async e => {
          e.stopPropagation();
          if (!confirm(`Delete attachment "${meta.name}"?`)) return;
          await deleteSingleAttachment(note, meta.id);
        });

        container.appendChild(item);
      }
    }

    return container;
  }

  // ── Delete Single Attachment ──────────────────────────────────────────────
  async function deleteSingleAttachment(note, attachId) {
    try {
      await NotesAttachmentsDB.deleteAttachment(attachId);
    } catch (err) {
      console.warn("Could not delete from IndexedDB:", err);
    }
    const idx = notesList.findIndex(x => x.id === note.id);
    if (idx !== -1) {
      notesList[idx].attachments = (notesList[idx].attachments || []).filter(a => a.id !== attachId);
      notesList[idx].lastEdited = Date.now();
      saveStorage(NOTES_STORAGE_KEY, notesList);
    }
    renderNotes();
  }

  // ── Render Notes Grid ─────────────────────────────────────────────────────
  function renderNotes() {
    populateNoteFilters();

    // Overview mini-list on main dashboard
    if (recentNotesList) {
      recentNotesList.innerHTML = "";
      const recent = [...notesList].sort((a, b) => (b.lastEdited || 0) - (a.lastEdited || 0)).slice(0, 2);
      if (recent.length === 0) {
        recentNotesList.innerHTML = `<p class="empty-state-inline">No notes yet.</p>`;
      } else {
        recent.forEach(n => {
          const item = document.createElement("div");
          item.className = "recent-note-snippet";
          item.innerHTML = `
            <div class="recent-note-header">
              <span class="recent-note-title">${escapeHTML(n.title)}</span>
              <span class="course-code-badge">${escapeHTML((n.course || "").split(":")[0])}</span>
            </div>
            <p class="recent-note-body">${(n.content || "").replace(/<[^>]+>/g, "").substring(0, 100)}…</p>
          `;
          recentNotesList.appendChild(item);
        });
      }
    }

    if (!fullNotesGrid) return;

    const filtered = applyFiltersAndSort();

    // Notes count badge
    const notesCountEl = document.getElementById("notesCountBadge");
    if (notesCountEl) notesCountEl.textContent = `${notesList.length} note${notesList.length !== 1 ? "s" : ""}`;

    if (filtered.length === 0) {
      fullNotesGrid.innerHTML = `
        <div class="notes-empty-state">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <p>No notes match your filters.</p>
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('notesSearchInput').value='';document.getElementById('notesSubjectFilter').value='';document.getElementById('notesTagFilter').value='';renderNotes();">Clear Filters</button>
        </div>`;
      return;
    }

    fullNotesGrid.innerHTML = "";

    const hasPinned = filtered.some(n => n.pinned);
    const hasUnpinned = filtered.some(n => !n.pinned);

    if (hasPinned) {
      const ph = document.createElement("div");
      ph.className = "notes-section-header";
      ph.innerHTML = `<span>📌 Pinned</span>`;
      fullNotesGrid.appendChild(ph);
    }

    filtered.filter(n => n.pinned).forEach(n => fullNotesGrid.appendChild(buildNoteCard(n)));

    if (hasPinned && hasUnpinned) {
      const uh = document.createElement("div");
      uh.className = "notes-section-header";
      uh.innerHTML = `<span>All Notes</span>`;
      fullNotesGrid.appendChild(uh);
    }

    filtered.filter(n => !n.pinned).forEach(n => fullNotesGrid.appendChild(buildNoteCard(n)));
  }

  // ── Build Note Card DOM Element ───────────────────────────────────────────
  function buildNoteCard(n) {
    const card = document.createElement("div");
    card.className = `dash-card note-full-card${n.pinned ? " note-pinned" : ""}`;
    card.dataset.noteId = n.id;

    const contentPreview = (n.content || "").replace(/<[^>]+>/g, "").substring(0, 160);
    const attachCount = (n.attachments || []).length;
    const attachBadge = attachCount > 0
      ? `<span class="note-attach-badge" title="${attachCount} attachment${attachCount > 1 ? "s" : ""}">
           <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
           ${attachCount}
         </span>` : "";

    card.innerHTML = `
      <div class="note-card-topbar">
        <span class="course-code-badge">${escapeHTML((n.course || "").split(":")[0])}</span>
        <div class="note-card-actions">
          ${attachBadge}
          <button class="note-action-btn note-pin-btn${n.pinned ? " is-pinned" : ""}" title="${n.pinned ? "Unpin note" : "Pin note"}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="${n.pinned ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
          </button>
          <button class="note-action-btn note-edit-btn" title="Edit note">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="note-action-btn note-delete-btn" title="Delete note">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14H6L5 6"></path>
              <path d="M10 11v6M14 11v6"></path>
              <path d="M9 6V4h6v2"></path>
            </svg>
          </button>
        </div>
      </div>
      <h3 class="note-card-title">${escapeHTML(n.title)}</h3>
      <div class="note-card-content">${contentPreview}${contentPreview.length >= 160 ? "…" : ""}</div>
      ${buildTagChips(n.tags)}
      <div class="note-card-footer">
        <span class="note-edited-time">Edited ${relativeTime(n.lastEdited)}</span>
        <span class="note-subject-full">${escapeHTML(n.course || "")}</span>
      </div>
    `;

    // Asynchronously append attachments
    if (attachCount > 0) {
      buildCardAttachments(n).then(section => {
        if (section && card.isConnected) card.appendChild(section);
      });
    }

    // Pin toggle
    card.querySelector(".note-pin-btn").addEventListener("click", () => {
      const idx = notesList.findIndex(x => x.id === n.id);
      if (idx !== -1) {
        notesList[idx].pinned = !notesList[idx].pinned;
        notesList[idx].lastEdited = Date.now();
        saveStorage(NOTES_STORAGE_KEY, notesList);
        renderNotes();
      }
    });

    // Edit button
    card.querySelector(".note-edit-btn").addEventListener("click", () => openNoteModal(n));

    // Delete button (handles note + all attachments)
    card.querySelector(".note-delete-btn").addEventListener("click", async () => {
      if (!confirm(`Delete note "${n.title}"? Associated file and image attachments will also be deleted.`)) return;
      try {
        await NotesAttachmentsDB.deleteAttachmentsByNoteId(n.id);
      } catch (err) {
        console.warn("Error deleting attachments:", err);
      }
      notesList = notesList.filter(x => x.id !== n.id);
      saveStorage(NOTES_STORAGE_KEY, notesList);
      renderNotes();
    });

    return card;
  }

  // ── Open Note Modal (Create or Edit) ───────────────────────────────────────
  function openNoteModal(existingNote = null) {
    if (!newNoteModal) return;

    // Reset inputs & attachments state
    if (newNoteForm) newNoteForm.reset();
    if (noteContentEditable) noteContentEditable.innerHTML = "";
    if (noteContentInput) noteContentInput.value = "";
    if (noteSaveStatus) noteSaveStatus.textContent = "";
    [noteCourseError, noteTitleError, noteContentError].forEach(el => { if (el) el.textContent = ""; });
    if (attachUploadError) attachUploadError.style.display = "none";

    pendingAttachments = [];
    removedExistingIds = [];

    if (existingNote) {
      // Edit mode
      if (editNoteIdField) editNoteIdField.value = existingNote.id;
      if (noteCourseInput) noteCourseInput.value = existingNote.course || "";
      if (noteTitleInput) noteTitleInput.value = existingNote.title || "";
      if (noteContentEditable) noteContentEditable.innerHTML = existingNote.content || "";
      if (noteContentInput) noteContentInput.value = existingNote.content || "";
      if (noteTagsInput) noteTagsInput.value = (existingNote.tags || []).join(", ");
      if (noteModalTag) noteModalTag.textContent = "EDIT NOTE";
      if (noteModalTitle) noteModalTitle.textContent = "Edit Note";
      if (noteModalSubtitle) noteModalSubtitle.textContent = "Update note content and manage attachments.";
      if (noteSubmitBtn) noteSubmitBtn.textContent = "Update Note";

      modalExistingAttach = [...(existingNote.attachments || [])];
    } else {
      // Create mode
      if (editNoteIdField) editNoteIdField.value = "";
      if (noteModalTag) noteModalTag.textContent = "LECTURE NOTE";
      if (noteModalTitle) noteModalTitle.textContent = "Capture Lecture Note";
      if (noteModalSubtitle) noteModalSubtitle.textContent = "Record key takeaways and attach lecture slides or documents.";
      if (noteSubmitBtn) noteSubmitBtn.textContent = "Save Note";

      modalExistingAttach = [];
    }

    renderModalAttachments();
    newNoteModal.classList.add("active");
    if (noteCourseInput) noteCourseInput.focus();
  }

  function closeNoteModal() {
    if (newNoteModal) {
      newNoteModal.classList.remove("active");
      if (newNoteForm) newNoteForm.reset();
      if (noteContentEditable) noteContentEditable.innerHTML = "";
      if (editNoteIdField) editNoteIdField.value = "";

      // Cleanup pending object URLs
      pendingAttachments.forEach(a => {
        if (a.objectURL) URL.revokeObjectURL(a.objectURL);
      });
      pendingAttachments = [];
      modalExistingAttach = [];
      removedExistingIds = [];
      renderModalAttachments();
    }
  }

  // ── Rich Text Toolbar ──────────────────────────────────────────────────────
  const noteToolbar = document.getElementById("noteToolbar");
  if (noteToolbar && noteContentEditable) {
    noteToolbar.addEventListener("click", e => {
      const btn = e.target.closest("[data-cmd]");
      if (!btn) return;
      e.preventDefault();
      const cmd = btn.dataset.cmd;
      const val = btn.dataset.val || null;
      noteContentEditable.focus();
      document.execCommand(cmd, false, val);
      if (noteContentInput) noteContentInput.value = noteContentEditable.innerHTML;
    });
  }

  // ── Auto-Sync Contenteditable → Hidden Input ──────────────────────────────
  let autoSaveTimer = null;
  if (noteContentEditable) {
    noteContentEditable.addEventListener("input", () => {
      if (noteContentInput) noteContentInput.value = noteContentEditable.innerHTML;
      if (noteSaveStatus) noteSaveStatus.textContent = "Saving…";
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        if (noteSaveStatus) {
          noteSaveStatus.textContent = `Saved at ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
        }
      }, 800);
    });
  }

  // ── Note Form Submit Handler ──────────────────────────────────────────────
  if (newNoteForm) {
    newNoteForm.addEventListener("submit", async e => {
      e.preventDefault();
      let valid = true;

      const course = noteCourseInput ? noteCourseInput.value.trim() : "";
      const title = noteTitleInput ? noteTitleInput.value.trim() : "";
      if (noteContentEditable && noteContentInput) {
        noteContentInput.value = noteContentEditable.innerHTML.trim();
      }
      const content = noteContentInput ? noteContentInput.value.trim() : "";
      const rawTags = noteTagsInput ? noteTagsInput.value.trim() : "";
      const tags = rawTags ? rawTags.split(",").map(t => t.trim()).filter(Boolean) : [];

      if (!course) {
        if (noteCourseError) noteCourseError.textContent = "Subject is required.";
        valid = false;
      } else {
        if (noteCourseError) noteCourseError.textContent = "";
      }

      if (!title) {
        if (noteTitleError) noteTitleError.textContent = "Title is required.";
        valid = false;
      } else {
        if (noteTitleError) noteTitleError.textContent = "";
      }

      if (!content) {
        if (noteContentError) noteContentError.textContent = "Note content cannot be empty.";
        valid = false;
      } else {
        if (noteContentError) noteContentError.textContent = "";
      }

      if (!valid) return;

      if (noteSubmitBtn) {
        noteSubmitBtn.disabled = true;
        noteSubmitBtn.textContent = "Saving attachments…";
      }

      const editId = editNoteIdField ? editNoteIdField.value : "";

      if (editId) {
        // Edit existing note
        // 1. Delete removed attachments from IndexedDB
        for (const remId of removedExistingIds) {
          try { await NotesAttachmentsDB.deleteAttachment(remId); } catch (err) { }
        }
        // 2. Persist newly added pending attachments
        const newlySaved = await persistPendingAttachments(editId);
        // 3. Final attachments = remaining modal existing + newly saved
        const finalAttachments = [...modalExistingAttach, ...newlySaved];

        const idx = notesList.findIndex(x => x.id === editId);
        if (idx !== -1) {
          notesList[idx] = {
            ...notesList[idx],
            course,
            title,
            content,
            tags,
            attachments: finalAttachments,
            lastEdited: Date.now()
          };
        }
      } else {
        // Create new note
        const now = Date.now();
        const noteId = `note-${now}`;
        const newlySaved = await persistPendingAttachments(noteId);

        notesList.unshift({
          id: noteId,
          course,
          title,
          content,
          tags,
          pinned: false,
          created: now,
          lastEdited: now,
          attachments: newlySaved
        });
      }

      saveStorage(NOTES_STORAGE_KEY, notesList);
      renderNotes();
      closeNoteModal();

      if (noteSubmitBtn) {
        noteSubmitBtn.disabled = false;
        noteSubmitBtn.textContent = editId ? "Update Note" : "Save Note";
      }
    });
  }

  // ── View All Notes Button ──────────────────────────────────────────────────
  if (viewAllNotesBtn) viewAllNotesBtn.addEventListener("click", () => switchView("notes"));

  // ── Topbar / Quick Action Buttons ─────────────────────────────────────────
  if (quickNewNoteBtn) quickNewNoteBtn.addEventListener("click", () => openNoteModal());
  if (notesAddBtn) notesAddBtn.addEventListener("click", () => openNoteModal());
  if (closeNewNoteModalBtn) closeNewNoteModalBtn.addEventListener("click", closeNoteModal);

  // ── Filter Controls ────────────────────────────────────────────────────────
  [notesSearchInput, notesSubjectFilter, notesTagFilter, notesSortSelect].forEach(el => {
    if (el) {
      el.addEventListener("input", renderNotes);
      el.addEventListener("change", renderNotes);
    }
  });

  // ── Study Planner ↔ Notes Integration ─────────────────────────────────────
  window.openNotesForSubject = function (subject) {
    if (notesSubjectFilter) {
      const opts = [...notesSubjectFilter.options];
      const match = opts.find(o => o.value === subject);
      notesSubjectFilter.value = match ? subject : "";
    }
    switchView("notes");
    renderNotes();
  };

  window.renderNotes = renderNotes;

  // Initial render of notes
  renderNotes();


  /* ==========================================================================
     10. STUDY PLANNER 2.0 CONTROLLER & TIMETABLE ENGINE
     ========================================================================== */
  const sessionModal = document.getElementById("sessionModal");
  const openAddSessionModalBtn = document.getElementById("openAddSessionModalBtn");
  const quickAddDaySessionBtn = document.getElementById("quickAddDaySessionBtn");
  const closeSessionModalBtn = document.getElementById("closeSessionModalBtn");
  const sessionForm = document.getElementById("sessionForm");

  // Form Inputs
  const editSessionId = document.getElementById("editSessionId");
  const sessionSubjectInput = document.getElementById("sessionSubjectInput");
  const sessionTopicInput = document.getElementById("sessionTopicInput");
  const sessionDateInput = document.getElementById("sessionDateInput");
  const sessionTypeInput = document.getElementById("sessionTypeInput");
  const sessionStartTimeInput = document.getElementById("sessionStartTimeInput");
  const sessionEndTimeInput = document.getElementById("sessionEndTimeInput");

  // Modal Header & Submits
  const sessionModalTag = document.getElementById("sessionModalTag");
  const sessionModalTitle = document.getElementById("sessionModalTitle");
  const sessionModalSubtitle = document.getElementById("sessionModalSubtitle");
  const sessionSubmitBtn = document.getElementById("sessionSubmitBtn");

  // Conflict Alert
  const sessionConflictWarning = document.getElementById("sessionConflictWarning");
  const sessionConflictMessage = document.getElementById("sessionConflictMessage");

  // Error Spans
  const sessionSubjectError = document.getElementById("sessionSubjectError");
  const sessionTopicError = document.getElementById("sessionTopicError");
  const sessionDateError = document.getElementById("sessionDateError");
  const sessionStartError = document.getElementById("sessionStartError");
  const sessionEndError = document.getElementById("sessionEndError");

  // Planner View UI elements
  const daysTabBar = document.getElementById("daysTabBar");
  const selectedDayHeading = document.getElementById("selectedDayHeading");
  const selectedDaySub = document.getElementById("selectedDaySub");
  const sessionsTimelineList = document.getElementById("sessionsTimelineList");

  const todayScheduledHours = document.getElementById("todayScheduledHours");
  const todayTargetHours = document.getElementById("todayTargetHours");
  const goalProgressBar = document.getElementById("goalProgressBar");
  const goalStatusHint = document.getElementById("goalStatusHint");
  const dailyGoalInput = document.getElementById("dailyGoalInput");

  const totalWeeklyHoursBadge = document.getElementById("totalWeeklyHoursBadge");
  const subjectHoursList = document.getElementById("subjectHoursList");

  // Clear all validation errors
  function clearSessionErrors() {
    [sessionSubjectError, sessionTopicError, sessionDateError, sessionStartError, sessionEndError].forEach((err) => {
      if (err) {
        err.textContent = "";
        err.classList.remove("visible");
      }
    });
    [sessionSubjectInput, sessionTopicInput, sessionDateInput, sessionStartTimeInput, sessionEndTimeInput].forEach((inp) => {
      if (inp) inp.classList.remove("input-error");
    });
    if (sessionConflictWarning) {
      sessionConflictWarning.style.display = "none";
    }
  }

  // Detect overlapping sessions on the same date
  function checkSessionOverlap(candidate, excludeId = null) {
    if (!candidate.date || !candidate.startTime || !candidate.endTime) {
      return { hasConflict: false };
    }
    const startMin = timeToMinutes(candidate.startTime);
    const endMin = timeToMinutes(candidate.endTime);

    if (endMin <= startMin) {
      return {
        hasConflict: true,
        message: "End time must be later than start time."
      };
    }

    const conflicting = plannerSessions.find((s) => {
      if (s.date !== candidate.date) return false;
      if (excludeId && s.id === excludeId) return false;
      const sStart = timeToMinutes(s.startTime);
      const sEnd = timeToMinutes(s.endTime);
      return startMin < sEnd && endMin > sStart;
    });

    if (conflicting) {
      const typeLabel = (conflicting.type || "session").toUpperCase();
      return {
        hasConflict: true,
        conflictingSession: conflicting,
        message: `Time conflict with ${typeLabel}: "${conflicting.subject}" (${formatTime12h(conflicting.startTime)} - ${formatTime12h(conflicting.endTime)}). Please choose another time slot.`
      };
    }

    return { hasConflict: false };
  }

  // Real-time conflict preview
  function liveCheckConflict() {
    const date = sessionDateInput ? sessionDateInput.value : "";
    const start = sessionStartTimeInput ? sessionStartTimeInput.value : "";
    const end = sessionEndTimeInput ? sessionEndTimeInput.value : "";
    const excludeId = editSessionId ? editSessionId.value : null;

    if (date && start && end) {
      const conflictResult = checkSessionOverlap({ date, startTime: start, endTime: end }, excludeId);
      if (conflictResult.hasConflict) {
        if (sessionConflictWarning && sessionConflictMessage) {
          sessionConflictMessage.textContent = conflictResult.message;
          sessionConflictWarning.style.display = "flex";
        }
      } else {
        if (sessionConflictWarning) {
          sessionConflictWarning.style.display = "none";
        }
      }
    } else {
      if (sessionConflictWarning) {
        sessionConflictWarning.style.display = "none";
      }
    }
  }

  [sessionDateInput, sessionStartTimeInput, sessionEndTimeInput].forEach((inp) => {
    if (inp) {
      inp.addEventListener("change", liveCheckConflict);
      inp.addEventListener("input", liveCheckConflict);
    }
  });

  // Open modal in CREATE mode
  function openCreateSessionModal(prefillDate = null) {
    if (!sessionModal) return;
    clearSessionErrors();
    if (sessionForm) sessionForm.reset();
    if (editSessionId) editSessionId.value = "";
    if (sessionModalTag) sessionModalTag.textContent = "STUDY PLANNER 2.0";
    if (sessionModalTitle) sessionModalTitle.textContent = "Schedule Study Session";
    if (sessionModalSubtitle) sessionModalSubtitle.textContent = "Add a study, revision, assignment or break block.";
    if (sessionSubmitBtn) sessionSubmitBtn.textContent = "Save Session to Timetable";

    const targetDate = prefillDate || activeDayDate || formatDateKey(new Date());
    if (sessionDateInput) sessionDateInput.value = targetDate;

    // Intelligent start time suggestion based on existing sessions
    const existingOnDate = plannerSessions
      .filter((s) => s.date === targetDate)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    let suggestedStart = "09:00";
    let suggestedEnd = "10:30";

    if (existingOnDate.length > 0) {
      const lastSession = existingOnDate[existingOnDate.length - 1];
      const lastEndMin = timeToMinutes(lastSession.endTime);
      const nextStartMin = lastEndMin + 15; // 15 min buffer
      const nextEndMin = nextStartMin + 90; // 1.5 hr block
      if (nextEndMin <= 23 * 60) {
        const sh = Math.floor(nextStartMin / 60);
        const sm = nextStartMin % 60;
        const eh = Math.floor(nextEndMin / 60);
        const em = nextEndMin % 60;
        suggestedStart = `${String(sh).padStart(2, "0")}:${String(sm).padStart(2, "0")}`;
        suggestedEnd = `${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`;
      }
    }

    if (sessionStartTimeInput) sessionStartTimeInput.value = suggestedStart;
    if (sessionEndTimeInput) sessionEndTimeInput.value = suggestedEnd;
    if (sessionTypeInput) sessionTypeInput.value = "study";

    sessionModal.classList.add("active");
    if (sessionSubjectInput) setTimeout(() => sessionSubjectInput.focus(), 80);
    liveCheckConflict();
  }

  // Open modal in EDIT mode
  function openEditSessionModal(session) {
    if (!sessionModal) return;
    clearSessionErrors();
    if (editSessionId) editSessionId.value = session.id;
    if (sessionModalTag) sessionModalTag.textContent = "EDIT SESSION";
    if (sessionModalTitle) sessionModalTitle.textContent = "Update Study Session";
    if (sessionModalSubtitle) sessionModalSubtitle.textContent = "Adjust time slot, focus topic, or session type.";
    if (sessionSubmitBtn) sessionSubmitBtn.textContent = "Update Timetable Session";

    if (sessionSubjectInput) sessionSubjectInput.value = session.subject;
    if (sessionTopicInput) sessionTopicInput.value = session.topic;
    if (sessionDateInput) sessionDateInput.value = session.date;
    if (sessionTypeInput) sessionTypeInput.value = session.type || "study";
    if (sessionStartTimeInput) sessionStartTimeInput.value = session.startTime;
    if (sessionEndTimeInput) sessionEndTimeInput.value = session.endTime;

    sessionModal.classList.add("active");
    if (sessionSubjectInput) setTimeout(() => sessionSubjectInput.focus(), 80);
    liveCheckConflict();
  }

  function closeSessionModal() {
    if (sessionModal) {
      sessionModal.classList.remove("active");
      clearSessionErrors();
      if (sessionForm) sessionForm.reset();
      if (editSessionId) editSessionId.value = "";
    }
  }

  // Toggle completed state
  function toggleSessionCompleted(sessionId) {
    plannerSessions = plannerSessions.map((s) => {
      if (s.id === sessionId) {
        return { ...s, completed: !s.completed };
      }
      return s;
    });
    saveStorage(PLANNER_SESSIONS_KEY, plannerSessions);
    renderPlanner2();
    renderOverviewWidgets();
  }

  // Delete session
  function deleteSession(sessionId) {
    const s = plannerSessions.find((item) => item.id === sessionId);
    const label = s ? `"${s.subject} - ${s.topic}"` : "this session";
    if (confirm(`Are you sure you want to delete ${label} from your timetable?`)) {
      plannerSessions = plannerSessions.filter((item) => item.id !== sessionId);
      saveStorage(PLANNER_SESSIONS_KEY, plannerSessions);
      renderPlanner2();
      renderOverviewWidgets();
    }
  }

  // Form Submission (Create and Edit)
  if (sessionForm) {
    sessionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearSessionErrors();

      const subject = sessionSubjectInput ? sessionSubjectInput.value.trim() : "";
      const topic = sessionTopicInput ? sessionTopicInput.value.trim() : "";
      const date = sessionDateInput ? sessionDateInput.value : "";
      const type = sessionTypeInput ? sessionTypeInput.value : "study";
      const startTime = sessionStartTimeInput ? sessionStartTimeInput.value : "";
      const endTime = sessionEndTimeInput ? sessionEndTimeInput.value : "";
      const editingId = editSessionId ? editSessionId.value : "";

      let hasError = false;

      // 1. Validate Subject
      if (!subject || subject.length < 2) {
        if (sessionSubjectError) {
          sessionSubjectError.textContent = "Please enter course or subject code (e.g. CS 302: DBMS).";
          sessionSubjectError.classList.add("visible");
        }
        if (sessionSubjectInput) {
          sessionSubjectInput.classList.add("input-error");
          sessionSubjectInput.focus();
        }
        hasError = true;
      }

      // 2. Validate Topic
      if (!topic || topic.length < 3) {
        if (sessionTopicError) {
          sessionTopicError.textContent = "Please enter topic or chapter (at least 3 characters).";
          sessionTopicError.classList.add("visible");
        }
        if (sessionTopicInput) {
          sessionTopicInput.classList.add("input-error");
          if (!hasError) sessionTopicInput.focus();
        }
        hasError = true;
      }

      // 3. Validate Date
      if (!date) {
        if (sessionDateError) {
          sessionDateError.textContent = "Please select session date.";
          sessionDateError.classList.add("visible");
        }
        if (sessionDateInput) {
          sessionDateInput.classList.add("input-error");
          if (!hasError) sessionDateInput.focus();
        }
        hasError = true;
      }

      // 4. Validate Start & End Times
      if (!startTime) {
        if (sessionStartError) {
          sessionStartError.textContent = "Please select start time.";
          sessionStartError.classList.add("visible");
        }
        if (sessionStartTimeInput) {
          sessionStartTimeInput.classList.add("input-error");
          if (!hasError) sessionStartTimeInput.focus();
        }
        hasError = true;
      }

      if (!endTime) {
        if (sessionEndError) {
          sessionEndError.textContent = "Please select end time.";
          sessionEndError.classList.add("visible");
        }
        if (sessionEndTimeInput) {
          sessionEndTimeInput.classList.add("input-error");
          if (!hasError) sessionEndTimeInput.focus();
        }
        hasError = true;
      }

      if (hasError) return;

      // 5. Overlap & Sequence Check
      const overlapCheck = checkSessionOverlap({ date, startTime, endTime }, editingId);
      if (overlapCheck.hasConflict) {
        if (sessionConflictWarning && sessionConflictMessage) {
          sessionConflictMessage.textContent = overlapCheck.message;
          sessionConflictWarning.style.display = "flex";
        }
        if (sessionStartTimeInput) sessionStartTimeInput.classList.add("input-error");
        if (sessionEndTimeInput) sessionEndTimeInput.classList.add("input-error");
        return;
      }

      if (editingId) {
        // UPDATE EXISTING SESSION
        plannerSessions = plannerSessions.map((s) => {
          if (s.id === editingId) {
            return {
              ...s,
              subject,
              topic,
              date,
              type,
              startTime,
              endTime
            };
          }
          return s;
        });
      } else {
        // CREATE NEW SESSION
        const newSession = {
          id: `sess-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          subject,
          topic,
          date,
          type,
          startTime,
          endTime,
          completed: false
        };
        plannerSessions.push(newSession);
      }

      // Auto-switch to the session's date so student sees the newly added block
      activeDayDate = date;

      saveStorage(PLANNER_SESSIONS_KEY, plannerSessions);
      renderPlanner2();
      renderOverviewWidgets();
      closeSessionModal();
    });
  }

  // Render Planner 2.0 View
  function renderPlanner2() {
    // 1. RENDER 7-DAY SELECTOR TAB BAR (Monday to Sunday)
    if (daysTabBar) {
      daysTabBar.innerHTML = "";
      currentWeekDays.forEach((day) => {
        const daySessions = plannerSessions.filter((s) => s.date === day.dateStr);
        const count = daySessions.length;
        const btn = document.createElement("button");
        btn.className = `day-tab-btn ${day.dateStr === activeDayDate ? "active" : ""}`;
        btn.dataset.date = day.dateStr;
        btn.innerHTML = `
          <span class="day-name">${day.shortName}${day.isToday ? " •" : ""}</span>
          <span class="day-date">${day.displayDate}</span>
          <span class="day-session-badge">${count} session${count === 1 ? "" : "s"}</span>
        `;
        btn.addEventListener("click", () => {
          activeDayDate = day.dateStr;
          renderPlanner2();
        });
        daysTabBar.appendChild(btn);
      });
    }

    // 2. RENDER SELECTED DAY SESSIONS TIMELINE
    const activeDayInfo = currentWeekDays.find((d) => d.dateStr === activeDayDate) || {
      fullName: "Scheduled Day",
      displayDate: activeDayDate,
      shortName: "Day"
    };

    const daySessions = plannerSessions
      .filter((s) => s.date === activeDayDate)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    let dayTotalMins = 0;
    daySessions.forEach((s) => {
      dayTotalMins += Math.max(0, timeToMinutes(s.endTime) - timeToMinutes(s.startTime));
    });
    const dayHours = dayTotalMins / 60;

    if (selectedDayHeading) {
      selectedDayHeading.textContent = `${activeDayInfo.fullName}, ${activeDayInfo.displayDate} Sessions`;
    }
    if (selectedDaySub) {
      selectedDaySub.textContent = `${daySessions.length} session${daySessions.length === 1 ? "" : "s"} scheduled • ${dayHours.toFixed(1)} hrs total`;
    }

    if (sessionsTimelineList) {
      sessionsTimelineList.innerHTML = "";
      if (daySessions.length === 0) {
        sessionsTimelineList.innerHTML = `
          <div class="empty-state-notice" style="padding: 2rem 1rem; text-align: center;">
            <p>No study sessions scheduled for ${activeDayInfo.fullName} (${activeDayInfo.displayDate}).</p>
            <button class="btn btn-secondary btn-sm" id="emptyTimelineAddBtn" style="margin-top: 0.75rem;">+ Add Session for ${activeDayInfo.shortName || "this day"}</button>
          </div>
        `;
        const addBtn = document.getElementById("emptyTimelineAddBtn");
        if (addBtn) addBtn.addEventListener("click", () => openCreateSessionModal(activeDayDate));
      } else {
        daySessions.forEach((session) => {
          const durMins = Math.max(0, timeToMinutes(session.endTime) - timeToMinutes(session.startTime));
          const card = document.createElement("div");
          card.className = `session-card ${session.type ? "type-" + session.type : "type-study"} ${session.completed ? "completed" : ""}`;
          card.dataset.id = session.id;

          // Checkbox
          const checkBtn = document.createElement("button");
          checkBtn.className = "task-check";
          checkBtn.setAttribute("aria-label", session.completed ? "Mark pending" : "Mark completed");
          checkBtn.textContent = session.completed ? "✓" : "";
          checkBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleSessionCompleted(session.id);
          });

          // Time block
          const timeBlock = document.createElement("div");
          timeBlock.className = "session-time-block";
          timeBlock.innerHTML = `
            <span class="session-time-range">${formatTime12h(session.startTime)} - ${formatTime12h(session.endTime)}</span>
            <span class="session-duration">${formatDuration(durMins)}</span>
          `;

          // Main info
          const mainInfo = document.createElement("div");
          mainInfo.className = "session-main-info";

          const metaRow = document.createElement("div");
          metaRow.className = "session-meta-row";

          const courseBadge = document.createElement("span");
          courseBadge.className = "course-code-badge";
          courseBadge.textContent = session.subject.split(/[:\s-]+/)[0] || "COURSE";

          const typeBadge = document.createElement("span");
          typeBadge.className = `session-type-badge badge-type-${session.type || "study"}`;
          typeBadge.textContent = session.type || "study";

          metaRow.appendChild(courseBadge);
          metaRow.appendChild(typeBadge);

          const topicText = document.createElement("span");
          topicText.className = "session-topic-text";
          topicText.textContent = session.topic;

          mainInfo.appendChild(metaRow);
          mainInfo.appendChild(topicText);

          // Actions
          const actionsWrap = document.createElement("div");
          actionsWrap.className = "session-actions-wrap";

          const editBtn = document.createElement("button");
          editBtn.className = "task-action-btn";
          editBtn.textContent = "Edit";
          editBtn.title = "Edit session details";
          editBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openEditSessionModal(session);
          });

          const delBtn = document.createElement("button");
          delBtn.className = "task-action-btn task-delete-btn-styled";
          delBtn.textContent = "Delete";
          delBtn.title = "Delete session";
          delBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            deleteSession(session.id);
          });

          // Notes integration button
          const notesBtn = document.createElement("button");
          notesBtn.className = "task-action-btn";
          notesBtn.textContent = "Notes";
          notesBtn.title = `Open notes for ${session.subject}`;
          notesBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof window.openNotesForSubject === "function") {
              window.openNotesForSubject(session.subject);
            }
          });

          actionsWrap.appendChild(editBtn);
          actionsWrap.appendChild(notesBtn);
          actionsWrap.appendChild(delBtn);

          card.appendChild(checkBtn);
          card.appendChild(timeBlock);
          card.appendChild(mainInfo);
          card.appendChild(actionsWrap);

          sessionsTimelineList.appendChild(card);
        });
      }
    }

    // 3. RENDER DAILY STUDY GOAL
    if (dailyGoalInput) {
      dailyGoalInput.value = String(dailyGoalTarget);
    }

    const todayDateKey = formatDateKey(new Date());
    const todaySessions = plannerSessions.filter((s) => s.date === todayDateKey && s.type !== "break");
    let todaySchedMins = 0;
    let todayDoneMins = 0;

    todaySessions.forEach((s) => {
      const mins = Math.max(0, timeToMinutes(s.endTime) - timeToMinutes(s.startTime));
      todaySchedMins += mins;
      if (s.completed) todayDoneMins += mins;
    });

    const todaySchedHrs = todaySchedMins / 60;
    const todayDoneHrs = todayDoneMins / 60;

    if (todayScheduledHours) todayScheduledHours.textContent = todaySchedHrs.toFixed(1);
    if (todayTargetHours) todayTargetHours.textContent = dailyGoalTarget.toFixed(1);

    const goalPct = dailyGoalTarget > 0 ? Math.min(100, Math.round((todaySchedHrs / dailyGoalTarget) * 100)) : 0;
    if (goalProgressBar) goalProgressBar.style.width = `${goalPct}%`;

    if (goalStatusHint) {
      if (todaySchedHrs >= dailyGoalTarget) {
        goalStatusHint.textContent = `🎯 Daily target met! ${todaySchedHrs.toFixed(1)} hrs scheduled (${todayDoneHrs.toFixed(1)} hrs completed so far).`;
      } else {
        const remaining = (dailyGoalTarget - todaySchedHrs).toFixed(1);
        goalStatusHint.textContent = `⏳ ${remaining} hrs more needed to hit today's ${dailyGoalTarget.toFixed(1)}h target.`;
      }
    }

    // 4. RENDER SUBJECT-WISE STUDY HOURS BREAKDOWN
    const { totals: subjectTotals, totalHours: weeklyTotalHours } = calculateWeeklyStats();

    if (totalWeeklyHoursBadge) {
      totalWeeklyHoursBadge.textContent = `${weeklyTotalHours.toFixed(1)} hrs total`;
    }

    if (subjectHoursList) {
      subjectHoursList.innerHTML = "";
      const maxSubjHours = subjectTotals.length > 0 ? Math.max(...subjectTotals.map((st) => st.hours)) : 1;

      subjectTotals.forEach((st) => {
        const item = document.createElement("div");
        item.className = "subject-hour-item";

        const barPct = maxSubjHours > 0 ? Math.round((st.hours / maxSubjHours) * 100) : 0;

        item.innerHTML = `
          <div class="subject-hour-meta">
            <span class="course-code-badge">${st.code}</span>
            <span class="subject-hour-name" title="${st.name}">${st.name}</span>
          </div>
          <div class="subject-hour-progress-wrap">
            <div class="progress-track">
              <div class="progress-indicator" style="width: ${barPct}%;"></div>
            </div>
          </div>
          <span class="subject-hour-val">${st.hours.toFixed(1)} hrs</span>
        `;
        subjectHoursList.appendChild(item);
      });
    }
  }

  // Initial Planner Render
  renderPlanner2();

  // Button Listeners
  if (openAddSessionModalBtn) {
    openAddSessionModalBtn.addEventListener("click", () => openCreateSessionModal(activeDayDate));
  }
  if (quickAddDaySessionBtn) {
    quickAddDaySessionBtn.addEventListener("click", () => openCreateSessionModal(activeDayDate));
  }
  if (closeSessionModalBtn) {
    closeSessionModalBtn.addEventListener("click", closeSessionModal);
  }
  if (dailyGoalInput) {
    dailyGoalInput.addEventListener("change", (e) => {
      dailyGoalTarget = Number(e.target.value) || 4;
      saveStorage(DAILY_GOAL_KEY, dailyGoalTarget);
      renderPlanner2();
      renderOverviewWidgets();
    });
  }


  /* ==========================================================================
     11. GLOBAL ESCAPE KEY & BACKDROP CLICK HANDLERS
     ========================================================================== */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeTaskModal();
      closeNoteModal();
      closeSessionModal();
      closeMobileSidebar();
      closeLightbox();
      closePdfPreview();
      if (typeof closeStudentOnboardingModal === "function") closeStudentOnboardingModal();
      if (typeof closeManualTimetableModal === "function") closeManualTimetableModal();
      if (typeof closeDailyAttendanceModal === "function") closeDailyAttendanceModal();
      if (typeof closeManualAddLogModal === "function") closeManualAddLogModal();
    }
  });

  [newTaskModal, newNoteModal, sessionModal, pdfPreviewModal, studentOnboardingModal, manualTimetableSetupModal, dailyAttendanceModal, manualAddLogModal].forEach((modal) => {
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          closeTaskModal();
          closeNoteModal();
          closeSessionModal();
          closePdfPreview();
          if (typeof closeStudentOnboardingModal === "function") closeStudentOnboardingModal();
          if (typeof closeManualTimetableModal === "function") closeManualTimetableModal();
          if (typeof closeDailyAttendanceModal === "function") closeDailyAttendanceModal();
          if (typeof closeManualAddLogModal === "function") closeManualAddLogModal();
        }
      });
    }
  });


  /* ==========================================================================
     12. COMPLETE THEME & APPEARANCE SYSTEM (Milestone: Theme Customization)
     ========================================================================== */
  const THEME_COLOR_KEY = "skillsprint_color_theme";
  const THEME_MODE_KEY  = "skillsprint_display_mode";

  const themeQuickToggleBtn     = document.getElementById("themeQuickToggleBtn");
  const colorThemeOptionCards   = document.querySelectorAll(".theme-option-card");
  const displayModeOptionCards   = document.querySelectorAll(".mode-option-card");
  const currentThemeNameDisplay = document.getElementById("currentThemeNameDisplay");
  const currentModeNameDisplay  = document.getElementById("currentModeNameDisplay");
  const themeSummaryCallout     = document.getElementById("themeSummaryCallout");
  const btnEditProfileSettings  = document.getElementById("btnEditProfileSettings");

  let activeColorTheme  = (localStorage.getItem(THEME_COLOR_KEY) || "blue").replace(/"/g, "");
  let activeDisplayMode = (localStorage.getItem(THEME_MODE_KEY) || "light").replace(/"/g, "");
  if (!["blue", "teal", "red"].includes(activeColorTheme)) activeColorTheme = "blue";
  if (!["light", "dark"].includes(activeDisplayMode)) activeDisplayMode = "light";

  function setAppAppearance(theme, mode) {
    const validThemes = ["blue", "teal", "red"];
    const validModes  = ["light", "dark"];

    if (!validThemes.includes(theme)) theme = "blue";
    if (!validModes.includes(mode))   mode  = "light";

    activeColorTheme  = theme;
    activeDisplayMode = mode;

    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-mode", mode);

    try {
      localStorage.setItem(THEME_COLOR_KEY, theme);
      localStorage.setItem(THEME_MODE_KEY, mode);
    } catch (e) {
      console.warn("Could not save theme to localStorage", e);
    }

    updateAppearanceUI();
  }

  function updateAppearanceUI() {
    // 1. Update Theme cards selected state
    colorThemeOptionCards.forEach(card => {
      card.classList.toggle("active", card.dataset.themeChoice === activeColorTheme);
    });

    // 2. Update Mode cards selected state
    displayModeOptionCards.forEach(card => {
      card.classList.toggle("active", card.dataset.modeChoice === activeDisplayMode);
    });

    // 3. Update Text labels
    const themeNames = {
      blue: "Blue Theme",
      teal: "Teal Green",
      red: "Red Theme"
    };
    const modeNames = {
      light: "Light Mode",
      dark: "Dark Mode"
    };

    if (currentThemeNameDisplay) currentThemeNameDisplay.textContent = themeNames[activeColorTheme] || "Blue Theme";
    if (currentModeNameDisplay)  currentModeNameDisplay.textContent  = modeNames[activeDisplayMode] || "Light Mode";

    // 4. Update 6-combination indicator
    const comboMap = {
      "blue-light": "1 of 6 Appearance Variations",
      "blue-dark":  "2 of 6 Appearance Variations",
      "teal-light": "3 of 6 Appearance Variations",
      "teal-dark":  "4 of 6 Appearance Variations",
      "red-light":  "5 of 6 Appearance Variations",
      "red-dark":   "6 of 6 Appearance Variations"
    };
    const comboKey = `${activeColorTheme}-${activeDisplayMode}`;
    if (themeSummaryCallout) {
      themeSummaryCallout.innerHTML = `Active Configuration: <strong>${themeNames[activeColorTheme]}</strong> &bull; <strong>${modeNames[activeDisplayMode]}</strong> (${comboMap[comboKey] || "Active Customization"})`;
    }

    // 5. Update Quick Toggle Button title/aria
    if (themeQuickToggleBtn) {
      const nextModeText = activeDisplayMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
      themeQuickToggleBtn.setAttribute("title", nextModeText);
      themeQuickToggleBtn.setAttribute("aria-label", nextModeText);
    }

    // 6. Refresh Settings Profile summary
    renderSettingsView();
  }

  function renderSettingsView() {
    const pName = document.getElementById("settingsProfileName");
    const pUni = document.getElementById("settingsProfileUni");
    const pCourse = document.getElementById("settingsProfileCourse");
    const pTarget = document.getElementById("settingsProfileTarget");
    if (pName) pName.textContent = (studentProfile && studentProfile.fullName) || "Rahul Sharma";
    if (pUni)  pUni.textContent  = (studentProfile && studentProfile.university) || "Poornima University, Jaipur";
    if (pCourse) {
      const bShort = (studentProfile && studentProfile.branch) ? studentProfile.branch.split(" ")[0] : "AIML";
      pCourse.textContent = `${(studentProfile && studentProfile.course) || "B.Tech"} ${bShort} • Sem ${(studentProfile && studentProfile.semester) || "III"}-${(studentProfile && studentProfile.section) || "D"}`;
    }
    if (pTarget) pTarget.textContent = `${(studentProfile && studentProfile.targetPct) || 75}%`;
  }

  // Quick Topbar Mode Toggle
  if (themeQuickToggleBtn) {
    themeQuickToggleBtn.addEventListener("click", () => {
      const nextMode = activeDisplayMode === "light" ? "dark" : "light";
      setAppAppearance(activeColorTheme, nextMode);
    });
  }

  // Color Theme card clicks
  colorThemeOptionCards.forEach(card => {
    card.addEventListener("click", () => {
      const chosenTheme = card.dataset.themeChoice;
      if (chosenTheme) setAppAppearance(chosenTheme, activeDisplayMode);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const chosenTheme = card.dataset.themeChoice;
        if (chosenTheme) setAppAppearance(chosenTheme, activeDisplayMode);
      }
    });
  });

  // Display Mode card clicks
  displayModeOptionCards.forEach(card => {
    card.addEventListener("click", () => {
      const chosenMode = card.dataset.modeChoice;
      if (chosenMode) setAppAppearance(activeColorTheme, chosenMode);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const chosenMode = card.dataset.modeChoice;
        if (chosenMode) setAppAppearance(activeColorTheme, chosenMode);
      }
    });
  });

  if (btnEditProfileSettings) {
    btnEditProfileSettings.addEventListener("click", openStudentOnboardingModal);
  }

  // Initial appearance boot
  setAppAppearance(activeColorTheme, activeDisplayMode);

});
