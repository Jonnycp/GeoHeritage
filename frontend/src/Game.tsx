import { RouterProvider } from "react-router";
import { router } from "./router";

export default function Game() {
  return <RouterProvider router={router} />;
}