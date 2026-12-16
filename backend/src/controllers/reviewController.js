import pool from "../config/db.js";

export async function getProductReviews(req, res, next) {
  try {
    const productId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = await pool.query(
      `SELECT r.id, r.product_id, r.user_id, u.username, r.rating, r.comment, r.created_at
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [productId]
    );

    const reviews = result.rows;
    const count = reviews.length;
    const averageRating =
      count > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / count).toFixed(2))
        : null;

    res.json({ reviews, count, averageRating });
  } catch (err) {
    next(err);
  }
}

export async function upsertProductReview(req, res, next) {
  const productId = Number.parseInt(req.params.id, 10);
  const rating = Number.parseInt(req.body.rating, 10);
  const comment = String(req.body.comment || "").trim();

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be an integer between 1 and 5" });
  }
  if (comment.length > 1000) {
    return res.status(400).json({ message: "Review comment must be 1000 characters or fewer" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const prodCheck = await client.query("SELECT id FROM products WHERE id = $1", [productId]);
    if (prodCheck.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Product not found" });
    }

    const upsertRes = await client.query(
      `INSERT INTO reviews (product_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (product_id, user_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = NOW()
       RETURNING id, product_id, user_id, rating, comment, created_at`,
      [productId, req.user.id, rating, comment]
    );

    const statsRes = await client.query(
      `SELECT COUNT(*)::int AS review_count,
              ROUND(AVG(rating)::numeric, 2) AS avg_rating
       FROM reviews
       WHERE product_id = $1`,
      [productId]
    );

    const avgRating = Number(statsRes.rows[0].avg_rating || rating);
    const reviewCount = statsRes.rows[0].review_count;

    await client.query("UPDATE products SET rating = $1 WHERE id = $2", [avgRating, productId]);

    await client.query("COMMIT");

    res.status(201).json({
      review: {
        ...upsertRes.rows[0],
        username: req.user.username,
      },
      productRating: avgRating,
      reviewCount,
    });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}

export async function deleteProductReview(req, res, next) {
  const productId = Number.parseInt(req.params.id, 10);
  const reviewId = Number.parseInt(req.params.reviewId, 10);

  if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(reviewId) || reviewId <= 0) {
    return res.status(400).json({ message: "Invalid product or review ID" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existingRes = await client.query(
      "SELECT id, user_id FROM reviews WHERE id = $1 AND product_id = $2",
      [reviewId, productId]
    );

    if (existingRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Review not found" });
    }

    const review = existingRes.rows[0];
    if (review.user_id !== req.user.id && req.user.role !== "admin") {
      await client.query("ROLLBACK");
      return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    await client.query("DELETE FROM reviews WHERE id = $1", [reviewId]);

    const statsRes = await client.query(
      `SELECT COUNT(*)::int AS review_count,
              COALESCE(ROUND(AVG(rating)::numeric, 2), 0) AS avg_rating
       FROM reviews
       WHERE product_id = $1`,
      [productId]
    );

    const avgRating = Number(statsRes.rows[0].avg_rating);
    const reviewCount = statsRes.rows[0].review_count;

    if (reviewCount > 0) {
      await client.query("UPDATE products SET rating = $1 WHERE id = $2", [avgRating, productId]);
    }

    await client.query("COMMIT");

    res.json({
      message: "Review deleted",
      productRating: reviewCount > 0 ? avgRating : null,
      reviewCount,
    });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}
