
// Allowed frontend websites
const allowedOrigins = [
  "http://localhost:5173",
  "https://bucolic-scone-e89d31.netlify.app",
  "https://sandy-coder22.github.io"
];

if (process.env.CLIENT_ORIGIN) {
  const clientOrigin = process.env.CLIENT_ORIGIN.replace(/\/$/, "");

  if (!allowedOrigins.includes(clientOrigin)) {
    allowedOrigins.push(clientOrigin);
  }
}
