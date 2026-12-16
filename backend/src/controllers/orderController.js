import pool from "../config/db.js";

export async function createOrder(req, res, next) {
  const rawItems = req.body.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return res.status(400).json({ message: "Order must contain at least one item" });
  }

  // Merge duplicate product IDs in the request and validate quantities
  const qtyByProductId = new Map();
  for (const item of rawItems) {
    const productId = Number.parseInt(item.productId ?? item.id, 10);
    const qty = Number.parseInt(item.qty, 10);

    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(qty) || qty <= 0) {
      return res.status(400).json({ message: "Each item must have a valid productId and positive qty" });
    }

    qtyByProductId.set(productId, (qtyByProductId.get(productId) || 0) + qty);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const verifiedItems = [];
    let totalPrice = 0;

    // Sort product IDs to prevent deadlocks when locking rows concurrently
    const sortedIds = [...qtyByProductId.keys()].sort((a, b) => a - b);

    for (const productId of sortedIds) {
      const requestedQty = qtyByProductId.get(productId);

      // Lock row for update so two concurrent checkouts cannot oversell stock
      const productRes = await client.query(
        "SELECT id, title, price, stock, thumbnail FROM products WHERE id = $1 FOR UPDATE",
        [productId]
      );

      if (productRes.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: `Product #${productId} not found` });
      }

      const product = productRes.rows[0];
      if (product.stock < requestedQty) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message:
            product.stock === 0
              ? `"${product.title}" is currently out of stock`
              : `Only ${product.stock} left in stock for "${product.title}"`,
        });
      }

      await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
        requestedQty,
        product.id,
      ]);

      const lineTotal = Number(product.price) * requestedQty;
      totalPrice += lineTotal;

      verifiedItems.push({
        productId: product.id,
        title: product.title,
        thumbnail: product.thumbnail,
        unitPrice: Number(product.price),
        qty: requestedQty,
      });
    }

    totalPrice = Number(totalPrice.toFixed(2));

    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total_price, status)
       VALUES ($1, $2, 'confirmed')
       RETURNING id, user_id, total_price, status, created_at`,
      [req.user.id, totalPrice]
    );

    const order = orderRes.rows[0];
    const savedItems = [];

    for (const item of verifiedItems) {
      const itemRes = await client.query(
        `INSERT INTO order_items (order_id, product_id, title, thumbnail, unit_price, qty)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, product_id, title, thumbnail, unit_price, qty`,
        [order.id, item.productId, item.title, item.thumbnail, item.unitPrice, item.qty]
      );
      savedItems.push(itemRes.rows[0]);
    }

    await client.query("COMMIT");

    res.status(201).json({
      order: {
        ...order,
        items: savedItems,
      },
    });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const ordersRes = await pool.query(
      `SELECT id, user_id, total_price, status, created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    const orders = ordersRes.rows;
    if (orders.length === 0) {
      return res.json({ orders: [] });
    }

    const orderIds = orders.map((o) => o.id);
    const itemsRes = await pool.query(
      `SELECT id, order_id, product_id, title, thumbnail, unit_price, qty
       FROM order_items
       WHERE order_id = ANY($1::int[])
       ORDER BY id ASC`,
      [orderIds]
    );

    const itemsByOrderId = new Map();
    for (const item of itemsRes.rows) {
      if (!itemsByOrderId.has(item.order_id)) {
        itemsByOrderId.set(item.order_id, []);
      }
      itemsByOrderId.get(item.order_id).push(item);
    }

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsByOrderId.get(order.id) || [],
    }));

    res.json({ orders: ordersWithItems });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const orderRes = await pool.query(
      "SELECT id, user_id, total_price, status, created_at FROM orders WHERE id = $1",
      [id]
    );

    if (orderRes.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orderRes.rows[0];
    if (order.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }

    const itemsRes = await pool.query(
      `SELECT id, product_id, title, thumbnail, unit_price, qty
       FROM order_items
       WHERE order_id = $1
       ORDER BY id ASC`,
      [order.id]
    );

    res.json({
      order: {
        ...order,
        items: itemsRes.rows,
      },
    });
  } catch (err) {
    next(err);
  }
}
