// Configuration de l'application
module.exports = {
  database: {
    host: "localhost",
    port: 5432,
    name: "taskmanager_db",
    pool: {
      min: 2,
      max: 10,
    },
  },
  server: {
    port: 3000,
    host: "0.0.0.0",
    timeout: 30000,
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET || "changeme",
    jwtExpiry: "7d",
    bcryptRounds: 10,
  },
  features: {
    notifications: false,
    darkMode: false,
    analytics: false,
  },
};
