const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const TOKEN_KEY = "railflow_token";

export const authStore = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const request = async (path, options = {}) => {
  const token = authStore.getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    // if unauthorized, clear token and notify app
    if (response.status === 401) {
      authStore.clearToken();
      try {
        window.dispatchEvent(new CustomEvent("railflow:unauthorized"));
      } catch (e) {
        // ignore in non-browser env
      }
    }

    throw new ApiError(
      payload.error?.message || "Request failed",
      response.status,
      payload.error?.code || "REQUEST_FAILED",
    );
  }

  return payload.data;
};

export const api = {
  async login(credentials) {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    authStore.setToken(data.token);
    return data;
  },

  async signup(payload) {
    const data = await request("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    authStore.setToken(data.token);
    return data;
  },

  logout() {
    authStore.clearToken();
  },

  me() {
    return request("/users/me");
  },

  wallets() {
    return request("/wallets");
  },

  fundWallet(payload) {
    return request("/wallets/fund", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  recipients() {
    return request("/recipients");
  },

  createRecipient(payload) {
    return request("/recipients", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  createQuote(payload) {
    return request("/quotes", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  compareRoutes(payload) {
    return request("/routing/compare", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  createTransfer(payload) {
    return request("/transfers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  transfers() {
    return request("/transfers");
  },
};
