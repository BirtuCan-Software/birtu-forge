import { apiClient } from "./client";
import { TechnicalCategory } from "../../types";

interface CategoryTaxonomyItem {
  category: TechnicalCategory;
  code: string;
  description: string;
  enforcementPolicy: string;
  activeProposalsCount: number;
}

export const categoryService = {
  async getCategoryTaxonomy(): Promise<CategoryTaxonomyItem[]> {
    const response = await apiClient.get<CategoryTaxonomyItem[]>("/competency/taxonomy");
    return response.data;
  },
};
