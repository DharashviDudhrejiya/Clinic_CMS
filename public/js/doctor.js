const DoctorPanel = (() => {
  function navItems() {
    return [
      { id: "queue",        icon: "📋", label: "Today's Queue" },
      { id: "prescription", icon: "💊", label: "Add Prescription" },
      { id: "report",       icon: "📄", label: "Add Report" },
    ];
  }

  async function renderQueue() {
    const container = document.getElementById("doctor-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading today's queue…</div>`;
    try {
      const data = await Api.get("/doctor/queue");
      const queue = Array.isArray(data) ? data : (data.queue || []);

      let rows = queue.length
        ? queue.map(entry => {
            const aptId = entry.appointmentId || entry.appointment?._id || "-";
            return `<tr>
              <td><span class="token-num">${entry.token || entry.tokenNumber || "-"}</span></td>
              <td>${entry.patientName || "-"}</td>
              <td>${entry.timeSlot || entry.time || "-"}</td>
              <td>${statusBadge(entry.status)}</td>
              <td>
                <button class="btn btn-primary small" onclick="DoctorPanel.openPrescriptionForm('${aptId}', '${entry.patientName || ""}')">💊 Rx</button>
                <button class="btn btn-outline small" onclick="DoctorPanel.openReportForm('${aptId}', '${entry.patientName || ""}')">📋 Report</button>
              </td>
            </tr>`;
          }).join("")
        : emptyRow("No patients in today's queue", 5);

      container.innerHTML = `
        <div class="section-header"><h3>Today's Queue</h3></div>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Token</th><th>Patient</th><th>Slot</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

 function openPrescriptionForm(appointmentId, patientName) {
  openModal(`Add Prescription — ${patientName}`, `
    <div id="rx-msg"></div>
    <div class="form-group">
      <label>Appointment ID</label>
      <input type="text" id="rx-appt-id" value="${appointmentId}" readonly style="background:#f4f6f9" />
    </div>
    <div id="medicines-list">
      <label style="font-weight:500;display:block;margin-bottom:8px">Medicines</label>
      <div class="medicine-row" style="display:flex;gap:8px;margin-bottom:8px">
        <input type="text" class="med-name" placeholder="Medicine name" style="flex:2;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
        <input type="text" class="med-dosage" placeholder="Dosage e.g. 500mg" style="flex:1;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
        <input type="text" class="med-duration" placeholder="Duration e.g. 5 days" style="flex:1;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
      </div>
    </div>
    <button class="btn btn-outline small" style="margin-bottom:16px" onclick="DoctorPanel.addMedicineRow()">+ Add Medicine</button>
    <div class="form-group">
      <label>Notes (optional)</label>
      <textarea id="rx-notes" placeholder="Take after meals…"></textarea>
    </div>
    <button class="btn btn-primary" onclick="DoctorPanel.submitPrescription()">Save Prescription</button>
  `);
}

function addMedicineRow() {
  const list = document.getElementById("medicines-list");
  const row = document.createElement("div");
  row.className = "medicine-row";
  row.style = "display:flex;gap:8px;margin-bottom:8px";
  row.innerHTML = `
    <input type="text" class="med-name" placeholder="Medicine name" style="flex:2;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
    <input type="text" class="med-dosage" placeholder="Dosage e.g. 500mg" style="flex:1;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
    <input type="text" class="med-duration" placeholder="Duration e.g. 5 days" style="flex:1;padding:8px;border:1.5px solid var(--border);border-radius:6px" />
  `;
  list.appendChild(row);
}

async function submitPrescription() {
  const appointmentId = document.getElementById("rx-appt-id").value.trim();
  const notes         = document.getElementById("rx-notes").value.trim();

  // Collect all medicine rows
  const rows = document.querySelectorAll(".medicine-row");
  const medicines = [];
  rows.forEach(row => {
    const name     = row.querySelector(".med-name").value.trim();
    const dosage   = row.querySelector(".med-dosage").value.trim();
    const duration = row.querySelector(".med-duration").value.trim();
    if (name) medicines.push({ name, dosage, duration });
  });

  if (medicines.length === 0) {
    showAlert("rx-msg", "Please add at least one medicine", "error");
    return;
  }

  console.log("Saving prescription:", { medicines, notes });

  try {
    await Api.post(`/doctor/prescriptions/${appointmentId}`, { medicines, notes });
    showAlert("rx-msg", "Prescription saved successfully!", "success");
    setTimeout(closeModal, 1500);
  } catch (err) {
    showAlert("rx-msg", err.message, "error");
  }
}

  async function submitPrescription() {
    const appointmentId = document.getElementById("rx-appt-id").value.trim();
    const medicinesRaw  = document.getElementById("rx-medicines").value.trim();
    const notes         = document.getElementById("rx-notes").value.trim();

    if (!medicinesRaw) {
      showAlert("rx-msg", "Please enter at least one medicine", "error");
      return;
    }

    const medicines = medicinesRaw.split(",").map(m => m.trim()).filter(Boolean);

    try {
      await Api.post(`/doctor/prescriptions/${appointmentId}`, { medicines, notes });
      showAlert("rx-msg", "Prescription saved successfully!", "success");
      setTimeout(closeModal, 1500);
    } catch (err) {
      showAlert("rx-msg", err.message, "error");
    }
  }

  function openReportForm(appointmentId, patientName) {
    openModal(`Add Report — ${patientName}`, `
      <div id="rpt-msg"></div>
      <div class="form-group">
        <label>Appointment ID</label>
        <input type="text" id="rpt-appt-id" value="${appointmentId}" readonly style="background:#f4f6f9" />
      </div>
      <div class="form-group">
        <label>Diagnosis</label>
        <input type="text" id="rpt-diagnosis" placeholder="Viral fever" />
      </div>
      <div class="form-group">
        <label>Tests <small style="color:var(--text-muted)">(comma-separated)</small></label>
        <input type="text" id="rpt-tests" placeholder="CBC, Blood Sugar" />
      </div>
      <div class="form-group">
        <label>Remarks</label>
        <textarea id="rpt-remarks" placeholder="Rest for 3 days…"></textarea>
      </div>
      <button class="btn btn-primary" onclick="DoctorPanel.submitReport()">Save Report</button>
    `);
  }

  async function submitReport() {
    const appointmentId = document.getElementById("rpt-appt-id").value.trim();
    const diagnosis     = document.getElementById("rpt-diagnosis").value.trim();
    const testsRaw      = document.getElementById("rpt-tests").value.trim();
    const remarks       = document.getElementById("rpt-remarks").value.trim();

    if (!diagnosis) {
      showAlert("rpt-msg", "Diagnosis is required", "error");
      return;
    }

    const tests = testsRaw ? testsRaw.split(",").map(t => t.trim()).filter(Boolean) : [];

    try {
      await Api.post(`/doctor/reports/${appointmentId}`, { diagnosis, tests, remarks });
      showAlert("rpt-msg", "Report saved successfully!", "success");
      setTimeout(closeModal, 1500);
    } catch (err) {
      showAlert("rpt-msg", err.message, "error");
    }
  }

  function renderPrescriptionForm() {
    const container = document.getElementById("doctor-content");
    container.innerHTML = `
      <div class="section-header"><h3>Add Prescription</h3></div>
      <div class="card" style="max-width:480px">
        <p style="color:var(--text-muted);margin-bottom:16px">Use the buttons in Today's Queue to add prescriptions for specific patients.</p>
        <button class="btn btn-outline" onclick="DoctorPanel.switchView('queue')">← Back to Queue</button>
      </div>`;
  }

  function renderReportForm() {
    const container = document.getElementById("doctor-content");
    container.innerHTML = `
      <div class="section-header"><h3>Add Report</h3></div>
      <div class="card" style="max-width:480px">
        <p style="color:var(--text-muted);margin-bottom:16px">Use the buttons in Today's Queue to add reports for specific patients.</p>
        <button class="btn btn-outline" onclick="DoctorPanel.switchView('queue')">← Back to Queue</button>
      </div>`;
  }

  function switchView(view) {
    document.querySelectorAll(".nav-item").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
    });
    document.getElementById("page-title").textContent =
      view === "queue"        ? "Today's Queue" :
      view === "prescription" ? "Add Prescription" : "Add Report";

    if (view === "queue")           renderQueue();
    else if (view === "prescription") renderPrescriptionForm();
    else if (view === "report")     renderReportForm();
  }

  function init() {
    switchView("queue");
  }

  return { navItems, init, switchView, openPrescriptionForm, addMedicineRow, openReportForm, submitPrescription, submitReport };
})();
