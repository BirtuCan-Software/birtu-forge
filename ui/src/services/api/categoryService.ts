import { delay } from "./client";
import { MOCK_TAXONOMY, CategoryTaxonomyItem } from "../../data/mock/categories";

export const categoryService = {
  async getCategoryTaxonomy(): Promise<CategoryTaxonomyItem[]> {
    await delay();
    return MOCK_TAXONOMY;
  },
};
