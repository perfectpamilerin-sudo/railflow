# RailFlow Backend - Setup & API Reference

## Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 12+ (or use in-memory storage for development)
- npm

### Installation

```bash
cd Backend
npm install
cp .env.example .env
```

### Environment Configuration

Edit `.env`:
```bash
NODE_ENV=development
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/railflow
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Database Setup

```bash
# Create database (if using PostgreSQL)
createdb railflow

# Run migrations
npm run db:migrate

# Seed with demo data
npm run db:seed
```

### Start Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Server will start on `http://localhost:5000`

---

## API Overview

**Base URL**: `http://localhost:5000/api/v1`

**Authentication**: Bearer token in `Authorization` header

### Response Format

All responses follow this structure:

```json
{
  "success": true,
  "message": "Request succeeded",
  "data": { /* response data */ }
}
```

Errors:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  }
}
```

---

## Endpoints

### Health & Status

#### GET /health
**No authentication required**

Health check for the service.

```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "status": "ok",
  "service": "railflow-api",
  "persistence": "postgres"
}
```

#### GET /health/db
**No authentication required**

Database health check.

```bash
curl http://localhost:5000/health/db
```

---

## Authentication

### POST /auth/signup
**No authentication required**

Create a new user account.

**Request Body**:
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "country": "US"
}
```

**Password Requirements**:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

**Response (201)**:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "uuid",
      "fullName": "John Doe",
      "email": "john@example.com",
      "country": "US",
      "kycStatus": "pending"
    },
    "token": "jwt.token.here"
  }
}
```

### POST /auth/login
**No authentication required**

Authenticate user and get JWT token.

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": { /* user object */ },
    "token": "jwt.token.here"
  }
}
```

### POST /auth/logout
**Requires authentication**

Logout and invalidate the current token.

```bash
curl -X POST http://localhost:5000/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Users

### GET /users/me
**Requires authentication**

Fetch current user's profile.

```bash
curl http://localhost:5000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "id": "uuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "country": "US",
    "kycStatus": "pending",
    "dailyLimit": 1000,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

### PATCH /users/me
**Requires authentication**

Update user profile.

**Request Body**:
```json
{
  "fullName": "John Smith",
  "phone": "+9876543210",
  "country": "GB"
}
```

**Response**: Updated user object

---

## Wallets

### GET /wallets
**Requires authentication**

List user's wallets and balances.

```bash
curl http://localhost:5000/api/v1/wallets \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Wallet balances fetched successfully",
  "data": [
    {
      "id": "uuid",
      "currency": "USD",
      "availableBalance": 5000.00,
      "lockedBalance": 0.00,
      "totalBalance": 5000.00,
      "updatedAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### GET /wallets/ledger
**Requires authentication**

Transaction history for all wallets.

```bash
curl http://localhost:5000/api/v1/wallets/ledger \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Wallet ledger fetched successfully",
  "data": [
    {
      "id": "uuid",
      "currency": "USD",
      "amount": 1000.00,
      "balanceAfter": 6000.00,
      "type": "credit",
      "referenceType": "wallet_funding",
      "description": "Wallet funded via card",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /wallets/fund
**Requires authentication**

Add funds to a wallet.

**Request Body**:
```json
{
  "currency": "USD",
  "amount": 1000.00,
  "provider": "card"
}
```

**Response (201)**:
```json
{
  "success": true,
  "message": "Wallet funded successfully",
  "data": {
    "referenceId": "uuid",
    "provider": "card",
    "wallet": {
      "id": "uuid",
      "currency": "USD",
      "availableBalance": 6000.00,
      "lockedBalance": 0.00
    },
    "ledgerEntry": { /* ledger entry */ }
  }
}
```

---

## Recipients

### GET /recipients
**Requires authentication**

List payees.

```bash
curl http://localhost:5000/api/v1/recipients \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### POST /recipients
**Requires authentication**

Add a new payee.

**Request Body**:
```json
{
  "fullName": "Alice Smith",
  "country": "NG",
  "currency": "NGN",
  "payoutMethod": "bank",
  "bankName": "First Bank",
  "accountNumber": "1234567890"
}
```

**Payout Methods**: `bank`, `mobile_money`, `stablecoin`, `cash_pickup`

**Response (201)**:
```json
{
  "success": true,
  "message": "Recipient created successfully",
  "data": {
    "id": "uuid",
    "fullName": "Alice Smith",
    "country": "NG",
    "currency": "NGN",
    "payoutMethod": "bank",
    "bankName": "First Bank",
    "accountNumberLast4": "7890"
  }
}
```

### GET /recipients/:recipientId
**Requires authentication**

Get payee details.

### PATCH /recipients/:recipientId
**Requires authentication**

Update payee information.

### DELETE /recipients/:recipientId
**Requires authentication**

Soft-delete a payee (not permanently removed).

---

## Quotes

### POST /quotes
**Requires authentication**

Create an exchange rate quote.

**Request Body**:
```json
{
  "fromCurrency": "USD",
  "toCurrency": "NGN",
  "amount": 500.00,
  "recipientCountry": "NG",
  "payoutMethod": "bank"
}
```

**Supported Currencies**: USD, USDC, GBP, EUR, NGN, PHP, INR, CNY, MXN, AED, KES

**Response (201)**:
```json
{
  "success": true,
  "message": "Quote created successfully",
  "data": {
    "id": "uuid",
    "fromCurrency": "USD",
    "toCurrency": "NGN",
    "amount": 500.00,
    "rate": 1650.00,
    "provider": "railflow-mock-fx",
    "routeId": "morph",
    "routeName": "Morph Stablecoin",
    "recipientAmount": 823750.00,
    "fees": {
      "routeFee": 1.50,
      "platformFee": 1.00,
      "estimatedTotal": 2.50
    },
    "expiresAt": "2026-01-01T00:05:00.000Z",
    "routeComparison": [ /* all routes */ ]
  }
}
```

---

## Routing

### GET /routing/compare
**No authentication required**

Compare settlement routes and fees.

```bash
curl "http://localhost:5000/api/v1/routing/compare" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Routes compared successfully",
  "data": {
    "recommended": {
      "id": "morph",
      "name": "Morph Stablecoin",
      "settlementMinutes": 2,
      "totalFee": 1.50,
      "aiScore": 92.5
    },
    "routes": [ /* all 4 routes */ ]
  }
}
```

**Settlement Routes**:
1. **Morph Stablecoin** (~2 min, fastest, recommended)
2. **Stellar Network** (~8 min, cost-effective)
3. **Wise Local Rails** (~12 hours, traditional)
4. **SWIFT Bank Wire** (~3 days, legacy)

---

## Transfers

### GET /transfers
**Requires authentication**

List user's transfers.

```bash
curl http://localhost:5000/api/v1/transfers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### POST /transfers
**Requires authentication**

Send money to a recipient.

**Request Body**:
```json
{
  "quoteId": "uuid",
  "recipientId": "uuid",
  "purpose": "family_support",
  "note": "Optional note for recipient"
}
```

**Purpose Types**: `family_support`, `business`, `freelance`, `education`, `other`

**Response (201)**:
```json
{
  "success": true,
  "message": "Transfer created successfully",
  "data": {
    "id": "uuid",
    "reference": "TXN-2026-001234",
    "amount": 500.00,
    "fromCurrency": "USD",
    "toCurrency": "NGN",
    "recipientAmount": 823750.00,
    "status": "payout_processing",
    "etaMinutes": 2,
    "timeline": [
      {
        "status": "created",
        "title": "Transfer created",
        "description": "RailFlow received your transfer instruction.",
        "createdAt": "2026-01-01T00:00:00.000Z"
      }
    ],
    "settlement": {
      "network": "morph",
      "asset": "USDC",
      "txHash": "0x...",
      "confirmations": 24,
      "settledAt": "2026-01-01T00:00:05.000Z"
    }
  }
}
```

### GET /transfers/:transferId
**Requires authentication**

Get transfer details including full timeline.

---

## Compliance

### GET /compliance/kyc
**Requires authentication**

Get user's KYC status and limits.

**Response**:
```json
{
  "success": true,
  "message": "KYC status fetched successfully",
  "data": {
    "status": "pending",
    "level": 1,
    "dailyLimit": 1000.00,
    "sentToday": 500.00,
    "remainingToday": 500.00,
    "requirements": [
      "Government ID",
      "Proof of address",
      "Selfie verification"
    ]
  }
}
```

### POST /compliance/screen
**Requires authentication**

Pre-screen a transfer for compliance risk.

**Request Body**:
```json
{
  "amount": 5000.00,
  "recipientCountry": "NG",
  "payoutMethod": "bank"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Transfer screened successfully",
  "data": {
    "decision": "review",
    "riskScore": 35,
    "riskSignals": ["High-value transfer"]
  }
}
```

---

## Admin Panel

### GET /admin/overview
**Requires admin authentication**

Platform statistics dashboard.

```bash
curl http://localhost:5000/api/v1/admin/overview \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "message": "Admin overview fetched successfully",
  "data": {
    "users": {
      "total": 150,
      "active": 145,
      "pendingKyc": 5
    },
    "transfers": {
      "total": 1250,
      "totalVolume": 750000.00,
      "processing": 25,
      "completed": 1200
    }
  }
}
```

### GET /admin/users
**Requires admin authentication**

List all users (excluding passwords).

### GET /admin/transfers
**Requires admin authentication**

List all transfers on platform.

### GET /admin/audit-logs
**Requires admin authentication**

View all audit logs.

**Query Parameters**:
- `limit` (default: 500, max: 1000)

### GET /admin/audit-logs/:userId
**Requires admin authentication**

View audit logs for specific user.

**Query Parameters**:
- `limit` (default: 100, max: 500)

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| AUTH_REQUIRED | 401 | Authentication token required |
| INVALID_CREDENTIALS | 401 | Email or password incorrect |
| TOKEN_REVOKED | 401 | Token has been logged out |
| INVALID_TOKEN | 401 | Invalid or expired token |
| FORBIDDEN | 403 | User lacks permissions |
| USER_NOT_FOUND | 404 | User does not exist |
| RECIPIENT_NOT_FOUND | 404 | Recipient not found |
| TRANSFER_NOT_FOUND | 404 | Transfer not found |
| QUOTE_NOT_FOUND | 404 | Quote not found |
| QUOTE_EXPIRED | 400 | Quote has expired |
| INSUFFICIENT_BALANCE | 400 | Wallet balance too low |
| EMAIL_EXISTS | 409 | Email already registered |
| UNSUPPORTED_CURRENCY_PAIR | 400 | Currency pair not supported |

---

## Testing

Run comprehensive API tests:

```bash
npm test
```

This will run 40+ test cases covering all endpoints and edge cases.

---

## Demo Credentials

For testing purposes:

**Regular User**:
- Email: james@example.com
- Password: Password123!
- Pre-funded with USD, GBP, USDC wallets
- KYC Status: Verified

**Admin User**:
- Email: admin@railflow.com
- Password: Admin123!
- Full access to admin panel

---

## Development Tips

### Enable Debug Logging

```bash
NODE_ENV=development npm run dev
```

### In-Memory Mode (No Database)

Simply omit or leave `DATABASE_URL` empty in `.env`. The API will use in-memory storage.

### Add More Test Data

```bash
npm run db:seed
```

---

## Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 5000
CMD ["node", "src/server.js"]
```

### Environment Variables (Production)

```bash
NODE_ENV=production
DATABASE_URL=postgres://user:pass@host:5432/railflow
JWT_SECRET=<generate-strong-secret>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

---

## Security Checklist

- ✅ CORS configured for trusted origins
- ✅ Rate limiting enabled
- ✅ Helmet headers for security
- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ Token blacklist on logout
- ✅ SQL injection prevention (parameterized queries)
- ✅ Admin authorization checks
- ✅ Input validation with Joi
- ✅ Audit logging for compliance

---

## Support & Troubleshooting

### Database Connection Error

If you get a connection error:
1. Verify PostgreSQL is running
2. Check DATABASE_URL in .env
3. Ensure database exists: `createdb railflow`

### PORT Already in Use

Change PORT in .env or kill the process:
```bash
lsof -i :5000
kill -9 <PID>
```

### Tests Failing

1. Clear any previous test data
2. Ensure server can start: `npm run dev`
3. Run tests: `npm test`

---

**Last Updated**: May 29, 2026  
**Version**: 1.0.0
