import pool from "../config/db.js";

const ORDER_SELECT_COLUMNS = `
  id, user_id, total_price, status,
  customer_name, phone, shipping_address, city, postal_code,
  payment_method, payment_status, card_last4, order_notes, created_at
`;

export async function createOrder(req, res, next) {
  const rawItems = req.body.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return res.status(400).json({ message: "Order must contain at least one item" });
  }

  // Validate shipping & payment details
  const customerName = String(req.body.customerName || "").trim();
  const phone = String(req.body.phone || "").trim();
  const shippingAddress = String(req.body.shippingAddress || "").trim();
  const city = String(req.body.city || "").trim();
  const postalCode = String(req.body.postalCode || "").trim();
  const orderNotes = String(req.body.orderNotes || "").trim();
  const paymentMethod = String(req.body.paymentMethod || "cod").trim().toLowerCase();

  const errors = {};
  if (customerName.length < 2) {
    errors.customerName = "Full name is required (at least 2 characters)";
  }
  if (phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Please enter a valid phone number";
  }
  if (shippingAddress.length < 5) {
    errors.shippingAddress = "Please enter your delivery address";
  }
  if (city.length < 2) {
    errors.city = "City is required";
  }
  if (!["cod", "card"].includes(paymentMethod)) {
    errors.paymentMethod = "Payment method must be Cash on Delivery or Card";
  }

  let cardLast4 = null;
  let paymentStatus = "pending";

  if (paymentMethod === "card") {
    const card = req.body.cardDetails || {};
    const cardHolder = String(card.cardHolder || "").trim();
    const cardNumberDigits = String(card.cardNumber || "").replace(/\D/g, "");
    const expiry = String(card.expiry || "").trim();
    const cvvDigits = String(card.cvv || "").replace(/\D/g, "");

    if (cardHolder.length < 2) {
      errors.cardHolder = "Cardholder name is required";
    }
    if (cardNumberDigits.length < 13 || cardNumberDigits.length > 19) {
      errors.cardNumber = "Enter a valid 16-digit card number";
    }
    const expiryMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
    if (!expiryMatch) {
      errors.expiry = "Enter expiry in MM/YY format";
    }
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      errors.cvv = "Enter a valid 3 or 4 digit CVV";
    }

    if (cardNumberDigits.length >= 4) {
      cardLast4 = cardNumberDigits.slice(-4);
    }
    paymentStatus = "paid";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: "Please check your delivery and payment details",
      errors,
    });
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
      `INSERT INTO orders (
         user_id, total_price, status,
         customer_name, phone, shipping_address, city, postal_code,
         payment_method, payment_status, card_last4, order_notes
       )
       VALUES ($1, $2, 'confirmed', $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING ${ORDER_SELECT_COLUMNS}`,
      [
        req.user.id,
        totalPrice,
        customerName,
        phone,
        shippingAddress,
        city,
        postalCode,
        paymentMethod,
        paymentStatus,
        cardLast4,
        orderNotes,
      ]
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
      `SELECT ${ORDER_SELECT_COLUMNS}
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
      `SELECT ${ORDER_SELECT_COLUMNS} FROM orders WHERE id = $1`,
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

export async function cancelOrder(req, res, next) {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid order ID" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderRes = await client.query(
      `SELECT ${ORDER_SELECT_COLUMNS} FROM orders WHERE id = $1 FOR UPDATE`,
      [id]
    );

    if (orderRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orderRes.rows[0];
    if (order.user_id !== req.user.id && req.user.role !== "admin") {
      await client.query("ROLLBACK");
      return res.status(403).json({ message: "Not authorized to cancel this order" });
    }

    if (!["pending", "confirmed"].includes(order.status)) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: `Cannot cancel an order that is already ${order.status}`,
      });
    }

    const itemsRes = await client.query(
      "SELECT id, product_id, title, thumbnail, unit_price, qty FROM order_items WHERE order_id = $1",
      [order.id]
    );

    // Restore stock for each cancelled item
    for (const item of itemsRes.rows) {
      await client.query("UPDATE products SET stock = stock + $1 WHERE id = $2", [
        item.qty,
        item.product_id,
      ]);
    }

    const updatedRes = await client.query(
      `UPDATE orders
       SET status = 'cancelled',
           payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END
       WHERE id = $1
       RETURNING ${ORDER_SELECT_COLUMNS}`,
      [order.id]
    );

    await client.query("COMMIT");

    res.json({
      order: {
        ...updatedRes.rows[0],
        items: itemsRes.rows,
      },
    });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}
