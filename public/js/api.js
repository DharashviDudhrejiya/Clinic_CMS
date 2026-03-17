// api.js - All HTTP calls go through here
// We talk to our own Node server (/api/*) which proxies to the real backend

const Api = (() => {
  function getToken() {
    return localStorage.getItem("cms_token");
  }

  async function request(method, path, body = null) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body) {
      options.body = JSON.stringify(body);
    }

    const res = await fetch("/api" + path, options);
    const data = await res.json();

    if (!res.ok) {
      const error = new Error(data.message || "Request failed");
      error.status = res.status;
      throw error;
    }
    return data;
  }

  return {
    get:    (path)        => request("GET",    path),
    post:   (path, body)  => request("POST",   path, body),
    patch:  (path, body)  => request("PATCH",  path, body),
    delete: (path)        => request("DELETE", path),
  };
})();
