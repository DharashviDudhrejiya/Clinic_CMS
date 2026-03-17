// receptionist.js - Receptionist role UI logic

const ReceptionistPanel = (() => {
  let selectedDate = todayStr();

  function navItems() {
    return [
      { id: "queue", icon: "📋", label: "Daily Queue" },
    ];
  }

  async function renderQueue() {
    const container = document.getElementById("receptionist-content");
    container.innerHTML = `
      <div class="section-header"><h3>Daily Queue</h3></div>
      <div class="card" style="margin-bottom:20px">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <div class="form-group" style="margin:0;flex:1;min-width:180px">
            <input type="date" id="queue-date" value="${selectedDate}" />
          </div>
          <button class="btn btn-primary" onclick="ReceptionistPanel.loadQueue()">Load Queue</button>
        </div>
      </div>
      <div id="queue-table-wrap">
        <div class="loading-row"><div class="loader"></div> Loading queue…</div>
      </div>`;

    loadQueueData(selectedDate);
  }

  async function loadQueue() {
    selectedDate = document.getElementById("queue-date").value;
    if (!selectedDate) {
      alert("Please select a date");
      return;
    }
    loadQueueData(selectedDate);
  }

  async function loadQueueData(date) {
    const wrap = document.getElementById("queue-table-wrap");
    wrap.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading queue for ${date}…</div>`;
    try {
      const data = await Api.get(`/receptionist/queue?date=${date}`);
      const queue = Array.isArray(data) ? data : (data.queue || []);

      // Status action buttons
      function actionBtns(entry) {
        const id = entry._id || entry.id;
        const s = entry.status;
        let btns = "";
        if (s === "waiting") {
          btns += `<button class="btn btn-primary small" onclick="ReceptionistPanel.updateStatus('${id}','in_progress')">Call In</button> `;
          btns += `<button class="btn btn-warn small" onclick="ReceptionistPanel.updateStatus('${id}','skipped')">Skip</button>`;
        } else if (s === "in_progress") {
          btns += `<button class="btn btn-accent small" onclick="ReceptionistPanel.updateStatus('${id}','done')">Mark Done</button>`;
        }
        return btns || "<span style='color:var(--text-muted);font-size:0.8rem'>No actions</span>";
      }

      let rows = queue.length
        ? queue.map(entry => `
            <tr>
              <td><span class="token-num">${entry.token || entry.tokenNumber || "-"}</span></td>
              <td>${entry.patientName || "-"}</td>
              <td>${entry.timeSlot || entry.time || "-"}</td>
              <td>${statusBadge(entry.status)}</td>
              <td>${actionBtns(entry)}</td>
            </tr>`).join("")
        : emptyRow("No queue entries for this date", 5);

      wrap.innerHTML = `
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Token</th><th>Patient</th><th>Slot</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      wrap.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  async function updateStatus(queueId, newStatus) {
    try {
      await Api.patch(`/receptionist/queue/${queueId}`, { status: newStatus });
      // Refresh the table
      loadQueueData(selectedDate);
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  }

  function switchView(view) {
    document.querySelectorAll(".nav-item").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
    });
    document.getElementById("page-title").textContent = "Daily Queue";
    renderQueue();
  }

  function init() {
    switchView("queue");
  }

  return { navItems, init, switchView, loadQueue, updateStatus };
})();
