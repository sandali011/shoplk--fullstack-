import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.warn("⚠️  WARNING: JWT_SECRET is not set in environment variables.");
}

if (!process.env.DATABASE_URL) {
  console.warn("⚠️  WARNING: DATABASE_URL is not set in environment variables.");
}

app.listen(PORT, () => {
  console.log(`🚀 ShopLK Backend running on http://localhost:${PORT}`);
});
