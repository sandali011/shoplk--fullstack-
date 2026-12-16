import { Router } from "express";
import {
  getProducts,
  getCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import {
  getProductReviews,
  upsertProductReview,
  deleteProductReview,
} from "../controllers/reviewController.js";
import { authenticate, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getProducts);
router.get("/categories", getCategories);
router.get("/:id", getProductById);

// Product reviews endpoints
router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", authenticate, upsertProductReview);
router.delete("/:id/reviews/:reviewId", authenticate, deleteProductReview);

// Admin product management endpoints
router.post("/", authenticate, requireAdmin, createProduct);
router.put("/:id", authenticate, requireAdmin, updateProduct);
router.delete("/:id", authenticate, requireAdmin, deleteProduct);

export default router;
