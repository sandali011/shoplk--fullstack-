import { useId, useRef } from "react";

export function StarMeter({ value = 0, max = 5, size = "1.1rem", count = null, showValue = true }) {
  const labelId = useId();
  const numericValue = Math.min(max, Math.max(0, Number(value) || 0));
  const formatted = numericValue.toFixed(numericValue % 1 === 0 ? 0 : 1);

  return (
    <div className="inline-flex items-center gap-1.5">
      <meter
        className="rating"
        min={0}
        max={max}
        value={numericValue}
        aria-labelledby={labelId}
        aria-valuetext={`${formatted} out of ${max} stars`}
        style={{
          "--star-size": size,
          "--max": max,
          "--control-value": numericValue,
        }}
      >
        {formatted} out of {max}
      </meter>
      <span id={labelId} className="text-xs text-stone-600 font-medium">
        {showValue && <span>{formatted}</span>}
        {count !== null && count !== undefined && (
          <span className="text-stone-400 ml-1">
            ({count} {count === 1 ? "review" : "reviews"})
          </span>
        )}
      </span>
    </div>
  );
}

export function StarRatingInput({
  id,
  value,
  onChange,
  label = "Your Rating",
  min = 1,
  max = 5,
  step = 1,
  disabled = false,
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const inputRef = useRef(null);

  function handlePointerMove(event) {
    const el = inputRef.current;
    if (!el || event.pointerType === "touch" || el.disabled) return;
    const { left, right, width } = el.getBoundingClientRect();
    const x =
      getComputedStyle(el).direction === "rtl"
        ? right - event.clientX
        : event.clientX - left;
    el.style.setProperty("--pointer-x", String(Math.min(1, Math.max(0, x / width))));
  }

  function clearPreview() {
    inputRef.current?.style.removeProperty("--pointer-x");
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-xs uppercase tracking-[0.12em] font-medium text-stone-700">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          id={inputId}
          type="range"
          className="rating"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={`${value} out of ${max} stars`}
          style={{
            "--min": min,
            "--max": max,
            "--step": step,
            "--control-value": value,
          }}
          onChange={(e) => {
            clearPreview();
            onChange(Number(e.target.value));
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={clearPreview}
          onPointerCancel={clearPreview}
          onBlur={clearPreview}
        />
        <output htmlFor={inputId} aria-hidden="true" className="text-sm font-semibold text-stone-800">
          {value} / {max}
        </output>
      </div>
    </div>
  );
}
