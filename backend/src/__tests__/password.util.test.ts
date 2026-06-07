import { isStrongPassword, hashPassword, verifyPassword } from "../utils/password.util";

describe("password utils", () => {
  // Password must meet signup rule
  it("accepts a strong password", () => {
    expect(isStrongPassword("Secure@1")).toBe(true);
  });

  // Weak password should be rejected at signup
  it("rejects a password with no uppercase letter", () => {
    expect(isStrongPassword("nouppercase@1")).toBe(false);
  });

  // Correct password should verify after hashing
  it("verifies the correct password against its hash", async () => {
    const hash = await hashPassword("MySecret@1");
    expect(await verifyPassword("MySecret@1", hash)).toBe(true);
  });

  // Wrong password should fail verification
  it("rejects a wrong password against a hash", async () => {
    const hash = await hashPassword("MySecret@1");
    expect(await verifyPassword("WrongPass@1", hash)).toBe(false);
  });
});
