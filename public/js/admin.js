// admin.js - All logic for the Admin role

const AdminPanel = (() => {
  let currentView = "overview";

  function navItems() {
    return [
      { id: "overview", icon: "🏠", label: "Overview" },
      { id: "users",    icon: "👥", label: "Users" },
      { id: "create",   icon: "➕", label: "Create User" },
    ];
  }

  async function renderOverview() {
    const container = document.getElementById("admin-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading clinic info…</div>`;
    try {
      const data = await Api.get("/admin/clinic");
      const clinic = data.clinic || data;
      container.innerHTML = `
        <div class="section-header"><h3>Clinic Overview</h3></div>
        <div class="stats-row">
          <div class="stat-card">
            <div class="value">${clinic.doctorCount ?? "-"}</div>
            <div class="label">Doctors</div>
          </div>
          <div class="stat-card">
            <div class="value">${clinic.receptionistCount ?? "-"}</div>
            <div class="label">Receptionists</div>
          </div>
          <div class="stat-card">
            <div class="value">${clinic.patientCount ?? "-"}</div>
            <div class="label">Patients</div>
          </div>
          <div class="stat-card">
            <div class="value">${clinic.appointmentCount ?? "-"}</div>
            <div class="label">Appointments</div>
          </div>
        </div>
        <div class="card">
          <div class="card-title">Clinic Details</div>
          <div class="detail-block">
            <div class="detail-row"><span>Name</span><span>${clinic.name || "-"}</span></div>
            <div class="detail-row"><span>Code</span><span>${clinic.code || "-"}</span></div>
            <div class="detail-row"><span>Created</span><span>${formatDate(clinic.createdAt)}</span></div>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  async function renderUsers() {
    const container = document.getElementById("admin-content");
    container.innerHTML = `<div class="loading-row"><div class="loader"></div> Loading users…</div>`;
    try {
      const data = await Api.get("/admin/users");
      const users = Array.isArray(data) ? data : (data.users || []);

      let rows = users.length
        ? users.map(u => `
            <tr>
              <td>${u.name || "-"}</td>
              <td>${u.email || "-"}</td>
              <td>${roleBadge(u.role)}</td>
              <td>${formatDate(u.createdAt)}</td>
            </tr>`).join("")
        : emptyRow("No users yet", 4);

      container.innerHTML = `
        <div class="section-header">
          <h3>All Users</h3>
          <button class="btn btn-primary small" onclick="AdminPanel.switchView('create')">+ Create User</button>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  }

  function renderCreateForm() {
    const container = document.getElementById("admin-content");
    container.innerHTML = `
      <div class="section-header"><h3>Create New User</h3></div>
      <div class="card" style="max-width:480px">
        <div id="create-user-msg"></div>
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="new-name" placeholder="Dr. Jane Smith" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="new-email" placeholder="jane@clinic.com" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="new-password" placeholder="Min 6 characters" />
        </div>
        <div class="form-group">
          <label>Role</label>
          <select id="new-role">
            <option value="">-- Select Role --</option>
            <option value="doctor">Doctor</option>
            <option value="receptionist">Receptionist</option>
            <option value="patient">Patient</option>
          </select>
        </div>
        <button class="btn btn-primary" id="create-user-btn" onclick="AdminPanel.submitCreate()">Create User</button>
      </div>`;
  }

  async function submitCreate() {
    const name     = document.getElementById("new-name").value.trim();
    const email    = document.getElementById("new-email").value.trim();
    const password = document.getElementById("new-password").value.trim();
    const role     = document.getElementById("new-role").value;

    if (!name || !email || !password || !role) {
      showAlert("create-user-msg", "All fields are required", "error");
      return;
    }

    const btn = document.getElementById("create-user-btn");
    btn.disabled = true;
    btn.textContent = "Creating…";

    try {
      await Api.post("/admin/users", { name, email, password, role });
      showAlert("create-user-msg", `User "${name}" created successfully!`, "success");
      // Clear form
      ["new-name","new-email","new-password"].forEach(id => document.getElementById(id).value = "");
      document.getElementById("new-role").value = "";
    } catch (err) {
      showAlert("create-user-msg", err.message, "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Create User";
    }
  }

  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".nav-item").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
    });
    document.getElementById("page-title").textContent =
      view === "overview" ? "Clinic Overview" :
      view === "users"    ? "Users" : "Create User";
    if (view === "overview") renderOverview();
    else if (view === "users") renderUsers();
    else if (view === "create") renderCreateForm();
  }

  function init() {
    switchView("overview");
  }

  return { navItems, init, switchView, submitCreate };
})();
