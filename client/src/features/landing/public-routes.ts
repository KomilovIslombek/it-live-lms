import { createElement, lazy, Suspense, type ComponentType } from "react";
import type { RouteObject } from "react-router";
import { FullScreenLoader } from "@/components/states";

function page(load: () => Promise<{ default: ComponentType }>) {
  const Page = lazy(load);
  return createElement(
    Suspense,
    { fallback: createElement(FullScreenLoader) },
    createElement(Page),
  );
}

export const publicRoutes: RouteObject[] = [
  { path: "/courses", element: page(() => import("./catalog-page")) },
  { path: "/courses/:courseId", element: page(() => import("./course-page")) },
  { path: "/about", element: page(() => import("./about-page")) },
];
