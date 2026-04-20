import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function listSubscriptions(
  polar: Polar,
  params: {
    organizationId?: string;
    productId?: string;
    customerId?: string;
    active?: boolean;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.subscriptions.list(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "subscriptions.list");
  }
}

export async function getSubscription(
  polar: Polar,
  id: string
): Promise<string> {
  try {
    const result = await polar.subscriptions.get({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "subscriptions.get");
  }
}
