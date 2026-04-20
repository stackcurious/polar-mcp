import type { Polar } from "@polar-sh/sdk";
import { formatResult, handleError } from "../client.js";

export async function validateLicenseKey(
  polar: Polar,
  params: {
    key: string;
    organizationId: string;
    activationId?: string;
    benefitId?: string;
  }
): Promise<string> {
  try {
    const result = await polar.licenseKeys.validate(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "licenseKeys.validate");
  }
}

export async function listLicenseKeys(
  polar: Polar,
  params: {
    organizationId?: string;
    benefitId?: string;
    page?: number;
    limit?: number;
  }
): Promise<string> {
  try {
    const result = await polar.licenseKeys.list(params);
    return formatResult(result);
  } catch (err) {
    return handleError(err, "licenseKeys.list");
  }
}
