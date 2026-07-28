import { FC } from "react";
import { Toaster } from "sileo";

export const ToastContainer: FC = () => (
  <Toaster
    position="bottom-right"
    options={{
      roundness: 0,
      fill: "var(--surface-2)",
      styles: {
        title: "text-[var(--text-primary)]!",
        description: "text-[var(--text-secondary)]!",
        badge: "rounded-none!",
        button: "rounded-none!",
      },
    }}
  />
);
