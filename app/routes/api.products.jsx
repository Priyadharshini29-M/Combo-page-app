import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const response = await fetch(
    `https://${session.shop}/admin/api/2024-10/products.json?fields=id,title,variants`,
    {
      headers: {
        "X-Shopify-Access-Token": session.accessToken,
        "Content-Type": "application/json",
      },
    },
  );
  if (!response.ok) {
    return new Response(JSON.stringify({ error: "Failed to fetch products" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
  const data = await response.json();
  // Format: { id, title, variants: [{ id, title, price }] }
  const products = (data.products || []).map((p) => ({
    id: p.id,
    title: p.title,
    variants: (p.variants || []).map((v) => ({
      id: v.id,
      title: v.title,
      price: v.price,
    })),
  }));
  return new Response(JSON.stringify(products), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};

export const action = loader;
