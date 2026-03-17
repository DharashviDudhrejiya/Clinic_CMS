// utils.js - small helpers used across the app

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function roleBadge(role) {
  const map = { admin: "admin", doctor: "doctor", receptionist: "receptionist", patient: "patient" };
  return `<span class="badge badge-${map[role] || 'queued'}">${role}</span>`;
}

function statusBadge(status) {
  const map = {
    waiting: "waiting",
    in_progress: "progress",
    done: "done",
    skipped: "skipped",
    queued: "queued",
  };
  return `<span class="badge badge-${map[status] || 'queued'}">${status?.replace("_", " ") || "-"}</span>`;
}

function showAlert(id, msg, type = "error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 5000);
}

function openModal(title, bodyHtml) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = bodyHtml;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
}

function loadingRow(cols = 5) {
  return `<tr><td colspan="${cols}" class="loading-row"><div class="loader"></div> Loading…</td></tr>`;
}

function emptyRow(msg = "No records found", cols = 5) {
  return `<tr><td colspan="${cols}" class="empty-state"><div class="icon">🗂️</div>${msg}</td></tr>`;
}
