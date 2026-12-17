function AuthLayout({ badge, heading, subheading, title, subtitle, children, footer }) {
  return (
    <div className="relative max-w-5xl mx-auto my-2 sm:my-6 rounded-3xl overflow-hidden shadow-2xl border border-indigo-950/30 bg-[#0F172A]">
      {/* Full-bleed unique lifestyle background image (perfume & watch) */}
      <img
        src="/auth-backdrop.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-left"
      />

      {/* Deep Midnight-Indigo atmospheric scrim matching ShopLK palette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/90 via-[#1E1B4B]/75 to-[#0F172A]/60"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-4 sm:p-8 lg:p-10 min-h-[34rem]">
        {/* Left Atmospheric Typography (placed second on mobile so form stays above mobile keyboard) */}
        <div className="order-2 lg:order-1 lg:col-span-6 text-white flex flex-col justify-between lg:min-h-[28rem] py-2 lg:pr-4 text-center lg:text-left">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-indigo-100 mb-6">
              <span>🛍️</span>
              <span>ShopLK &bull; {badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-white">
              {heading}
            </h2>

            <p className="mt-4 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-md mx-auto lg:mx-0">
              {subheading}
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-white/15 flex flex-wrap justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-medium text-indigo-200">
            <span>✓ 100+ Curated Items</span>
            <span>✓ Live Stock</span>
            <span>✓ COD &amp; Card Checkout</span>
          </div>
        </div>

        {/* Right Floating Frosted Form Card */}
        <div className="order-1 lg:order-2 lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/60 p-6 sm:p-8">
            <div className="mb-6 text-center">
              <h1 className="text-2xl sm:text-[1.7rem] font-extrabold text-gray-900 tracking-tight">
                {title}
              </h1>
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            </div>

            {children}

            {footer && (
              <div className="mt-6 pt-5 border-t border-gray-200/70 text-center">{footer}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
