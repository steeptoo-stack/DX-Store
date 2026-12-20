import React, { useMemo, useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { Search, SlidersHorizontal, X, PackageOpen, ChevronRight } from 'lucide-react';

type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc' | 'featured';

const PAGE_SIZE = 12;

export const ProductsPage: React.FC = () => {
  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    globalSearchQuery,
    setGlobalSearchQuery,
    setActiveView,
    isLoadingStorefront,
  } = useStore();

  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, globalSearchQuery, sortBy]);

  const visibleProducts = useMemo(
    () => products.filter(p => p.isVisible && p.status !== 'inactive' && p.status !== 'draft'),
    [products]
  );

  // Merge enabled categories + active product categories not explicitly disabled
  const categoryList = useMemo(() => {
    const disabled = new Set(
      categories.filter(c => !c.isEnabled).map(c => c.name.trim().toLowerCase())
    );
    const seen = new Set<string>();
    const list: string[] = [];

    for (const c of categories) {
      if (c.isEnabled) {
        const key = c.name.trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          list.push(c.name);
        }
      }
    }
    for (const p of visibleProducts) {
      const name = (p.category || '').trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (!seen.has(key) && !disabled.has(key)) {
        seen.add(key);
        list.push(name);
      }
    }
    return list;
  }, [categories, visibleProducts]);

  const filteredProducts = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return visibleProducts
      .filter(p => {
        const matchCat =
          selectedCategory === 'ALL' ||
          p.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase();
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q);
        return matchCat && matchSearch;
      })
      .sort((a, b) => {
        const priceA = a.discountPrice && a.discountPrice > 0 ? a.discountPrice : a.price;
        const priceB = b.discountPrice && b.discountPrice > 0 ? b.discountPrice : b.price;
        switch (sortBy) {
          case 'price-asc':
            return priceA - priceB;
          case 'price-desc':
            return priceB - priceA;
          case 'popular':
            return (
              (b.soldCount ?? 0) - (a.soldCount ?? 0) ||
              (b.rating ?? 0) - (a.rating ?? 0) ||
              (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
            );
          case 'featured':
            return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
          case 'newest':
          default: {
            const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return tB - tA || (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
          }
        }
      });
  }, [visibleProducts, selectedCategory, globalSearchQuery, sortBy]);

  const paginatedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const resetFilters = () => {
    setSelectedCategory('ALL');
    setGlobalSearchQuery('');
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                window.location.hash = '#/';
              }}
              className="hover:text-[#f85606] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-medium">Products</span>
            {selectedCategory !== 'ALL' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[#f85606] font-medium truncate max-w-[160px]">
                  {selectedCategory}
                </span>
              </>
            )}
          </nav>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {selectedCategory === 'ALL' ? 'All Products' : selectedCategory}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 tabular-nums">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} found
        </p>
      </div>

      {/* Filter & Sort Controls Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 sm:p-4 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={e => setGlobalSearchQuery(e.target.value)}
              placeholder="Search products, brands, categories..."
              aria-label="Search products"
              className="w-full h-11 pl-9 pr-9 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#f85606] focus:bg-white transition-colors"
            />
            {globalSearchQuery && (
              <button
                type="button"
                onClick={() => setGlobalSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 w-full sm:w-auto px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#f85606] cursor-pointer"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popular">Popular / Most Sold</option>
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Scrollable Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 h-9 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-[#f85606] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            All ({visibleProducts.length})
          </button>
          {categoryList.map(catName => {
            const isActive =
              selectedCategory.trim().toLowerCase() === catName.trim().toLowerCase();
            return (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategory(catName)}
                className={`px-3.5 h-9 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#f85606] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {catName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading Skeleton (2-Column on Mobile) */}
      {isLoadingStorefront ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200/80 overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-slate-200" />
              <div className="p-3 space-y-2">
                <div className="h-3.5 bg-slate-200 rounded w-11/12" />
                <div className="h-3.5 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 sm:p-14 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <PackageOpen className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800">No products found</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {visibleProducts.length === 0
              ? 'Products will appear here once they are published from the Admin Panel.'
              : 'Try adjusting your search keyword or switching to another category.'}
          </p>
          {(selectedCategory !== 'ALL' || globalSearchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-5 h-11 rounded-lg bg-[#f85606] hover:bg-[#e04b00] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* Strict Two-Column Mobile Grid */
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {paginatedProducts.map(prod => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>

          {/* Load More / Pagination Footer */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {paginatedProducts.length} of {filteredProducts.length} products
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)}
                className="px-8 h-11 rounded-lg bg-white hover:bg-[#fff2eb] text-[#f85606] border border-[#f85606] text-sm font-bold transition-colors cursor-pointer"
              >
                Load More Products
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
