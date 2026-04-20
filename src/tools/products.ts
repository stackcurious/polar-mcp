import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function listProducts(
  polar: Polar,
  params: {
    organizationId?: string;
    isArchived?: boolean;
    isRecurring?: boolean;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.products.list(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "products.list");
  }
}

export async function getProduct(polar: Polar, id: string): Promise<string> {
  try {
    const result = await polar.products.get({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "products.get");
  }
}
