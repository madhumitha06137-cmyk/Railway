import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { TrainFront } from "lucide-react";
function SafeImage({ src, alt, className = "", fallbackLabel }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        role: "img",
        "aria-label": alt,
        className: `flex flex-col items-center justify-center bg-gradient-to-br from-[#102A43] via-[#1B3A5C] to-[#2563EB]/70 text-white/90 ${className}`,
        children: [
          /* @__PURE__ */ jsx(TrainFront, { className: "h-9 w-9 opacity-80" }),
          fallbackLabel && /* @__PURE__ */ jsx("span", { className: "mt-2 px-4 text-center text-xs font-medium tracking-wide text-white/80", children: fallbackLabel })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "img",
    {
      src,
      alt,
      referrerPolicy: "no-referrer",
      onError: () => setFailed(true),
      className
    }
  );
}
export {
  SafeImage
};
