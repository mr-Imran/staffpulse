import { ObjectId } from "mongodb";

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Parses a route id; returns null when it is not a valid ObjectId. */
export function toObjectId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

/** Accepts a month as 1-12, "3", "March" or "mar"; returns 1-12 or null. */
export function parseMonth(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (Number.isInteger(n) && n >= 1 && n <= 12) return n;
  const idx = MONTHS.findIndex((m) => m.toLowerCase().startsWith(String(value).toLowerCase().slice(0, 3)));
  return idx === -1 ? null : idx + 1;
}

export function parseYear(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 2000 && n <= 2100 ? n : null;
}

export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
