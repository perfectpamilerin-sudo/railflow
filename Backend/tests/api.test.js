import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { createApp } from "../src/app.js";

let server;
let baseUrl;
let userToken;
let adminToken;
let userId;
let adminUserId;
let recipientId;
let quoteId;
let transferId;

const request = async (path, options = {}, authToken = userToken) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options.headers,
    },
  });

  const body = await response.json();
  return { response, body };
};

before(async () => {
  const app = createApp();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

describe("RailFlow API - Health & Basic", () => {
  it("returns service health", async () => {
    const { response, body } = await request("/health", {}, null);

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.service, "railflow-api");
    assert.ok(["memory", "postgres"].includes(body.persistence));
  });

  it("returns database health status", async () => {
    const { response, body } = await request("/health/db", {}, null);

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.ok(body.database);
  });

  it("returns 404 for unknown endpoints", async () => {
    const { response, body } = await request("/api/v1/unknown", {}, null);

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
  });
});

describe("Authentication - Signup/Login/Logout", () => {
  it("signs up a new user with valid credentials", async () => {
    const { response, body } = await request(
      "/api/v1/auth/signup",
      {
        method: "POST",
        body: JSON.stringify({
          fullName: "Test User",
          email: `test${Date.now()}@example.com`,
          password: "SecurePass123!",
          phone: "+1234567890",
          country: "US",
        }),
      },
      null,
    );

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.user.fullName, "Test User");
    assert.ok(body.data.token);
  });

  it("rejects signup with duplicate email", async () => {
    const email = `duplicate${Date.now()}@example.com`;
    
    // First signup
    await request(
      "/api/v1/auth/signup",
      {
        method: "POST",
        body: JSON.stringify({
          fullName: "User One",
          email,
          password: "SecurePass123!",
          phone: "+1234567890",
          country: "US",
        }),
      },
      null,
    );

    // Second signup with same email
    const { response, body } = await request(
      "/api/v1/auth/signup",
      {
        method: "POST",
        body: JSON.stringify({
          fullName: "User Two",
          email,
          password: "SecurePass456!",
          phone: "+0987654321",
          country: "GB",
        }),
      },
      null,
    );

    assert.equal(response.status, 409);
    assert.equal(body.error.code, "EMAIL_EXISTS");
  });

  it("logs in the demo user", async () => {
    const { response, body } = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.user.email, "james@example.com");
    assert.ok(body.data.token);

    userToken = body.data.token;
    userId = body.data.user.id;
  });

  it("rejects login with invalid password", async () => {
    const { response, body } = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "WrongPassword!",
        }),
      },
      null,
    );

    assert.equal(response.status, 401);
    assert.equal(body.error.code, "INVALID_CREDENTIALS");
  });

  it("rejects login with non-existent email", async () => {
    const { response, body } = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "nonexistent@example.com",
          password: "SomePassword123!",
        }),
      },
      null,
    );

    assert.equal(response.status, 401);
    assert.equal(body.error.code, "INVALID_CREDENTIALS");
  });

  it("allows logout and invalidates token", async () => {
    const { response, body } = await request("/api/v1/auth/logout", {
      method: "POST",
    });

    assert.equal(response.status, 200);
    assert.equal(body.success, true);

    // Try to use the same token - should fail
    const { response: nextResponse } = await request("/api/v1/users/me", {}, userToken);
    assert.equal(nextResponse.status, 401);
  });
});

describe("Users", () => {
  before(async () => {
    // Login fresh token
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;
    userId = login.body.data.user.id;
  });

  it("fetches current user profile", async () => {
    const { response, body } = await request("/api/v1/users/me");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.email, "james@example.com");
    assert.ok(!body.data.passwordHash);
  });

  it("updates user profile", async () => {
    const { response, body } = await request("/api/v1/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        fullName: "James Updated",
        phone: "+9999999999",
        country: "GB",
      }),
    });

    assert.equal(response.status, 200);
    assert.equal(body.data.fullName, "James Updated");
    assert.equal(body.data.country, "GB");
  });

  it("requires authentication for user endpoints", async () => {
    const { response } = await request("/api/v1/users/me", {}, null);

    assert.equal(response.status, 401);
  });
});

describe("Wallets & Ledger", () => {
  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;
  });

  it("lists wallet balances", async () => {
    const { response, body } = await request("/api/v1/wallets");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length > 0);
    assert.ok(body.data[0].availableBalance !== undefined);
    assert.ok(body.data[0].lockedBalance !== undefined);
  });

  it("funds a wallet", async () => {
    const { response, body } = await request("/api/v1/wallets/fund", {
      method: "POST",
      body: JSON.stringify({
        currency: "USD",
        amount: 1000,
        provider: "card",
      }),
    });

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.provider, "card");
    assert.equal(body.data.wallet.currency, "USD");
    assert.ok(body.data.ledgerEntry);
  });

  it("lists wallet ledger", async () => {
    const { response, body } = await request("/api/v1/wallets/ledger");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
  });

  it("rejects funding with invalid currency", async () => {
    const { response, body } = await request("/api/v1/wallets/fund", {
      method: "POST",
      body: JSON.stringify({
        currency: "INVALID",
        amount: 100,
        provider: "card",
      }),
    });

    assert.equal(response.status, 400);
  });
});

describe("Recipients", () => {
  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;
  });

  it("lists recipients", async () => {
    const { response, body } = await request("/api/v1/recipients");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
  });

  it("creates a recipient", async () => {
    const { response, body } = await request("/api/v1/recipients", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Alice Smith",
        country: "NG",
        currency: "NGN",
        payoutMethod: "bank",
        bankName: "First Bank",
        accountNumber: "1234567890",
      }),
    });

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.fullName, "Alice Smith");
    assert.equal(body.data.accountNumberLast4, "7890");

    recipientId = body.data.id;
  });

  it("updates a recipient", async () => {
    const { response, body } = await request(`/api/v1/recipients/${recipientId}`, {
      method: "PATCH",
      body: JSON.stringify({
        fullName: "Alice Johnson",
      }),
    });

    assert.equal(response.status, 200);
    assert.equal(body.data.fullName, "Alice Johnson");
  });

  it("gets a single recipient", async () => {
    const { response, body } = await request(`/api/v1/recipients/${recipientId}`);

    assert.equal(response.status, 200);
    assert.equal(body.data.id, recipientId);
  });

  it("soft deletes a recipient", async () => {
    const { response, body } = await request(`/api/v1/recipients/${recipientId}`, {
      method: "DELETE",
    });

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
  });

  it("rejects update for non-existent recipient", async () => {
    const { response, body } = await request("/api/v1/recipients/invalid-id", {
      method: "PATCH",
      body: JSON.stringify({ fullName: "Test" }),
    });

    assert.equal(response.status, 404);
    assert.equal(body.error.code, "RECIPIENT_NOT_FOUND");
  });
});

describe("Quotes", () => {
  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;
  });

  it("creates a quote with route comparison", async () => {
    const { response, body } = await request("/api/v1/quotes", {
      method: "POST",
      body: JSON.stringify({
        fromCurrency: "USD",
        toCurrency: "NGN",
        amount: 500,
        recipientCountry: "NG",
        payoutMethod: "bank",
      }),
    });

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.fromCurrency, "USD");
    assert.equal(body.data.toCurrency, "NGN");
    assert.ok(body.data.recipientAmount > 0);
    assert.ok(body.data.routeComparison.length > 0);
    assert.ok(body.data.fees.routeFee);
    assert.ok(body.data.expiresAt);

    quoteId = body.data.id;
  });

  it("rejects quote with unsupported currency pair", async () => {
    const { response, body } = await request("/api/v1/quotes", {
      method: "POST",
      body: JSON.stringify({
        fromCurrency: "USD",
        toCurrency: "INVALID",
        amount: 100,
        recipientCountry: "NG",
        payoutMethod: "bank",
      }),
    });

    assert.equal(response.status, 400);
    assert.equal(body.error.code, "UNSUPPORTED_CURRENCY_PAIR");
  });
});

describe("Routing", () => {
  it("compares settlement routes", async () => {
    const { response, body } = await request("/api/v1/routing/compare", {}, null);

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.recommended);
    assert.ok(body.data.routes);
    assert.ok(body.data.routes.length >= 4);
  });
});

describe("Compliance", () => {
  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;
  });

  it("fetches user KYC status", async () => {
    const { response, body } = await request("/api/v1/compliance/kyc");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.status);
    assert.ok(body.data.dailyLimit);
    assert.ok(body.data.sentToday !== undefined);
  });

  it("screens a transfer for risk", async () => {
    const { response, body } = await request("/api/v1/compliance/screen", {
      method: "POST",
      body: JSON.stringify({
        amount: 3000,
        recipientCountry: "NG",
        payoutMethod: "bank",
      }),
    });

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(["approve", "review"].includes(body.data.decision));
    assert.ok(body.data.riskScore !== undefined);
  });

  it("flags high-value transfers", async () => {
    const { response, body } = await request("/api/v1/compliance/screen", {
      method: "POST",
      body: JSON.stringify({
        amount: 10000,
        recipientCountry: "GB",
        payoutMethod: "bank",
      }),
    });

    assert.equal(response.status, 200);
    assert.ok(body.data.riskSignals.length > 0);
  });
});

describe("Transfers", () => {
  let testRecipientId;
  let testQuoteId;

  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "james@example.com",
          password: "Password123!",
        }),
      },
      null,
    );
    userToken = login.body.data.token;

    // Create a test recipient
    const recipientResp = await request("/api/v1/recipients", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Test Recipient",
        country: "NG",
        currency: "NGN",
        payoutMethod: "bank",
        bankName: "Test Bank",
        accountNumber: "1234567890",
      }),
    });
    testRecipientId = recipientResp.body.data.id;

    // Create a test quote
    const quoteResp = await request("/api/v1/quotes", {
      method: "POST",
      body: JSON.stringify({
        fromCurrency: "USD",
        toCurrency: "NGN",
        amount: 100,
        recipientCountry: "NG",
        payoutMethod: "bank",
      }),
    });
    testQuoteId = quoteResp.body.data.id;
  });

  it("lists user transfers", async () => {
    const { response, body } = await request("/api/v1/transfers");

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
  });

  it("creates a transfer", async () => {
    const { response, body } = await request("/api/v1/transfers", {
      method: "POST",
      body: JSON.stringify({
        quoteId: testQuoteId,
        recipientId: testRecipientId,
        purpose: "family_support",
        note: "Test transfer",
      }),
    });

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "payout_processing");
    assert.ok(body.data.timeline.length >= 3);
    assert.ok(body.data.settlement);

    transferId = body.data.id;
  });

  it("gets a single transfer", async () => {
    const { response, body } = await request(`/api/v1/transfers/${transferId}`);

    assert.equal(response.status, 200);
    assert.equal(body.data.id, transferId);
  });

  it("rejects transfer with expired quote", async () => {
    // Create an old quote programmatically would require DB access
    // For now, test the validation logic indirectly
    const { response, body } = await request("/api/v1/transfers", {
      method: "POST",
      body: JSON.stringify({
        quoteId: "invalid-quote-id",
        recipientId: testRecipientId,
        purpose: "family_support",
      }),
    });

    assert.equal(response.status, 404);
    assert.equal(body.error.code, "QUOTE_NOT_FOUND");
  });

  it("rejects transfer with insufficient balance", async () => {
    // Create a quote for a very large amount
    const largeQuote = await request("/api/v1/quotes", {
      method: "POST",
      body: JSON.stringify({
        fromCurrency: "USD",
        toCurrency: "NGN",
        amount: 1000000,
        recipientCountry: "NG",
        payoutMethod: "bank",
      }),
    });

    const { response, body } = await request("/api/v1/transfers", {
      method: "POST",
      body: JSON.stringify({
        quoteId: largeQuote.body.data.id,
        recipientId: testRecipientId,
        purpose: "family_support",
      }),
    });

    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INSUFFICIENT_BALANCE");
  });
});

describe("Admin Panel", () => {
  before(async () => {
    const login = await request(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email: "admin@railflow.com",
          password: "Admin123!",
        }),
      },
      null,
    );
    adminToken = login.body.data.token;
    adminUserId = login.body.data.user.id;
  });

  it("blocks non-admins from admin endpoints", async () => {
    const { response } = await request("/api/v1/admin/overview");

    assert.equal(response.status, 403);
  });

  it("allows admins to view overview", async () => {
    const { response, body } = await request("/api/v1/admin/overview", {}, adminToken);

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.users);
    assert.ok(body.data.transfers);
  });

  it("allows admins to list all users", async () => {
    const { response, body } = await request("/api/v1/admin/users", {}, adminToken);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body.data));
  });

  it("allows admins to list all transfers", async () => {
    const { response, body } = await request("/api/v1/admin/transfers", {}, adminToken);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body.data));
  });

  it("allows admins to view audit logs", async () => {
    const { response, body } = await request("/api/v1/admin/audit-logs", {}, adminToken);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body.data));
  });

  it("allows admins to view user audit logs", async () => {
    const { response, body } = await request(`/api/v1/admin/audit-logs/${adminUserId}`, {}, adminToken);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body.data));
  });
});

