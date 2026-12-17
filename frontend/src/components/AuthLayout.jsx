function AuthLayout({ badge, heading, subheading, title, subtitle, children, footer }) {
  return (
    <div className="max-w-4xl mx-auto my-4 sm:my-8 bg-white rounded-3xl shadow-xl border border-gray-100 p-3 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Left Visual Brand Panel (placed second on mobile so form & submit stay above keyboard) */}
        <div className="order-2 md:order-1 md:col-span-5 relative rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] text-white p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-indigo-500/25 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-amber-400/15 blur-3xl pointer-events-none"
          />

          <div className="relative z-10 space-y-3">
            <span className="inline-block bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
              {badge}
            </span>
            <h2 className="text-2xl sm:text-[1.65rem] font-extrabold leading-snug tracking-tight">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{subheading}</p>
          </div>

          <div className="relative z-10 mt-6 space-y-4">
            <div className="rounded-xl overflow-hidden border border-white/15 bg-slate-900/60 aspect-[16/10] shadow-lg">
              <img
                src="/hero-shopper.jpg"
                alt="ShopLK stylish shopper holding shopping bags"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-indigo-200">
              <span>✓ Live Stock</span>
              <span>✓ COD &amp; Card</span>
              <span>✓ Order Tracking</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="order-1 md:order-2 md:col-span-7 flex flex-col justify-center px-3 py-4 sm:px-8 sm:py-6">
          <div className="mb-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold text-base mb-3">
              <span className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-sm">
                🛍️
              </span>
              <span>ShopLK</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-6 pt-5 border-t border-gray-100 text-center">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
