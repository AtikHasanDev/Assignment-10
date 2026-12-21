export const sortOptions = {
  newest: "Newest first",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "harvest-asc": "Harvest Date: Soonest",
};

export function marketplaceQuery(params: Pick<URLSearchParams, "get">) {
  const sort = params.get("sort") || "";
  const page = Number(params.get("page"));
  return {
    search: params.get("search")?.trim().slice(0, 160) || "",
    category: params.get("category") || "",
    district: params.get("district") || "",
    sort: Object.hasOwn(sortOptions, sort) ? sort : "newest",
    page: Number.isSafeInteger(page) && page > 0 && Number.isSafeInteger(page * 9) ? page : 1,
  };
}

export function marketplaceHref(filters: Omit<ReturnType<typeof marketplaceQuery>, "page">, page = 1) {
  const query = new URLSearchParams();
  for (const key of ["search", "category", "district", "sort"] as const) {
    if (filters[key] && !(key === "sort" && filters[key] === "newest")) query.set(key, filters[key]);
  }
  if (page > 1) query.set("page", String(page));
  return query.size ? "/batches?" + query : "/batches";
}
