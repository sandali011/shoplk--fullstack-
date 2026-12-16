import pool from "../config/db.js";

async function seedProducts() {
  const client = await pool.connect();

  try {
    console.log("Fetching sample products from DummyJSON...");
    const res = await fetch("https://dummyjson.com/products?limit=100");
    if (!res.ok) {
      throw new Error(`DummyJSON request failed with status ${res.status}`);
    }

    const { products } = await res.json();
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("No products returned from DummyJSON.");
    }

    const existing = await client.query("SELECT COUNT(*)::int AS count FROM products");
    if (existing.rows[0].count > 0) {
      console.log(`ℹ️ Products table already has ${existing.rows[0].count} rows. Skipping seed.`);
      return;
    }

    await client.query("BEGIN");

    for (const p of products) {
      await client.query(
        `INSERT INTO products (title, description, category, price, rating, stock, thumbnail, images)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          p.title,
          p.description ?? "",
          p.category ?? "general",
          p.price ?? 0,
          Math.min(5, Math.max(0, Number(p.rating ?? 0))),
          Math.max(0, Number(p.stock ?? 0)),
          p.thumbnail ?? "",
          Array.isArray(p.images) ? p.images : [],
        ]
      );
    }

    await client.query("COMMIT");
    console.log(`✅ Seeded ${products.length} products into PostgreSQL.`);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("❌ Failed to seed products:", err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedProducts();
