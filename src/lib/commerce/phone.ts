import { parsePhoneNumberFromString } from "libphonenumber-js";

/** Normalize Moroccan (or +212) phone numbers. Returns E.164 or null. */
export function normalizeMoroccanPhone(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const candidates = [trimmed];
  // Local 0X… → try as MA
  if (/^0[5-7]\d{8}$/.test(trimmed.replace(/[\s.-]/g, ""))) {
    candidates.push(trimmed.replace(/[\s.-]/g, ""));
  }

  for (const candidate of candidates) {
    const parsed =
      parsePhoneNumberFromString(candidate, "MA") ??
      parsePhoneNumberFromString(candidate);
    if (parsed && parsed.isValid()) {
      const region = parsed.country;
      if (region === "MA" || parsed.countryCallingCode === "212") {
        return parsed.format("E.164");
      }
    }
  }
  return null;
}
