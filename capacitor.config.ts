import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.sfclockin.app",
  appName: "SF Clock-In",
  webDir: "out",
  server: {
    iosScheme: "https",
  },
  plugins: {
    Camera: {
      permissionText: "SF Clock-In needs camera access to take photos of your night out",
    },
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    scheme: "SF Clock-In",
  },
};

export default config;
