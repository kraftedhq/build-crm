export const backendUrl = import.meta.env.VITE_BASE_URL;

export const configProperties = {
  appName: "Build CRM",
  version: import.meta.env.APP_VERSION || "Development",
  logo: {
    src: "/dummy-logo.svg",
    alt: "Build CRM logo"
  },
  supportEmail: "support@build-crm.com",
  currency: {
    locale: "en-GB",
    code: "GBP"
  },
  roles: {
    admin: "ADMIN"
  }
} as const;
