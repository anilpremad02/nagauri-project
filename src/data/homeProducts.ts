import { allProducts } from "./allProducts";

const men = allProducts.filter((p) => p.source === "men");
const women = allProducts.filter((p) => p.source === "women");
const onegram = allProducts.filter((p) => p.source === "oneGram")

export const trendyProducts = [
    ...men.slice(0, 4),
    ...[women[0],
    women[1],
    women[2],
    onegram[3]].filter((p) => p !== undefined),
];

export const homeProducts = [...men.slice(4, 8), ...women.slice(4, 8), ...onegram.slice(4, 8)];