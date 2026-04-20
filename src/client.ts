import { Polar } from "@polar-sh/sdk";

export type PolarServer = "production" | "sandbox";

export function createPolarClient(): Polar {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) {
    console.error("Error: POLAR_ACCESS_TOKEN environment variable is required");
    process.exit(1);
  }

  const serverEnv = (process.env.POLAR_SERVER ?? "production") as PolarServer;
  if (serverEnv !== "production" && serverEnv !== "sandbox") {
    console.error(
      `Error: POLAR_SERVER must be "production" or "sandbox", got "${serverEnv}"`
    );
    process.exit(1);
  }

  return new Polar({
    accessToken,
    server: serverEnv,
  });
}

export function formatResult(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function handleError(err: unknown, context: string): string {
  const message = err instanceof Error ? err.message : String(err);
  return `Polar API error (${context}): ${message}`;
}
