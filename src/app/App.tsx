import { RouterProvider } from "react-router/dom";

import { router } from "@/app/router";
import { ServicesProvider } from "@/app/ServicesProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export function App() {
  return (
    <ThemeProvider>
      <ServicesProvider>
        <RouterProvider router={router} />
      </ServicesProvider>
    </ThemeProvider>
  );
}
