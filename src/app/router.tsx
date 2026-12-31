import { createBrowserRouter } from "react-router";

import { paths } from "@/app/paths";
import { NotFoundPage } from "@/features/errors/NotFoundPage";
import { RouteErrorPage } from "@/features/errors/RouteErrorPage";
import { HomePage } from "@/features/home/HomePage";
import { RoomRoute } from "@/features/room/RoomRoute";

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: paths.home, element: <HomePage /> },
      { path: paths.roomPattern, element: <RoomRoute /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
