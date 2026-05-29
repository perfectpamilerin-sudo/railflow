# RailFlow API

Base URL:

```text
http://localhost:5000/api/v1
```

Health:

```text
GET /health
GET /health/db
```

Protected endpoints require:

```text
Authorization: Bearer <token>
```

## Auth

### Signup

```http
POST /api/v1/auth/signup
```

```json
{
  "fullName": "James Davidson",
  "email": "james@example.com",
  "password": "Password123!",
  "phone": "+14155550142",
  "country": "US"
}
```

### Login

```http
POST /api/v1/auth/login
```

```json
{
  "email": "james@example.com",
  "password": "Password123!"
}
```

Returns:

```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": "uuid",
      "fullName": "James Davidson",
      "email": "james@example.com",
      "country": "US",
      "kycStatus": "verified"
    },
    "token": "jwt"
  }
}
```

## Users

### Current User

```http
GET /api/v1/users/me
```

### Update Current User

```http
PATCH /api/v1/users/me
```

```json
{
  "fullName": "James Davidson",
  "phone": "+14155550142",
  "country": "US"
}
```

## Recipients

### List Recipients

```http
GET /api/v1/recipients
```

### Create Recipient

```http
POST /api/v1/recipients
```

```json
{
  "fullName": "Amara Okonkwo",
  "country": "NG",
  "currency": "NGN",
  "payoutMethod": "bank",
  "bankName": "GTBank",
  "accountNumber": "0123454521"
}
```

### Get Recipient

```http
GET /api/v1/recipients/:recipientId
```

### Update Recipient

```http
PATCH /api/v1/recipients/:recipientId
```

### Delete Recipient

```http
DELETE /api/v1/recipients/:recipientId
```

## Wallets

### Balances

```http
GET /api/v1/wallets
```

### Ledger

```http
GET /api/v1/wallets/ledger
```

### Fund Wallet

```http
POST /api/v1/wallets/fund
```

```json
{
  "currency": "USD",
  "amount": 250,
  "provider": "mock_card"
}
```

## Quotes

### Create Quote

```http
POST /api/v1/quotes
```

```json
{
  "fromCurrency": "USD",
  "toCurrency": "NGN",
  "amount": 200,
  "recipientCountry": "NG",
  "payoutMethod": "bank"
}
```

Returns FX rate, fee breakdown, recipient amount, expiry, and route comparison.

## Routing

### Compare Payment Rails

```http
POST /api/v1/routing/compare
```

```json
{
  "fromCurrency": "USD",
  "toCurrency": "NGN",
  "amount": 200,
  "recipientCountry": "NG",
  "payoutMethod": "bank"
}
```

Returns recommended route plus all compared rails.

## Transfers

### List Transfers

```http
GET /api/v1/transfers
```

### Create Transfer

```http
POST /api/v1/transfers
```

```json
{
  "quoteId": "uuid",
  "recipientId": "uuid",
  "purpose": "family_support",
  "note": "Monthly support"
}
```

### Get Transfer

```http
GET /api/v1/transfers/:transferId
```

## Compliance

### KYC Status

```http
GET /api/v1/compliance/kyc-status
```

### Screen Transfer

```http
POST /api/v1/compliance/screen-transfer
```

```json
{
  "amount": 200,
  "recipientCountry": "NG",
  "payoutMethod": "bank"
}
```

## Admin

Admin endpoints require an authenticated user with `role: admin`.

Demo admin:

```text
email: admin@railflow.com
password: Admin123!
```

### Overview

```http
GET /api/v1/admin/overview
```

### Users

```http
GET /api/v1/admin/users
```

### Transfers

```http
GET /api/v1/admin/transfers
```

## Standard Error Shape

```json
{
  "success": false,
  "error": {
    "message": "Validation error message",
    "code": "VALIDATION_ERROR"
  }
}
```
