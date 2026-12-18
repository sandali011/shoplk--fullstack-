import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { API_BASE_URL, apiRequest } from "../api/client";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Modal from "../components/Modal";
import { StarMeter, StarRatingInput } from "../components/StarRating";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { dispatch, savePendingItem } = useCart();

  const { data: fetchedProduct, loading, error } = useFetch(`${API_BASE_URL}/api/products/${id}`);
  const [ratingOverride, setRatingOverride] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [qty, setQty] = useState(1);
  const [showAdded, setShowAdded] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReviews() {
      setReviewsLoading(true);
      try {
        const data = await apiRequest(`/api/products/${id}/reviews`, {
          signal: controller.signal,
        });
        const list = data.reviews || [];
        setReviews(list);
        if (user) {
          const existing = list.find((r) => r.user_id === user.id);
          if (existing) {
            setMyRating(existing.rating);
            setMyComment(existing.comment || "");
          }
        }
      } catch {
        // Ignore abort / transient review fetch errors
      } finally {
        if (!controller.signal.aborted) setReviewsLoading(false);
      }
    }

    loadReviews();

    return () => controller.abort();
  }, [id, user]);

  if (loading) return <p className="text-center text-gray-500 py-10">Loading...</p>;
  if (error) return <p className="text-center text-red-500 py-10">⚠️ {error}</p>;
  if (!fetchedProduct) return null;

  const product =
    ratingOverride && ratingOverride.productId === fetchedProduct.id
      ? {
          ...fetchedProduct,
          rating: ratingOverride.rating ?? fetchedProduct.rating,
          review_count: ratingOverride.review_count,
        }
      : fetchedProduct;

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.thumbnail
      ? [product.thumbnail]
      : [];

  const activeImage = gallery.includes(selectedImage)
    ? selectedImage
    : gallery[0] || product.thumbnail;

  const clampedQty = product.stock > 0 ? Math.min(qty, product.stock) : 1;
  const existingUserReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  function handleAdd() {
    const cartProduct = {
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      stock: product.stock,
    };

    if (!user) {
      savePendingItem(cartProduct, clampedQty);
      navigate("/register", {
        state: { from: "/cart", pendingProductTitle: product.title },
      });
      return;
    }

    dispatch({
      type: "ADD",
      product: cartProduct,
      qty: clampedQty,
    });
    setShowAdded(true);
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      const data = await apiRequest(`/api/products/${product.id}/reviews`, {
        method: "POST",
        token,
        body: { rating: myRating, comment: myComment },
      });

      setReviews((prev) => {
        const withoutMine = prev.filter((r) => r.id !== data.review.id && r.user_id !== user.id);
        return [data.review, ...withoutMine];
      });
      setRatingOverride({
        productId: product.id,
        rating: data.productRating,
        review_count: data.reviewCount,
      });
      setReviewSuccess(existingUserReview ? "Your review was updated!" : "Thank you for your review!");
    } catch (err) {
      setReviewError(err.message || "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    setReviewError("");
    setReviewSuccess("");
    try {
      const data = await apiRequest(`/api/products/${product.id}/reviews/${reviewId}`, {
        method: "DELETE",
        token,
      });
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setMyRating(5);
      setMyComment("");
      setRatingOverride({
        productId: product.id,
        rating: data.productRating,
        review_count: data.reviewCount,
      });
      setReviewSuccess("Your review was deleted.");
    } catch (err) {
      setReviewError(err.message || "Could not delete review");
    }
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="text-indigo-600 hover:underline cursor-pointer font-medium"
      >
        ← Go Back
      </button>

      <div className="bg-white rounded-2xl shadow p-6 grid md:grid-cols-2 gap-8">
        <div>
          <img
            src={activeImage}
            alt={product.title}
            className="w-full h-80 object-contain rounded-xl bg-gray-50 p-4"
          />

          {gallery.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl + idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-16 h-16 shrink-0 rounded-lg border-2 p-1 bg-white cursor-pointer ${
                    activeImage === imgUrl
                      ? "border-indigo-600"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm text-gray-500 capitalize">{product.category}</p>
          <h1 className="text-3xl font-bold text-gray-800">{product.title}</h1>

          <StarMeter
            value={product.rating}
            size="1.2rem"
            count={product.review_count ?? reviews.length}
          />

          <p className="text-gray-600 leading-relaxed">{product.description}</p>
          <p className="text-3xl font-bold text-indigo-600">${Number(product.price).toFixed(2)}</p>

          <p
            className={`text-sm font-semibold ${
              product.stock === 0
                ? "text-red-500"
                : product.stock <= 5
                ? "text-amber-600"
                : "text-emerald-600"
            }`}
          >
            {product.stock === 0
              ? "Out of Stock"
              : product.stock <= 5
              ? `Hurry! Only ${product.stock} left in stock`
              : `In Stock: ${product.stock} available`}
          </p>

          {product.stock > 0 && (
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 py-1.5 font-semibold text-gray-800">{clampedQty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold cursor-pointer"
          >
            {product.stock === 0
              ? "Out of Stock"
              : `Add ${clampedQty} to Cart — $${(product.price * clampedQty).toFixed(2)}`}
          </button>
        </div>
      </div>

      {/* Customer Ratings & Reviews Section */}
      <section className="bg-white rounded-2xl shadow p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Customer Reviews</h2>
          <StarMeter value={product.rating} size="1.15rem" count={reviews.length} />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-50 rounded-xl p-5">
            <h3 className="font-bold text-gray-800 mb-3">
              {existingUserReview ? "Update Your Review" : "Rate & Review This Product"}
            </h3>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
                <StarRatingInput
                  value={myRating}
                  onChange={setMyRating}
                  label="Select your star rating (1 to 5)"
                  disabled={submittingReview}
                />

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Your Review (optional)
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    maxLength={1000}
                    value={myComment}
                    onChange={(e) => setMyComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {reviewError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    ⚠️ {reviewError}
                  </p>
                )}
                {reviewSuccess && (
                  <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    ✅ {reviewSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-2.5 rounded-lg font-semibold cursor-pointer"
                >
                  {submittingReview
                    ? "Saving Review..."
                    : existingUserReview
                    ? "Update Review"
                    : "Submit Review"}
                </button>
              </form>
            ) : (
              <div className="text-sm text-gray-600 space-y-3">
                <p>Sign in to rate this product and share your review with other shoppers.</p>
                <Link
                  to="/login"
                  state={{ from: `/products/${product.id}` }}
                  className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Login to Review
                </Link>
              </div>
            )}
          </div>

          <div>
            {reviewsLoading ? (
              <p className="text-gray-500 text-sm">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-gray-500 text-sm py-4">
                No customer reviews yet. Be the first to rate this product!
              </p>
            ) : (
              <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{rev.username}</span>
                        <StarMeter value={rev.rating} size="0.9rem" showValue={false} />
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                        {user && (user.id === rev.user_id || user.role === "admin") && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="text-xs text-red-500 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-sm text-gray-600 mt-1.5 whitespace-pre-line">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal isOpen={showAdded} onClose={() => setShowAdded(false)}>
        <div className="text-center">
          <p className="text-5xl mb-3">✅</p>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Successfully Added!</h3>
          <p className="text-sm text-gray-600 mb-6">
            {clampedQty} × <span className="font-semibold text-gray-800">&quot;{product.title}&quot;</span>{" "}
            added to your cart.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
            >
              Keep Shopping
            </button>
            <Link
              to="/cart"
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-center"
            >
              Go to Cart
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductDetails;
