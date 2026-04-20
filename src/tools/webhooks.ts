import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function listWebhookEndpoints(
  polar: Polar,
  params: {
    organizationId?: string;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.webhooks.listWebhookEndpoints(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "webhooks.listWebhookEndpoints");
  }
}
