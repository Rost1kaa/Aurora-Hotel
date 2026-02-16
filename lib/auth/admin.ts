import bcrypt from "bcrypt";

const DEFAULT_ADMIN_HASH = "$2b$10$b3U3MYAunLJuyj43Nvbppuu4StL6pIVs5/um3NLeOzdwgv.SrscNe";
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export function getAdminUsername() {
  return process.env.ADMIN_USERNAME ?? "admin";
}

export function getAdminHash() {
  return process.env.ADMIN_PASSWORD_HASH ?? DEFAULT_ADMIN_HASH;
}

export async function verifyAdminCredentials(username: string, password: string) {
  if (username !== getAdminUsername()) {
    return false;
  }

  const hash = getAdminHash();

  if (!BCRYPT_HASH_PATTERN.test(hash)) {
    console.error(
      "Invalid ADMIN_PASSWORD_HASH format. In .env, escape '$' as '\\$' (example: \\$2b\\$10\\$...).",
    );
    return false;
  }

  return bcrypt.compare(password, hash);
}

