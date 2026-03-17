// patient.js - Patient role UI logic

const PatientPanel = (() => {
  function navItems() {
    return [
      { id: "appointments", icon: "📅", label: "My Appointments" },
      { id: "book",         icon: "➕", label: "Book Appointment" },
      { id: "prescriptions",icon: "💊", label: "My Prescriptions" },
      { id: "reports",      icon: "📋", label: "My Reports" },
    ];
  }

  async function renderAppointments() {
    const container = document.getElementById("patient-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading appointments…</div>`;
    try {
      const data = await Api.get("/patient/appointments");
      const list = Array.isArray(data) ? data : (data.appointments || []);

      let rows = list.length
        ? list.map(a => `
            <tr>
              <td>${formatDate(a.date || a.appointmentDate)}</td>
              <td>${a.timeSlot || a.time || "-"}</td>
              <td>${a.doctorName || "-"}</td>
              <td>${statusBadge(a.status)}</td>
              <td>${a.queueToken != null ? `<span class="token-num">${a.queueToken}</span>` : "-"}</td>
              <td>
                <button class="btn btn-outline small" onclick="PatientPanel.viewDetails('${a._id || a.id}')">Details</button>
              </td>
            </tr>`).join("")
        : emptyRow("No appointments yet. Book one!", 6);

      container.innerHTML = `
        <div class="section-header">
          <h3>My Appointments</h3>
          <button class="btn btn-primary small" onclick="PatientPanel.switchView('book')">+ Book</button>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Time Slot</th><th>Doctor</th><th>Status</th><th>Token</th><th>Action</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  async function viewDetails(id) {
    openModal("Appointment Details", `<div class="loading-row"><div class="loader"></div> Loading…</div>`);
    try {
      const data = await Api.get(`/patient/appointments/${id}`);
      const a = data.appointment || data;
      const p = data.prescription || a.prescription;
      const r = data.report || a.report;

      let html = `
        <div class="detail-block">
          <h4>Appointment Info</h4>
          <div class="detail-row"><span>Date</span><span>${formatDate(a.date || a.appointmentDate)}</span></div>
          <div class="detail-row"><span>Time Slot</span><span>${a.timeSlot || a.time || "-"}</span></div>
          <div class="detail-row"><span>Doctor</span><span>${a.doctorName || "-"}</span></div>
          <div class="detail-row"><span>Status</span><span>${statusBadge(a.status)}</span></div>
          <div class="detail-row"><span>Queue Token</span><span>${a.queueToken != null ? a.queueToken : "-"}</span></div>
        </div>`;

      if (p) {
        const meds = Array.isArray(p.medicines) ? p.medicines.join(", ") : (p.medicines || "-");
        html += `
          <div class="detail-block">
            <h4>💊 Prescription</h4>
            <div class="detail-row"><span>Medicines</span><span>${meds}</span></div>
            <div class="detail-row"><span>Notes</span><span>${p.notes || "-"}</span></div>
          </div>`;
      } else {
        html += `<div class="detail-block"><h4>💊 Prescription</h4><p style="color:var(--text-muted);font-size:0.85rem">Not added yet</p></div>`;
      }

      if (r) {
        html += `
          <div class="detail-block">
            <h4>📋 Report</h4>
            <div class="detail-row"><span>Diagnosis</span><span>${r.diagnosis || "-"}</span></div>
            <div class="detail-row"><span>Tests</span><span>${Array.isArray(r.tests) ? r.tests.join(", ") : (r.tests || "-")}</span></div>
            <div class="detail-row"><span>Remarks</span><span>${r.remarks || "-"}</span></div>
          </div>`;
      } else {
        html += `<div class="detail-block"><h4>📋 Report</h4><p style="color:var(--text-muted);font-size:0.85rem">Not added yet</p></div>`;
      }

      document.getElementById("modal-body").innerHTML = html;
    } catch (err) {
      document.getElementById("modal-body").innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  async function renderBookForm() {
    const container = document.getElementById("patient-content");
    const today = new Date().toISOString().split("T")[0];

    container.innerHTML = `
      <div class="section-header"><h3>Book Appointment</h3></div>
      <div class="card" style="max-width:480px">
        <div id="book-msg"></div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="book-date" min="${today}" value="${today}" />
        </div>
        <div class="form-group">
          <label>Time Slot</label>
          <select id="book-slot">
            <option value="">-- Select Slot --</option>
            <option value="09:00-09:15">09:00 - 09:15</option>
            <option value="09:15-09:30">09:15 - 09:30</option>
            <option value="09:30-09:45">09:30 - 09:45</option>
            <option value="09:45-10:00">09:45 - 10:00</option>
            <option value="10:00-10:15">10:00 - 10:15</option>
            <option value="10:15-10:30">10:15 - 10:30</option>
            <option value="10:30-10:45">10:30 - 10:45</option>
            <option value="10:45-11:00">10:45 - 11:00</option>
            <option value="11:00-11:15">11:00 - 11:15</option>
            <option value="11:15-11:30">11:15 - 11:30</option>
            <option value="11:30-11:45">11:30 - 11:45</option>
            <option value="11:45-12:00">11:45 - 12:00</option>
            <option value="14:00-14:15">14:00 - 14:15</option>
            <option value="14:15-14:30">14:15 - 14:30</option>
            <option value="14:30-14:45">14:30 - 14:45</option>
            <option value="14:45-15:00">14:45 - 15:00</option>
            <option value="15:00-15:15">15:00 - 15:15</option>
            <option value="15:15-15:30">15:15 - 15:30</option>
            <option value="15:30-15:45">15:30 - 15:45</option>
            <option value="15:45-16:00">15:45 - 16:00</option>
          </select>
        </div>
        <button class="btn btn-primary" onclick="PatientPanel.submitBook()">Book Appointment</button>
      </div>`;
  }

  async function submitBook() {
    const date     = document.getElementById("book-date").value;
    const timeSlot = document.getElementById("book-slot").value;

    if (!date || !timeSlot) {
      showAlert("book-msg", "Please select both date and time slot", "error");
      return;
    }

    console.log("Booking:", { date, timeSlot });

    try {
      const result = await Api.post("/patient/appointments", { date, timeSlot });
      console.log("Success:", result);
      showAlert("book-msg", "Appointment booked successfully! 🎉", "success");
      document.getElementById("book-slot").value = "";
    } catch (err) {
      console.error("Error:", err);
      showAlert("book-msg", err.message || "Failed to book appointment", "error");
    }
  }

  async function renderPrescriptions() {
    const container = document.getElementById("patient-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading prescriptions…</div>`;
    try {
      const data = await Api.get("/patient/prescriptions");
      const list = Array.isArray(data) ? data : (data.prescriptions || []);

      let rows = list.length
        ? list.map(p => {
            const meds = Array.isArray(p.medicines) ? p.medicines.join(", ") : (p.medicines || "-");
            return `<tr>
              <td>${formatDate(p.createdAt || p.date)}</td>
              <td>${meds}</td>
              <td>${p.notes || "-"}</td>
            </tr>`;
          }).join("")
        : emptyRow("No prescriptions yet", 3);

      container.innerHTML = `
        <div class="section-header"><h3>My Prescriptions</h3></div>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Medicines</th><th>Notes</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  async function renderReports() {
    const container = document.getElementById("patient-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading reports…</div>`;
    try {
      const data = await Api.get("/patient/reports");
      const list = Array.isArray(data) ? data : (data.reports || []);

      let rows = list.length
        ? list.map(r => `
            <tr>
              <td>${formatDate(r.createdAt || r.date)}</td>
              <td>${r.diagnosis || "-"}</td>
              <td>${Array.isArray(r.tests) ? r.tests.join(", ") : (r.tests || "-")}</td>
              <td>${r.remarks || "-"}</td>
            </tr>`).join("")
        : emptyRow("No reports yet", 4);

      container.innerHTML = `
        <div class="section-header"><h3>My Reports</h3></div>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Diagnosis</th><th>Tests</th><th>Remarks</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  function switchView(view) {
    document.querySelectorAll(".nav-item").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
    });
    document.getElementById("page-title").textContent =
      view === "appointments"  ? "My Appointments" :
      view === "book"          ? "Book Appointment" :
      view === "prescriptions" ? "My Prescriptions" : "My Reports";

    if (view === "appointments")       renderAppointments();
    else if (view === "book")          renderBookForm();
    else if (view === "prescriptions") renderPrescriptions();
    else if (view === "reports")       renderReports();
  }

  function init() {
    switchView("appointments");
  }

  return { navItems, init, switchView, viewDetails, submitBook };
})();