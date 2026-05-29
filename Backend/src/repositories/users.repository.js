import { v4 as uuid } from "uuid";

import { query } from "../config/db.js";
import { memoryStore, timestamps, touch } from "../db/memoryStore.js";
import { useDatabase, userFromRow } from "./repository.helpers.js";

const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

export const usersRepository = {
  publicUser,

  async list() {
    if (useDatabase) {
      const result = await query("SELECT * FROM users ORDER BY created_at DESC");
      return result.rows.map(userFromRow);
    }

    return [...memoryStore.users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async create(data) {
    if (useDatabase) {
      const result = await query(
        `
          INSERT INTO users (full_name, email, password_hash, phone, country)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `,
        [data.fullName, data.email, data.passwordHash, data.phone, data.country],
      );

      return userFromRow(result.rows[0]);
    }

    const user = {
      id: uuid(),
      role: "user",
      status: "active",
      kycStatus: "pending",
      dailyLimit: 1000,
      ...data,
      ...timestamps(),
    };

    memoryStore.users.push(user);
    return user;
  },

  async findById(id) {
    if (useDatabase) {
      const result = await query("SELECT * FROM users WHERE id = $1 LIMIT 1", [id]);
      return userFromRow(result.rows[0]);
    }

    return memoryStore.users.find((user) => user.id === id) || null;
  },

  async findByEmail(email) {
    if (useDatabase) {
      const result = await query("SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1", [email]);
      return userFromRow(result.rows[0]);
    }

    return memoryStore.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async update(id, data) {
    if (useDatabase) {
      const fieldMap = {
        fullName: "full_name",
        phone: "phone",
        country: "country",
        kycStatus: "kyc_status",
        dailyLimit: "daily_limit",
        status: "status",
      };
      const entries = Object.entries(data).filter(([key]) => fieldMap[key]);

      if (entries.length === 0) return this.findById(id);

      const assignments = entries.map(([key], index) => `${fieldMap[key]} = $${index + 2}`);
      const values = entries.map(([, value]) => value);
      const result = await query(
        `
          UPDATE users
          SET ${assignments.join(", ")}, updated_at = NOW()
          WHERE id = $1
          RETURNING *
        `,
        [id, ...values],
      );

      return userFromRow(result.rows[0]);
    }

    const user = await this.findById(id);
    if (!user) return null;

    Object.assign(user, data);
    return touch(user);
  },
};
