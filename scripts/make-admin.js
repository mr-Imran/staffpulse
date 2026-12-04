/**
 * Promotes an existing user to admin. Admin can't be picked at sign-up,
 * so the first admin is created from the command line:
 *
 *   npm run make-admin -- admin@example.com
 */
import "dotenv/config";
import { getDb } from "../src/db.js";

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- <email>");
  process.exit(1);
}

try {
  const db = await getDb();
  const result = await db
    .collection("users")
    .updateOne({ email }, { $set: { role: "admin", isVerified: true, isFired: false } });
  if (!result.matchedCount) {
    console.error(`No user with email ${email}. Register that account first.`);
    process.exit(1);
  }
  console.log(`${email} is now an admin.`);
  process.exit(0);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
