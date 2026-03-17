// app.js - Main controller: handles login, session, sidebar, and routing between role panels

(function () {
  // ── State ──────────────────────────────────────────────────────────────
  let currentUser = null;

  // ── DOM shortcuts ──────────────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ── Boot ───────────────────────────────────────────────────────────────
  window.addEventListener("DOMContentLoaded", () => {
    // Wire up modal close
    $("modal-close").addEventListener("click", closeModal);
    $("modal-overlay").addEventListener("click", e => {
      if (e.target === $("modal-overlay")) closeModal();
    });

    // Wire up logout
    $("logout-btn").addEventListener("click", logout);

    // Hamburger (mobile sidebar)
    $("hamburger").addEventListener("click", () => {
      $("sidebar").classList.toggle("open");
    });

    // Check if already logged in (token in localStorage)
    const saved = localStorage.getItem("cms_user");
    if (saved) {
      try {
        currentUser = JSON.parse(saved);
        showApp();
      } catch (e) {
        localStorage.clear();
        showLogin();
      }
    } else {
      showLogin();
    }

    // Login button
    $("login-btn").addEventListener("click", doLogin);
    $("login-password").addEventListener("keydown", e => {
      if (e.key === "Enter") doLogin();
    });
  });

  // ── Login ──────────────────────────────────────────────────────────────
  async function doLogin() {
    const email    = $("login-email").value.trim();
    const password = $("login-password").value;

    if (!email || !password) {
      showAlert("login-error", "Please enter email and password");
      return;
    }

    const btn = $("login-btn");
    btn.disabled = true;
    btn.textContent = "Signing in…";

    try {
      const data = await Api.post("/auth/login", { email, password });

      // The backend returns { token, user } or similar
      const token = data.token || data.accessToken;
      const user  = data.user  || data;

      if (!token) throw new Error("No token received from server");

      localStorage.setItem("cms_token", token);
      localStorage.setItem("cms_user", JSON.stringify(user));
      currentUser = user;

      showApp();
    } catch (err) {
      showAlert("login-error", err.message || "Login failed");
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign In";
    }
  }

  // ── Logout ─────────────────────────────────────────────────────────────
  function logout() {
    localStorage.removeItem("cms_token");
    localStorage.removeItem("cms_user");
    currentUser = null;
    showLogin();
  }

  // ── Show/hide pages ────────────────────────────────────────────────────
  function showLogin() {
    $("page-login").classList.remove("hidden");
    $("page-login").classList.add("active");
    $("page-app").classList.add("hidden");
    $("login-email").value = "";
    $("login-password").value = "";
    $("login-error").classList.add("hidden");
  }

  function showApp() {
    $("page-login").classList.add("hidden");
    $("page-app").classList.remove("hidden");

    buildSidebar();
    buildUserBox();
    showRolePanel();
  }

  // ── Sidebar builder ────────────────────────────────────────────────────
  function buildSidebar() {
    const role = currentUser?.role;

    // Pick the right panel's nav items
    let items = [];
    if (role === "admin")        items = AdminPanel.navItems();
    else if (role === "patient") items = PatientPanel.navItems();
    else if (role === "receptionist") items = ReceptionistPanel.navItems();
    else if (role === "doctor")  items = DoctorPanel.navItems();

    const nav = $("sidebar-nav");
    nav.innerHTML = items.map(item => `
      <div class="nav-item" data-view="${item.id}" onclick="navigate('${item.id}')">
        <span class="icon">${item.icon}</span>
        <span>${item.label}</span>
      </div>`).join("");

    // Clinic badge
    $("clinic-name-badge").textContent =
      currentUser?.clinicName || currentUser?.clinicCode || "Clinic";
  }

  function buildUserBox() {
    $("user-info-box").innerHTML = `
      <strong>${currentUser?.name || "User"}</strong>
      ${currentUser?.email || ""}
      <br>
      <span class="badge badge-${currentUser?.role}">${currentUser?.role || "unknown"}</span>`;
  }

  // ── Role panel switcher ────────────────────────────────────────────────
  function showRolePanel() {
    // Hide all panels
    ["panel-admin","panel-patient","panel-receptionist","panel-doctor"].forEach(id => {
      $(id).classList.add("hidden");
    });

    const role = currentUser?.role;
    if (role === "admin") {
      $("panel-admin").classList.remove("hidden");
      AdminPanel.init();
    } else if (role === "patient") {
      $("panel-patient").classList.remove("hidden");
      PatientPanel.init();
    } else if (role === "receptionist") {
      $("panel-receptionist").classList.remove("hidden");
      ReceptionistPanel.init();
    } else if (role === "doctor") {
      $("panel-doctor").classList.remove("hidden");
      DoctorPanel.init();
    }
  }

  // ── Navigate (called by sidebar nav items) ─────────────────────────────
  window.navigate = function (view) {
    const role = currentUser?.role;
    if (role === "admin")             AdminPanel.switchView(view);
    else if (role === "patient")      PatientPanel.switchView(view);
    else if (role === "receptionist") ReceptionistPanel.switchView(view);
    else if (role === "doctor")       DoctorPanel.switchView(view);

    // Close sidebar on mobile after navigation
    $("sidebar").classList.remove("open");
  };
})();
