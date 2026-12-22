import { createStart } from "@tanstack/react-start";
import { authMiddleware, dbRequestMiddleware } from "@/lib/auth-middleware";

export const startInstance = createStart(() => ({
  requestMiddleware: [dbRequestMiddleware],
  functionMiddleware: [authMiddleware],
}));
