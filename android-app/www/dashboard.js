
/* ==========================================
   CLASSHUB DASHBOARD
   Frontend demonstration using localStorage.
   Backend authentication and database are not
   connected yet.
========================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const STORAGE_KEY = "classhub_dashboard_v2";

const DAYS = [
  { number: 1, name: "Monday", short: "Mon" },
  { number: 2, name: "Tuesday", short: "Tue" },
  { number: 3, name: "Wednesday", short: "Wed" },
  { number: 4, name: "Thursday", short: "Thu" },
  { number: 5, name: "Friday", short: "Fri" },
  { number: 6, name: "Saturday", short: "Sat" }
];

let currentRole = localStorage.getItem("classhub_demo_role") || "student";
let weekOffset = 0;
let toastTimeout;

const defaultData = {
  classrooms: [],
  schedule: [],
  announcements: [],
  requests: []
};

let data = loadData();

/* ---------- STORAGE ---------- */

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultData);

    const parsed = JSON.parse(saved);

    return {
      classrooms: Array.isArray(parsed.classrooms) ? parsed.classrooms : [],
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : []
    };
  } catch (error) {
    console.error("Could not load ClassHub data:", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------- DATE HELPERS ---------- */

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonday(date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  result.setDate(result.getDate() + difference);
  return result;
}

function getWeekDate(dayNumber) {
  const monday = getMonday(new Date());
  monday.setDate(monday.getDate() + weekOffset * 7 + dayNumber - 1);
  return monday;
}

function formatDate(date, options = {}) {
  return date.toLocaleDateString("en-IN", options);
}

function getTodayNumber() {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
}

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

function formatTimeRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/* ---------- GENERAL UI ---------- */

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("open");
}

function closeModal(modal) {
  if (modal) modal.classList.remove("open");
}

function closeAllModals() {
  $$(".modal-backdrop").forEach(closeModal);
}

function setPage(pageName) {
  const page = document.getElementById(`page-${pageName}`);
  if (!page) return;

  $$(".page").forEach(item => item.classList.remove("active"));
  page.classList.add("active");

  $$(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });

  const labels = {
    overview: "Overview",
    classrooms: "My classrooms",
    timetable: "Timetable",
    updates: "Updates"
  };

  $("#pageBreadcrumb").textContent = labels[pageName] || "Overview";

  closeSidebar();

  if (pageName === "timetable") renderTimetable();
  if (pageName === "overview") renderOverview();
}

function openSidebar() {
  $("#sidebar").classList.add("open");
  $("#sidebarOverlay").classList.add("show");
}

function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarOverlay").classList.remove("show");
}

/* ---------- ROLE / PROFILE ---------- */

function isCR() {
  return currentRole === "cr";
}

function getDisplayName() {
  return isCR() ? "Demo CR" : "Demo Student";
}

function updateRoleUI() {
  const name = getDisplayName();
  const initial = name.charAt(0);

  $("#roleSelect").value = currentRole;
  $("#sidebarName").textContent = name;
  $("#sidebarRole").textContent = isCR() ? "Class representative" : "Student account";
  $("#sidebarAvatar").textContent = initial;
  $("#headerAvatar").textContent = initial;
  $("#welcomeHeading").textContent = `Good to see you, ${name}.`;

  $$(".cr-only").forEach(element => {
    element.classList.toggle("hidden", !isCR());
  });

  renderAll();
}

/* ---------- CLASSROOMS ---------- */

function generateCode() {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    code += characters[Math.floor(Math.random() * characters.length)];
  }

  return code;
}

function getVisibleClassrooms() {
  if (isCR()) return data.classrooms;

  return data.classrooms.filter(classroom =>
    classroom.members?.includes("demo-student")
  );
}

function renderClassroomRow(classroom) {
  return `
    <div class="classroom-row">
      <div class="classroom-symbol">▤</div>
      <div class="classroom-row-info">
        <strong>${escapeHTML(classroom.name)}</strong>
        <span>${escapeHTML(classroom.course || "Classroom")}</span>
      </div>
      <span class="classroom-code">${escapeHTML(classroom.code)}</span>
    </div>
  `;
}

function renderClassrooms() {
  const classrooms = getVisibleClassrooms();

  $("#statClassrooms").textContent = classrooms.length;

  $("#overviewClassrooms").innerHTML = classrooms
    .slice(0, 4)
    .map(renderClassroomRow)
    .join("");

  $("#overviewClassroomsEmpty").classList.toggle("hidden", classrooms.length > 0);

  $("#classroomsGrid").innerHTML = classrooms.map(classroom => `
    <article class="classroom-card">
      <div class="classroom-card-top">
        <div class="classroom-symbol">▤</div>
        <span class="classroom-code">${escapeHTML(classroom.code)}</span>
      </div>
      <h3>${escapeHTML(classroom.name)}</h3>
      <p>${escapeHTML(classroom.course || "Classroom")}${classroom.section ? ` · ${escapeHTML(classroom.section)}` : ""}</p>
      <p>${(classroom.members || []).length} member(s)</p>
      ${isCR() ? `<button class="secondary-button" data-copy-code="${escapeHTML(classroom.code)}">Copy invitation code</button>` : ""}
    </article>
  `).join("");

  $("#classroomsEmpty").classList.toggle("hidden", classrooms.length > 0);

  const classroomSelect = $("#announcementClassroom");
  if (classroomSelect) {
    classroomSelect.innerHTML = classrooms.map(classroom => `
      <option value="${escapeHTML(classroom.id)}">${escapeHTML(classroom.name)}</option>
    `).join("");
  }
}

$("#classroomForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isCR()) {
    showToast("Only a CR can create a classroom.");
    return;
  }

  const form = new FormData(event.currentTarget);

  const classroom = {
    id: createId(),
    name: form.get("name").trim(),
    course: form.get("course").trim(),
    section: form.get("section").trim(),
    code: generateCode(),
    members: ["demo-cr"],
    createdAt: new Date().toISOString()
  };

  data.classrooms.push(classroom);
  saveData();

  event.currentTarget.reset();
  closeAllModals();
  renderAll();

  showToast(`Classroom created. Code: ${classroom.code}`);
});

$("#joinForm").addEventListener("submit", event => {
  event.preventDefault();

  const form = new FormData(event.currentTarget);
  const code = form.get("code").trim().toUpperCase();

  const classroom = data.classrooms.find(item => item.code === code);

  if (!classroom) {
    showToast("No classroom found with that code.");
    return;
  }

  if (classroom.members?.includes("demo-student")) {
    showToast("You are already a member of this classroom.");
    return;
  }

  const alreadyRequested = data.requests.some(request =>
    request.classroomId === classroom.id &&
    request.studentId === "demo-student" &&
    request.status === "pending"
  );

  if (alreadyRequested) {
    showToast("Your request is already pending.");
    return;
  }

  data.requests.push({
    id: createId(),
    classroomId: classroom.id,
    studentId: "demo-student",
    studentName: "Demo Student",
    status: "pending",
    createdAt: new Date().toISOString()
  });

  saveData();
  event.currentTarget.reset();
  closeAllModals();
  renderAll();

  showToast("Access request submitted.");
});

/* ---------- TIMETABLE ---------- */

function getSortedSchedule() {
  return [...data.schedule].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return a.start.localeCompare(b.start);
  });
}

function getScheduleForDay(day) {
  return getSortedSchedule().filter(item => item.day === day);
}

function hasTimeConflict(entry, editingId = null) {
  return data.schedule.some(item => {
    if (item.id === editingId || item.day !== entry.day) return false;

    return entry.start < item.end && entry.end > item.start;
  });
}

function validateSchedule(entry, editingId = null) {
  if (!entry.subject.trim()) {
    showToast("Please enter a subject or activity.");
    return false;
  }

  if (!entry.start || !entry.end || entry.start >= entry.end) {
    showToast("Please enter a valid start and end time.");
    return false;
  }

  if (hasTimeConflict(entry, editingId)) {
    showToast("This time overlaps with another scheduled entry.");
    return false;
  }

  return true;
}

function renderTimetable() {
  const head = $("#timetableHead");
  const body = $("#timetableBody");

  const today = getTodayNumber();

  const weekDates = DAYS.map(day => getWeekDate(day.number));

  const start = weekDates[0];
  const end = weekDates[5];

  $("#weekRange").textContent =
    `${formatDate(start, { day: "numeric", month: "short" })} – ${formatDate(end, { day: "numeric", month: "short", year: "numeric" })}`;

  head.innerHTML = `
    <tr>
      <th>TIME</th>
      ${DAYS.map((day, index) => `
        <th class="${weekOffset === 0 && day.number === today ? "today-column" : ""}">
          ${day.short}<br>
          <span>${formatDate(weekDates[index], { day: "numeric", month: "short" })}</span>
        </th>
      `).join("")}
    </tr>
  `;

  const hasEntries = data.schedule.length > 0;
  $("#timetableEmpty").classList.toggle("hidden", hasEntries);
  $("#timetableTable").classList.toggle("hidden", !hasEntries);

  if (!hasEntries) return;

  const hours = Array.from({ length: 11 }, (_, index) => index + 8);

  body.innerHTML = hours.map(hour => {
    const hourLabel = `${String(hour).padStart(2, "0")}:00`;

    return `
      <tr>
        <td>${formatTime(hourLabel)}</td>
        ${DAYS.map(day => {
          const events = getScheduleForDay(day.number).filter(item =>
            Number(item.start.split(":")[0]) === hour
          );

          return `
            <td>
              ${events.map(item => `
                <button
                  class="timetable-event ${item.type}"
                  ${isCR() ? `data-edit-schedule="${escapeHTML(item.id)}"` : ""}
                  ${!isCR() ? "disabled" : ""}
                  title="${escapeHTML(item.subject)}"
                >
                  <strong>${escapeHTML(item.subject)}</strong>
                  <span>${formatTime(item.start)} – ${formatTime(item.end)}</span>
                  ${item.room ? `<span>${escapeHTML(item.room)}</span>` : ""}
                </button>
              `).join("")}
            </td>
          `;
        }).join("")}
      </tr>
    `;
  }).join("");
}

function renderTodaySchedule() {
  const today = getTodayNumber();
  const entries = getScheduleForDay(today);

  $("#statToday").textContent = entries.length;
  $("#todayLabel").textContent = `Your classes for ${DAYS.find(day => day.number === today)?.name || "today"}`;

  $("#todaySchedule").innerHTML = entries.map(item => `
    <div class="schedule-item">
      <div class="schedule-time">${formatTimeRange(item.start, item.end)}</div>
      <div class="schedule-accent ${item.type}"></div>
      <div class="schedule-info">
        <strong>${escapeHTML(item.subject)}</strong>
        <span>${item.type === "break" ? "Break" : [item.faculty, item.room].filter(Boolean).map(escapeHTML).join(" · ") || "Class"}</span>
      </div>
    </div>
  `).join("");

  $("#todayEmpty").classList.toggle("hidden", entries.length > 0);
}

function openScheduleEditor(id = null) {
  if (!isCR()) {
    showToast("Only a CR can edit the timetable.");
    return;
  }

  const form = $("#scheduleForm");
  form.reset();

  $("#scheduleModalTitle").textContent = id ? "Edit schedule" : "Add a class";
  $("#deleteScheduleBtn").classList.toggle("hidden", !id);

  const item = id ? data.schedule.find(entry => entry.id === id) : null;

  if (item) {
    form.elements.id.value = item.id;
    form.elements.subject.value = item.subject;
    form.elements.day.value = String(item.day);
    form.elements.type.value = item.type;
    form.elements.start.value = item.start;
    form.elements.end.value = item.end;
    form.elements.faculty.value = item.faculty || "";
    form.elements.room.value = item.room || "";
  } else {
    form.elements.day.value = String(getTodayNumber() <= 6 ? getTodayNumber() : 1);
  }

  updateScheduleFields();
  openModal("scheduleModal");
}

function updateScheduleFields() {
  const type = $("#scheduleForm").elements.type.value;
  $("#classDetails").classList.toggle("hidden", type === "break");
}

$("#scheduleForm").elements.type.addEventListener("change", updateScheduleFields);

$("#scheduleForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isCR()) return;

  const form = new FormData(event.currentTarget);
  const id = form.get("id") || null;

  const entry = {
    id: id || createId(),
    subject: form.get("subject").trim(),
    day: Number(form.get("day")),
    type: form.get("type"),
    start: form.get("start"),
    end: form.get("end"),
    faculty: form.get("faculty").trim(),
    room: form.get("room").trim()
  };

  if (!validateSchedule(entry, id)) return;

  if (id) {
    const index = data.schedule.findIndex(item => item.id === id);
    if (index !== -1) data.schedule[index] = entry;
  } else {
    data.schedule.push(entry);
  }

  saveData();
  closeAllModals();
  renderAll();

  showToast(id ? "Schedule updated." : "Class added to timetable.");
});

$("#deleteScheduleBtn").addEventListener("click", () => {
  const id = $("#scheduleForm").elements.id.value;
  if (!id) return;

  if (!confirm("Delete this timetable entry?")) return;

  data.schedule = data.schedule.filter(item => item.id !== id);
  saveData();
  closeAllModals();
  renderAll();

  showToast("Schedule entry deleted.");
});

$("#prevWeek").addEventListener("click", () => {
  weekOffset--;
  renderTimetable();
});

$("#nextWeek").addEventListener("click", () => {
  weekOffset++;
  renderTimetable();
});

$("#todayWeek").addEventListener("click", () => {
  weekOffset = 0;
  renderTimetable();
});

/* ---------- ANNOUNCEMENTS ---------- */

function renderAnnouncement(item) {
  const classroom = data.classrooms.find(entry => entry.id === item.classroomId);

  return `
    <article class="announcement-item">
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.body)}</p>
      <div class="announcement-meta">
        ${escapeHTML(classroom?.name || "Classroom")} ·
        ${formatDate(new Date(item.createdAt), { day: "numeric", month: "short", year: "numeric" })}
      </div>
    </article>
  `;
}

function getVisibleAnnouncements() {
  const visibleIds = new Set(getVisibleClassrooms().map(item => item.id));

  return data.announcements
    .filter(item => visibleIds.has(item.classroomId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function renderAnnouncements() {
  const announcements = getVisibleAnnouncements();

  $("#overviewAnnouncements").innerHTML = announcements
    .slice(0, 3)
    .map(renderAnnouncement)
    .join("");

  $("#allAnnouncements").innerHTML = announcements
    .map(renderAnnouncement)
    .join("");

  $("#overviewAnnouncementsEmpty").classList.toggle("hidden", announcements.length > 0);
  $("#updatesEmpty").classList.toggle("hidden", announcements.length > 0);
}

$("#announcementForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isCR()) {
    showToast("Only a CR can publish announcements.");
    return;
  }

  const form = new FormData(event.currentTarget);
  const classroomId = form.get("classroom");

  if (!classroomId) {
    showToast("Create a classroom first.");
    return;
  }

  data.announcements.push({
    id: createId(),
    classroomId,
    title: form.get("title").trim(),
    body: form.get("body").trim(),
    createdAt: new Date().toISOString()
  });

  saveData();
  event.currentTarget.reset();
  closeAllModals();
  renderAll();

  showToast("Announcement published.");
});

/* ---------- OVERVIEW / STATS ---------- */

function renderOverview() {
  renderClassrooms();
  renderTodaySchedule();
  renderAnnouncements();

  const pending = data.requests.filter(item => item.status === "pending");
  $("#statRequests").textContent = isCR()
    ? pending.length
    : "—";
}

function renderAll() {
  renderClassrooms();
  renderTodaySchedule();
  renderTimetable();
  renderAnnouncements();
  renderOverview();
}

/* ---------- EVENTS ---------- */

$$(".nav-link").forEach(button => {
  button.addEventListener("click", () => setPage(button.dataset.page));
});

$$("[data-go]").forEach(button => {
  button.addEventListener("click", () => setPage(button.dataset.go));
});

$$("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    const modalId = button.dataset.open;

    if (modalId === "scheduleModal") openScheduleEditor();
    else {
      if (modalId === "announcementModal") renderClassrooms();
      openModal(modalId);
    }
  });
});

$$(".close-modal").forEach(button => {
  button.addEventListener("click", () => {
    closeModal(button.closest(".modal-backdrop"));
  });
});

$$(".modal-backdrop").forEach(backdrop => {
  backdrop.addEventListener("click", event => {
    if (event.target === backdrop) closeModal(backdrop);
  });
});

const roleSelect = document.getElementById("roleSelect");

roleSelect.onchange = function () {
  currentRole = this.value;

  localStorage.setItem("classhub_demo_role", currentRole);

  updateRoleUI();

  showToast(
    currentRole === "cr"
      ? "Switched to Demo CR mode."
      : "Switched to Demo Student mode."
  );
};
$("#menuBtn").addEventListener("click", openSidebar);
$("#sidebarOverlay").addEventListener("click", closeSidebar);

$("#signOutBtn").addEventListener("click", () => {
  if (!confirm("Return to the login page?")) return;
  window.location.href = "login.html";
});

document.addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit-schedule]");
  if (editButton) {
    openScheduleEditor(editButton.dataset.editSchedule);
    return;
  }

  const copyButton = event.target.closest("[data-copy-code]");
  if (copyButton) {
    const code = copyButton.dataset.copyCode;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => showToast("Invitation code copied."))
        .catch(() => showToast(`Invitation code: ${code}`));
    } else {
      showToast(`Invitation code: ${code}`);
    }
  }
});

/* ---------- SECURITY / HTML HELPERS ---------- */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

/* ---------- INITIALISE ---------- */

function initialiseDashboard() {
  $("#headerDate").textContent = formatDate(new Date(), {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

  $("#todayWeek").textContent = "Today";
  updateRoleUI();
  setPage("overview");
}

initialiseDashboard();
