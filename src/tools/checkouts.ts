import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function createCheckout(
  polar: Polar,
  params: {
    products: string[];
    successUrl?: string;
    customerEmail?: string;
    customerName?: string;
    externalCustomerId?: string;
    metadata?: Record<string, string>;
  }
): Promise<string> {
  try {
    const result = await polar.checkouts.create(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "checkouts.create");
  }
}

export async function getCheckout(
  polar: Polar,
  id: string
): Promise<string> {
  try {
    const result = await polar.checkouts.get({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "checkouts.get");
  }
}
