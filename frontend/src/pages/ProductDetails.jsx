import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { API_BASE_URL, apiRequest } from "../api/client";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import Modal from "../components/Modal";
import { StarMeter, StarRatingInput } from "../components/StarRating";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { dispatch } = useCart();
  const { formatPrice } = useCurrency();

  const { data: fetchedProduct, loading, error } = useFetch(`${API_BASE_URL}/api/products/${id}`);
  const [ratingOverride, setRatingOverride] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [qty, setQty] = useState(1);
  const [showAdded, setShowAdded] = useState(false);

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

  if (loading) {
    return (
      <p className="text-center text-stone-500 py-16 text-xs uppercase tracking-[0.14em]">
        Loading product...
      </p>
    );
  }
  if (error) return <p className="text-center text-red-600 py-10">⚠️ {error}</p>;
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
    dispatch({
      type: "ADD",
      product: {
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        stock: product.stock,
      },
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
        className="text-xs uppercase tracking-[0.14em] text-stone-600 hover:text-stone-900 cursor-pointer font-medium"
      >
        ← Go Back
      </button>

      <div className="bg-white border border-stone-200 p-6 sm:p-8 grid md:grid-cols-2 gap-8">
        <div>
          <div className="bg-[#F6F5F1] p-6">
            <img
              src={activeImage}
              alt={product.title}
              className="w-full h-80 object-contain"
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl + idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-16 h-16 shrink-0 border p-1 bg-white cursor-pointer ${
                    activeImage === imgUrl
                      ? "border-stone-900 border-2"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-stone-500 font-medium">
            {product.category.replace(/-/g, " ")}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
            {product.title}
          </h1>

          <StarMeter
            value={product.rating}
            size="1.15rem"
            count={product.review_count ?? reviews.length}
          />

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed pt-1">
            {product.description}
          </p>

          <p className="text-2xl font-semibold text-stone-900 pt-1">
            {formatPrice(product.price)}
          </p>

          <p
            className={`text-xs uppercase tracking-[0.12em] font-semibold ${
              product.stock === 0
                ? "text-red-600"
                : product.stock <= 5
                ? "text-amber-700"
                : "text-emerald-700"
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
              <span className="text-xs uppercase tracking-[0.12em] font-medium text-stone-600">
                Quantity:
              </span>
              <div className="inline-flex items-center border border-stone-300 overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-1.5 hover:bg-stone-100 font-semibold cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 py-1.5 font-semibold text-stone-900 border-x border-stone-200">
                  {clampedQty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3.5 py-1.5 hover:bg-stone-100 font-semibold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="mt-4 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white py-3.5 text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer transition-colors"
          >
            {product.stock === 0
              ? "Sold Out"
              : `Add ${clampedQty} to Bag — ${formatPrice(product.price * clampedQty)}`}
          </button>
        </div>
      </div>

      {/* Customer Ratings & Reviews Section */}
      <section className="bg-white border border-stone-200 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-200 mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-900">
            Customer Reviews
          </h2>
          <StarMeter value={product.rating} size="1.1rem" count={reviews.length} />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#FAF9F6] border border-stone-200 p-5">
            <h3 className="text-sm uppercase tracking-[0.12em] font-semibold text-stone-900 mb-4">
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
                    className="block text-xs uppercase tracking-[0.12em] font-medium text-stone-700 mb-1.5"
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
                    className="w-full border border-stone-300 px-3 py-2 bg-white text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>

                {reviewError && (
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    ⚠️ {reviewError}
                  </p>
                )}
                {reviewSuccess && (
                  <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2">
                    ✅ {reviewSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white py-3 text-xs uppercase tracking-[0.14em] font-semibold cursor-pointer"
                >
                  {submittingReview
                    ? "Saving Review..."
                    : existingUserReview
                    ? "Update Review"
                    : "Submit Review"}
                </button>
              </form>
            ) : (
              <div className="text-sm text-stone-600 space-y-4">
                <p>Sign in to rate this product and share your review with other shoppers.</p>
                <Link
                  to="/login"
                  state={{ from: `/products/${product.id}` }}
                  className="inline-block bg-stone-900 hover:bg-stone-800 text-white px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold"
                >
                  Login to Review
                </Link>
              </div>
            )}
          </div>

          <div>
            {reviewsLoading ? (
              <p className="text-stone-500 text-sm">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-stone-500 text-sm py-4">
                No customer reviews yet. Be the first to rate this product!
              </p>
            ) : (
              <div className="divide-y divide-stone-200 max-h-96 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-stone-900 text-sm">{rev.username}</span>
                        <StarMeter value={rev.rating} size="0.85rem" showValue={false} />
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-stone-400">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                        {user && (user.id === rev.user_id || user.role === "admin") && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-sm text-stone-600 mt-1.5 whitespace-pre-line">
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
          <p className="text-xs uppercase tracking-[0.18em] text-stone-500 mb-2">Added to Bag</p>
          <h3 className="text-xl font-semibold text-stone-900 mb-2">Ready in Your Bag</h3>
          <p className="text-sm text-stone-600 mb-6">
            {clampedQty} &times; <span className="font-semibold text-stone-900">&quot;{product.title}&quot;</span>{" "}
            added to your bag.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2.5 border border-stone-300 hover:border-stone-900 text-stone-800 text-xs uppercase tracking-[0.12em] font-semibold cursor-pointer"
            >
              Keep Shopping
            </button>
            <Link
              to="/cart"
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.12em] font-semibold text-center"
            >
              Go to Bag
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductDetails;
