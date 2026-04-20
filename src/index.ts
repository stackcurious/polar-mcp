#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { createPolarClient } from "./client.js";
import { listProducts, getProduct } from "./tools/products.js";
import {
  listSubscriptions,
  getSubscription,
} from "./tools/subscriptions.js";
import { listOrders, getOrder } from "./tools/orders.js";
import {
  listCustomers,
  getCustomer,
  getCustomerState,
} from "./tools/customers.js";
import { createCheckout, getCheckout } from "./tools/checkouts.js";
import {
  validateLicenseKey,
  listLicenseKeys,
} from "./tools/license-keys.js";
import { listWebhookEndpoints } from "./tools/webhooks.js";

const polar = createPolarClient();

const server = new McpServer({
  name: "polar-mcp",
  version: "0.1.0",
});

// === Products ===

server.tool(
  "polar_list_products",
  "List Polar products. Optionally filter by organization, archived state, or recurring/one-time. Use this for 'show me all products' style queries.",
  {
    organization_id: z
      .string()
      .optional()
      .describe("Filter by organization ID. If you have one org, omit."),
    is_archived: z
      .boolean()
      .optional()
      .describe("Set false to exclude archived products."),
    is_recurring: z
      .boolean()
      .optional()
      .describe("Set true for subscription products only, false for one-time."),
    page: z.number().int().min(1).default(1).describe("Page number, 1-indexed."),
    limit: z
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20)
      .describe("Page size, default 20, max 100."),
  },
  async ({ organization_id, is_archived, is_recurring, page, limit }) => {
    const text = await listProducts(polar, {
      organizationId: organization_id,
      isArchived: is_archived,
      isRecurring: is_recurring,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_product",
  "Get a single Polar product by its ID, including all associated prices and benefits.",
  {
    id: z.string().describe("The product ID (e.g. UUID from polar_list_products)."),
  },
  async ({ id }) => {
    const text = await getProduct(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

// === Subscriptions ===

server.tool(
  "polar_list_subscriptions",
  "List Polar subscriptions. Optionally filter by product, customer, or active state. Use for 'who's subscribed?' or revenue-side queries.",
  {
    organization_id: z.string().optional(),
    product_id: z.string().optional().describe("Filter to one product."),
    customer_id: z.string().optional().describe("Filter to one customer."),
    active: z
      .boolean()
      .optional()
      .describe("True for currently-active subscriptions only."),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  },
  async ({ organization_id, product_id, customer_id, active, page, limit }) => {
    const text = await listSubscriptions(polar, {
      organizationId: organization_id,
      productId: product_id,
      customerId: customer_id,
      active,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_subscription",
  "Get a single Polar subscription by ID, including current period, status, and customer reference.",
  {
    id: z.string().describe("The subscription ID."),
  },
  async ({ id }) => {
    const text = await getSubscription(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

// === Orders ===

server.tool(
  "polar_list_orders",
  "List Polar orders (one-time + subscription invoices). Filter by product, customer, or org. Use for revenue and order-history queries.",
  {
    organization_id: z.string().optional(),
    product_id: z.string().optional(),
    customer_id: z.string().optional(),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  },
  async ({ organization_id, product_id, customer_id, page, limit }) => {
    const text = await listOrders(polar, {
      organizationId: organization_id,
      productId: product_id,
      customerId: customer_id,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_order",
  "Get a single Polar order by ID, including line items, taxes, and customer info.",
  {
    id: z.string().describe("The order ID."),
  },
  async ({ id }) => {
    const text = await getOrder(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

// === Customers ===

server.tool(
  "polar_list_customers",
  "List Polar customers, optionally filtered by email or free-text query. Use for customer lookup.",
  {
    organization_id: z.string().optional(),
    email: z.string().email().optional().describe("Exact email match."),
    query: z
      .string()
      .optional()
      .describe("Free-text search (name or email substring)."),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  },
  async ({ organization_id, email, query, page, limit }) => {
    const text = await listCustomers(polar, {
      organizationId: organization_id,
      email,
      query,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_customer",
  "Get a single Polar customer by ID.",
  {
    id: z.string().describe("The customer ID."),
  },
  async ({ id }) => {
    const text = await getCustomer(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_customer_state",
  "Get the full state of a customer: active subscriptions, granted benefits, recent orders. Use this when you need a one-shot snapshot of what a customer has access to.",
  {
    id: z.string().describe("The customer ID."),
  },
  async ({ id }) => {
    const text = await getCustomerState(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

// === Checkouts ===

server.tool(
  "polar_create_checkout",
  "Create a Polar checkout session and return the checkout URL the customer can pay at. Pass one or more product IDs.",
  {
    products: z
      .array(z.string())
      .min(1)
      .describe("Array of Polar product IDs to include in this checkout."),
    success_url: z
      .string()
      .url()
      .optional()
      .describe("URL to redirect to after successful payment."),
    customer_email: z
      .string()
      .email()
      .optional()
      .describe("Pre-fill the customer email field."),
    customer_name: z.string().optional(),
    external_customer_id: z
      .string()
      .optional()
      .describe(
        "Optional. Customer ID in your system. If a matching customer exists on Polar, the order will link to them; otherwise a new one is created."
      ),
    metadata: z
      .record(z.string(), z.string())
      .optional()
      .describe("Arbitrary string-keyed metadata to attach to the checkout."),
  },
  async ({ products, success_url, customer_email, customer_name, external_customer_id, metadata }) => {
    const text = await createCheckout(polar, {
      products,
      successUrl: success_url,
      customerEmail: customer_email,
      customerName: customer_name,
      externalCustomerId: external_customer_id,
      metadata,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_get_checkout",
  "Get an existing Polar checkout session by ID. Useful to inspect status before sending the URL again.",
  {
    id: z.string().describe("The checkout session ID."),
  },
  async ({ id }) => {
    const text = await getCheckout(polar, id);
    return { content: [{ type: "text", text }] };
  }
);

// === License Keys ===

server.tool(
  "polar_validate_license_key",
  "Validate a license key against an organization. Returns activation status, scope, and customer info if valid.",
  {
    key: z.string().describe("The license key string from the customer."),
    organization_id: z
      .string()
      .describe("Your organization ID (the key was issued by this org)."),
    activation_id: z
      .string()
      .optional()
      .describe("Optional: a specific activation to validate against."),
    benefit_id: z.string().optional(),
  },
  async ({ key, organization_id, activation_id, benefit_id }) => {
    const text = await validateLicenseKey(polar, {
      key,
      organizationId: organization_id,
      activationId: activation_id,
      benefitId: benefit_id,
    });
    return { content: [{ type: "text", text }] };
  }
);

server.tool(
  "polar_list_license_keys",
  "List license keys issued by your organization. Optionally filter by benefit.",
  {
    organization_id: z.string().optional(),
    benefit_id: z.string().optional(),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  },
  async ({ organization_id, benefit_id, page, limit }) => {
    const text = await listLicenseKeys(polar, {
      organizationId: organization_id,
      benefitId: benefit_id,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

// === Webhooks ===

server.tool(
  "polar_list_webhook_endpoints",
  "List webhook endpoints registered with Polar. Useful for debugging which URLs Polar is sending events to.",
  {
    organization_id: z.string().optional(),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  },
  async ({ organization_id, page, limit }) => {
    const text = await listWebhookEndpoints(polar, {
      organizationId: organization_id,
      page,
      limit,
    });
    return { content: [{ type: "text", text }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
