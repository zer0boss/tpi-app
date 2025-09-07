import { create } from 'zustand';

// 本地类型定义
interface Product {
  id: string;
  name: string;
  currentPrice: number;
  wholesalePrice: number;
  type: '1' | '2';
  manufacturer: string;
  companyCode: string;
  priceSegment?: string;
  isActive: boolean;
  isDistributor: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface ProductFilters {
  type: string;
  manufacturer: string[];
  isDistributor: string;
  priceSegment: string[];
  comprehensivePriceSegment: string;
  minPrice: string;
  maxPrice: string;
  search: string;
}

interface SortConfig {
  field: string;
  order: 'ASC' | 'DESC';
}

interface ProductState {
  products: Product[];
  selectedProducts: string[];
  filters: ProductFilters;
  sortConfig: SortConfig;
  searchTerm: string;
  
  // Actions
  setProducts: (products: Product[]) => void;
  setSelectedProducts: (ids: string[]) => void;
  setFilters: (filters: Partial<ProductFilters>) => void;
  setSortConfig: (config: SortConfig) => void;
  setSearchTerm: (term: string) => void;
  clearFilters: () => void;
}

const initialFilters: ProductFilters = {
  type: '',
  manufacturer: [],
  isDistributor: '',
  priceSegment: [],
  comprehensivePriceSegment: '',
  minPrice: '',
  maxPrice: '',
  search: '',
};

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  selectedProducts: [],
  filters: initialFilters,
  sortConfig: { field: 'name', order: 'ASC' },
  searchTerm: '',

  setProducts: (products) => set({ products }),
  
  setSelectedProducts: (ids) => set({ selectedProducts: ids }),
  
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),
  
  setSortConfig: (config) => set({ sortConfig: config }),
  
  setSearchTerm: (term) => set({ searchTerm: term }),
  
  clearFilters: () => set({ filters: initialFilters, searchTerm: '' }),
}));