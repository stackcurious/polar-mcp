import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function listOrders(
  polar: Polar,
  params: {
    organizationId?: string;
    productId?: string;
    customerId?: string;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.orders.list(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "orders.list");
  }
}

export async function getOrder(polar: Polar, id: string): Promise<string> {
  try {
    const result = await polar.orders.get({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "orders.get");
  }
}
