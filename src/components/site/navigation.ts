export const navigation = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/about", label: "About" },
];

export const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export function activeRoute(path: string, href: string) {
  return path === href || (href !== "/" && path.startsWith(href + "/"));
}
