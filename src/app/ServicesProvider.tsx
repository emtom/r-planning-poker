import { useState, type ReactNode } from "react";

import { createAppServices } from "@/app/composition-root";
import { ServicesContext } from "@/app/services-context";

/** Creates the app services once and provides them to the tree. */
export function ServicesProvider({ children }: { children: ReactNode }) {
  const [services] = useState(createAppServices);
  return <ServicesContext value={services}>{children}</ServicesContext>;
}
