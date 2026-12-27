export const env = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/geoheritage",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  smtpUrl: process.env.SMTP_URL ?? "",
  mailFrom: process.env.MAIL_FROM ?? "GeoHeritage <no-reply@geoheritage.local>",
};