export const backendUrl = import.meta.env.VITE_BASE_URL;

export const configProperties = {
  appName: "Build CRM",
  logo: {
    src: "/dummy-logo.svg",
    alt: "Build CRM logo"
  },
  supportEmail: "support@build-crm.com",
  roles: {
    admin: "ADMIN"
  }
} as const;
