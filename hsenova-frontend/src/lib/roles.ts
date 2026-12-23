/** Page d'accueil de chaque rôle après connexion */
export const ROLE_HOME: Record<string, string> = {
  "Super admin": "/super-admin",
  "Company admin": "/company-admin",
  "HSE manager": "/manager",
  "Employee": "/employee",
};

export function homeForRole(role: string) {
  return ROLE_HOME[role] ?? "/";
}
