import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function listCustomers(
  polar: Polar,
  params: {
    organizationId?: string;
    email?: string;
    query?: string;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.customers.list(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "customers.list");
  }
}

export async function getCustomer(polar: Polar, id: string): Promise<string> {
  try {
    const result = await polar.customers.get({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "customers.get");
  }
}

export async function getCustomerState(
  polar: Polar,
  id: string
): Promise<string> {
  try {
    const result = await polar.customers.getState({ id });
    return formatResult(result);
  } catch (err) {
    return handleError(err, "customers.getState");
  }
}
