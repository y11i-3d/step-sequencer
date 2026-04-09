"use client";

import { Leva } from "leva";

export const CustomLeva = () => (
  <Leva
    collapsed={false}
    theme={{
      sizes: {
        rootWidth: "300px",
      },
      colors: {
        elevation1: "#262626", // neutral-800
        elevation2: "#171717", // neutral-900
        elevation3: "#404040", // neutral-700
        highlight1: "#525252", // neutral-600
        highlight2: "#a3a3a3", // neutral-400
        highlight3: "#fafafa", // neutral-50
        accent1: "#1d4ed8", // blue-700
        accent2: "#2563eb", // blue-600
        accent3: "#3b82f6", // blue-500
        vivid1: "#facc15", // yellow-400
      },
    }}
  />
);
