export const backendUrl = import.meta.env.VITE_BASE_URL;

export const configProperties = {
  appName: "Build CRM",
  supportEmail: "support@build-crm.com",
  roles: {
    admin: "ADMIN"
  }
} as const;
