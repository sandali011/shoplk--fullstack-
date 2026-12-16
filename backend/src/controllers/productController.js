import pool from "../config/db.js";

export async function getProducts(req, res, next) {
  try {
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();
    const sort = String(req.query.sort || "default").trim();
    const inStockOnly = req.query.inStock === "true";
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(p.title ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
    }

    if (category && category !== "all") {
      params.push(category);
      conditions.push(`LOWER(p.category) = LOWER($${params.length})`);
    }

    if (inStockOnly) {
      conditions.push("p.stock > 0");
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderBy = "ORDER BY p.id ASC";
    if (sort === "low") orderBy = "ORDER BY p.price ASC, p.id ASC";
    else if (sort === "high") orderBy = "ORDER BY p.price DESC, p.id ASC";
    else if (sort === "rating") orderBy = "ORDER BY p.rating DESC, p.id ASC";

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM products p ${whereClause}`,
      params
    );

    const dataParams = [...params, limit, offset];
    const productsResult = await pool.query(
      `SELECT p.id, p.title, p.description, p.category, p.price, p.rating, p.stock,
              p.thumbnail, p.images, p.created_at,
              (SELECT COUNT(*)::int FROM reviews r WHERE r.product_id = p.id) AS review_count
       FROM products p
       ${whereClause}
       ${orderBy}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    res.json({
      products: productsResult.rows,
      total: countResult.rows[0].total,
      limit,
      offset,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCategories(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT DISTINCT category FROM products ORDER BY category ASC"
    );
    res.json({ categories: result.rows.map((row) => row.category) });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = await pool.query(
      `SELECT p.id, p.title, p.description, p.category, p.price, p.rating, p.stock,
              p.thumbnail, p.images, p.created_at,
              (SELECT COUNT(*)::int FROM reviews r WHERE r.product_id = p.id) AS review_count
       FROM products p
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      title,
      description = "",
      category,
      price,
      rating = 0,
      stock = 0,
      thumbnail = "",
      images = [],
    } = req.body;

    if (!title || !category || price === undefined || Number(price) < 0) {
      return res.status(400).json({ message: "Title, category, and a valid price are required" });
    }

    const result = await pool.query(
      `INSERT INTO products (title, description, category, price, rating, stock, thumbnail, images)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        String(title).trim(),
        String(description),
        String(category).trim(),
        Number(price),
        Math.min(5, Math.max(0, Number(rating))),
        Math.max(0, parseInt(stock, 10) || 0),
        String(thumbnail),
        Array.isArray(images) ? images : [],
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const existing = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const current = existing.rows[0];
    const updated = {
      title: req.body.title !== undefined ? String(req.body.title).trim() : current.title,
      description: req.body.description !== undefined ? String(req.body.description) : current.description,
      category: req.body.category !== undefined ? String(req.body.category).trim() : current.category,
      price: req.body.price !== undefined ? Number(req.body.price) : current.price,
      rating: req.body.rating !== undefined ? Number(req.body.rating) : current.rating,
      stock: req.body.stock !== undefined ? parseInt(req.body.stock, 10) : current.stock,
      thumbnail: req.body.thumbnail !== undefined ? String(req.body.thumbnail) : current.thumbnail,
      images: Array.isArray(req.body.images) ? req.body.images : current.images,
    };

    const result = await pool.query(
      `UPDATE products
       SET title = $1, description = $2, category = $3, price = $4,
           rating = $5, stock = $6, thumbnail = $7, images = $8
       WHERE id = $9
       RETURNING *`,
      [
        updated.title,
        updated.description,
        updated.category,
        updated.price,
        updated.rating,
        updated.stock,
        updated.thumbnail,
        updated.images,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully", id });
  } catch (err) {
    next(err);
  }
}
