import bcrypt from "bcryptjs";

import { pool, withTransaction } from "../config/db.js";
import { logger } from "../utils/logger.js";

const demoUser = {
  fullName: "James Davidson",
  email: "james@example.com",
  password: "Password123!",
  phone: "+14155550142",
  country: "US",
};

const demoAdmin = {
  fullName: "RailFlow Admin",
  email: "admin@railflow.com",
  password: "Admin123!",
  phone: "+10000000000",
  country: "US",
};

const run = async () => {
  await withTransaction(async (client) => {
    const passwordHash = await bcrypt.hash(demoUser.password, 10);
    const adminPasswordHash = await bcrypt.hash(demoAdmin.password, 10);

    const userResult = await client.query(
      `
        INSERT INTO users (full_name, email, password_hash, phone, country, kyc_status, daily_limit)
        VALUES ($1, $2, $3, $4, $5, 'verified', 50000.00)
        ON CONFLICT (email) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          phone = EXCLUDED.phone,
          country = EXCLUDED.country,
          kyc_status = EXCLUDED.kyc_status,
          daily_limit = EXCLUDED.daily_limit,
          updated_at = NOW()
        RETURNING id
      `,
      [demoUser.fullName, demoUser.email, passwordHash, demoUser.phone, demoUser.country],
    );

    const userId = userResult.rows[0].id;

    await client.query(
      `
        INSERT INTO kyc_profiles (
          user_id,
          level,
          status,
          government_id_status,
          proof_of_address_status,
          selfie_status,
          source_of_funds_status,
          reviewed_at
        )
        VALUES ($1, 2, 'verified', 'verified', 'verified', 'verified', 'pending', NOW())
        ON CONFLICT (user_id) DO UPDATE SET
          level = EXCLUDED.level,
          status = EXCLUDED.status,
          government_id_status = EXCLUDED.government_id_status,
          proof_of_address_status = EXCLUDED.proof_of_address_status,
          selfie_status = EXCLUDED.selfie_status,
          source_of_funds_status = EXCLUDED.source_of_funds_status,
          reviewed_at = EXCLUDED.reviewed_at,
          updated_at = NOW()
      `,
      [userId],
    );

    const wallets = [
      ["USD", 5000],
      ["GBP", 1500],
      ["USDC", 2500],
    ];

    for (const [currency, balance] of wallets) {
      await client.query(
        `
          INSERT INTO wallets (user_id, currency, available_balance)
          VALUES ($1, $2, $3)
          ON CONFLICT (user_id, currency) DO UPDATE SET
            available_balance = EXCLUDED.available_balance,
            updated_at = NOW()
        `,
        [userId, currency, balance],
      );
    }

    await client.query(
      `
        INSERT INTO recipients (
          user_id,
          full_name,
          country,
          currency,
          payout_method,
          bank_name,
          account_number_last4
        )
        VALUES ($1, 'Amara Okonkwo', 'NG', 'NGN', 'bank', 'GTBank', '4521')
        ON CONFLICT DO NOTHING
      `,
      [userId],
    );

    await client.query(
      `
        INSERT INTO users (full_name, email, password_hash, phone, country, role, kyc_status, daily_limit)
        VALUES ($1, $2, $3, $4, $5, 'admin', 'verified', 1000000.00)
        ON CONFLICT (email) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          phone = EXCLUDED.phone,
          country = EXCLUDED.country,
          role = EXCLUDED.role,
          kyc_status = EXCLUDED.kyc_status,
          daily_limit = EXCLUDED.daily_limit,
          updated_at = NOW()
      `,
      [demoAdmin.fullName, demoAdmin.email, adminPasswordHash, demoAdmin.phone, demoAdmin.country],
    );
  });

  logger.info("Database seed complete");
};

run()
  .catch((error) => {
    logger.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
