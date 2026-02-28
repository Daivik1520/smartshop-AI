import React, { useState } from 'react';
import { Search, ShoppingBag, ExternalLink, Sparkles, Loader2, TrendingUp, ShieldCheck, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { findProducts, type Product } from './services/geminiService';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ products: Product[]; analysis: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'value' | 'price'>('value');

  const trendingSearches = [
    { label: 'Air Purifiers', query: 'Best air purifiers for Delhi pollution' },
    { label: 'Electric Scooters', query: 'Top electric scooters in India 2024' },
    { label: 'Organic Tea', query: 'Premium organic Darjeeling tea' }
  ];

  const handleSearch = async (e: React.FormEvent | string) => {
    if (typeof e !== 'string') e.preventDefault();
    const searchQuery = typeof e === 'string' ? e : query;
    if (!searchQuery.trim()) return;

    setQuery(searchQuery);
    setLoading(true);
    setError(null);
    try {
      const data = await findProducts(searchQuery);
      setResults(data);
      setSortBy('value');
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } catch (err) {
      setError('Failed to find products. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = (product: Product) => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out this deal on SmartShop AI: ${product.name} for ${product.price}`,
        url: product.url,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(product.url);
      alert('Link copied to clipboard!');
    }
  };

  const getSortedProducts = () => {
    if (!results) return [];
    const products = [...results.products];
    
    if (sortBy === 'price') {
      return products.sort((a, b) => {
        const getPrice = (p: string) => {
          const match = p.match(/₹([\d,]+)/);
          return match ? parseInt(match[1].replace(/,/g, '')) : 0;
        };
        return getPrice(a.price) - getPrice(b.price);
      });
    }
    
    // 'value' is the default order from AI (assumed best value)
    return products;
  };

  const sortedProducts = getSortedProducts();

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden brand-gradient">
      <div className="fixed inset-0 noise z-0" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-zinc-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-lg shadow-zinc-900/20">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl leading-none tracking-tight">SmartShop</span>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-semibold">Intelligence</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-zinc-900 transition-colors relative group">
              Technology
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-zinc-900 transition-all group-hover:w-full" />
            </a>
            <a href="#" className="hover:text-zinc-900 transition-colors relative group">
              Retailers
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-zinc-900 transition-all group-hover:w-full" />
            </a>
            <a href="#" className="px-5 py-2.5 bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition-all shadow-md shadow-zinc-900/10">
              Get Started
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-16 md:pt-32 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-100 rounded-full shadow-sm mb-10">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Market Intelligence v2.0</span>
            </div>
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-bold tracking-tighter text-zinc-900 mb-10 leading-[0.85] max-w-4xl mx-auto">
              Find the <br />
              <span className="font-serif italic font-light text-zinc-400">perfect</span> deal.
            </h1>
            <p className="text-zinc-500 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed mb-14">
              SmartShop AI uses advanced market intelligence to scan the web, compare prices, and find you the highest quality products instantly.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="max-w-2xl mx-auto relative"
          >
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What are you looking for today?"
                className="w-full h-16 pl-14 pr-40 bg-white border border-zinc-100 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-4 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all text-lg font-light placeholder:text-zinc-300"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-2 bottom-2 px-8 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-zinc-900/10"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-orange-400" />}
                <span className="hidden sm:inline">Analyze</span>
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">Trending:</span>
              {trendingSearches.map((item, i) => (
                <button
                  key={i}
                  onClick={() => handleSearch(item.query)}
                  className="text-xs text-zinc-400 hover:text-zinc-900 transition-colors border-b border-zinc-100 hover:border-zinc-900 pb-0.5"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 gap-6"
            >
              <div className="relative">
                <div className="w-20 h-20 border-2 border-zinc-100 border-t-zinc-900 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-orange-500 animate-pulse" />
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-display font-bold text-xl text-zinc-900 mb-2">Analyzing the Market</h3>
                <p className="text-zinc-400 text-sm font-light">Cross-referencing prices and verified reviews...</p>
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-10 bg-red-50/50 border border-red-100 rounded-3xl text-red-600 text-center font-medium"
            >
              {error}
            </motion.div>
          ) : results ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-24"
            >
              {/* Analysis Card */}
              <div className="bg-zinc-900 text-white p-10 md:p-16 rounded-[2.5rem] shadow-2xl relative overflow-hidden group max-w-5xl mx-auto">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity duration-700">
                  <Sparkles className="w-48 h-48" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                      <TrendingUp className="w-5 h-5 text-orange-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-500 font-bold">Market Intelligence Report</span>
                  </div>
                  <div className="prose prose-invert max-w-none prose-h2:font-display prose-h2:text-3xl prose-p:text-zinc-300 prose-p:leading-relaxed prose-p:text-lg prose-p:font-serif prose-p:italic">
                    <Markdown>{results.analysis}</Markdown>
                  </div>
                </div>
              </div>

              {/* Product Grid */}
              <div className="space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-2">
                  <div>
                    <h2 className="text-4xl font-display font-bold text-zinc-900 mb-2">Curated Selection</h2>
                    <p className="text-zinc-400 font-light">The highest rated options found across the web.</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm font-medium text-zinc-400">
                    <button 
                      onClick={() => setSortBy('value')}
                      className={cn(
                        "transition-all pb-1",
                        sortBy === 'value' ? "text-zinc-900 border-b-2 border-zinc-900" : "hover:text-zinc-600"
                      )}
                    >
                      Best Value
                    </button>
                    <button 
                      onClick={() => setSortBy('price')}
                      className={cn(
                        "transition-all pb-1",
                        sortBy === 'price' ? "text-zinc-900 border-b-2 border-zinc-900" : "hover:text-zinc-600"
                      )}
                    >
                      Lowest Price
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {sortedProducts.map((product, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1, duration: 0.8 }}
                      className={cn(
                        "group premium-card flex flex-col relative",
                        idx === 0 && sortBy === 'value' && "ring-1 ring-zinc-900 ring-offset-4"
                      )}
                    >
                      {idx === 0 && sortBy === 'value' && (
                        <div className="absolute -top-3 left-6 px-3 py-1 bg-zinc-900 text-white text-[9px] font-bold uppercase tracking-widest rounded-full z-20">
                          Top Choice
                        </div>
                      )}
                      <div className="flex justify-between items-start mb-6">
                        <div className="px-3 py-1 bg-zinc-50 border border-zinc-100 rounded-full text-[9px] font-bold uppercase tracking-widest text-zinc-400 group-hover:bg-zinc-900 group-hover:text-white group-hover:border-zinc-900 transition-all duration-500">
                          {product.platform}
                        </div>
                        <div className="flex items-center gap-3">
                          {product.rating && (
                            <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-900">
                              <span className="text-orange-500">★</span> {product.rating}
                            </div>
                          )}
                          <button 
                            onClick={() => handleShare(product)}
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 transition-colors text-zinc-400 hover:text-zinc-900"
                            title="Share product"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <h3 className="font-display font-bold text-xl text-zinc-900 mb-4 line-clamp-2 leading-tight group-hover:text-orange-600 transition-colors">
                        {product.name}
                      </h3>
                      
                      <p className="text-zinc-400 text-sm mb-8 flex-grow line-clamp-3 font-light leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-auto pt-8 border-t border-zinc-50 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-zinc-300 font-bold uppercase tracking-widest mb-1">Best Price / MRP</span>
                          <span className="text-2xl font-display font-bold text-zinc-900 tracking-tight">{product.price}</span>
                        </div>
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 bg-zinc-900 text-white rounded-xl flex items-center justify-center hover:bg-orange-500 transition-all duration-500 group/btn shadow-xl shadow-zinc-900/10 hover:shadow-orange-500/20"
                        >
                          <ShoppingBag className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Comparison Footer */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 py-24 border-t border-zinc-100">
                {[
                  { icon: Tag, color: 'text-orange-500', bg: 'bg-orange-50', title: 'MRP Savings', desc: 'Our algorithms scan Amazon.in, Flipkart, and more to find the biggest discounts off MRP.' },
                  { icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-50', title: 'Verified Sellers', desc: 'We prioritize products from top-rated Indian sellers with fast delivery options.' },
                  { icon: Sparkles, color: 'text-purple-500', bg: 'bg-purple-50', title: 'AI Price Tracking', desc: 'Real-time tracking across Indian platforms to ensure you get the best deal today.' }
                ].map((feature, i) => (
                  <div key={i} className="flex flex-col gap-6 group">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110", feature.bg)}>
                      <feature.icon className={cn("w-7 h-7", feature.color)} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-lg text-zinc-900 mb-3">{feature.title}</h4>
                      <p className="text-zinc-400 text-sm font-light leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            /* Empty State / Suggestions */
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12"
            >
              {[
                { title: 'Winter Jacket', desc: 'Top rated jackets on Amazon.in & Flipkart.', icon: '🧥' },
                { title: 'Running Shoes', desc: 'Best deals on Myntra & Ajio.', icon: '👟' },
                { title: 'Smartphones', desc: 'Compare prices across top Indian retailers.', icon: '📱' }
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(item.title)}
                  className="p-8 bg-white border border-zinc-100 rounded-[2rem] text-left hover:border-zinc-900 hover:shadow-xl hover:shadow-zinc-900/5 transition-all duration-500 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-6 text-4xl opacity-10 group-hover:opacity-20 transition-opacity">
                    {item.icon}
                  </div>
                  <h4 className="font-display font-bold text-lg text-zinc-900 mb-2">{item.title}</h4>
                  <p className="text-xs text-zinc-400 font-light leading-relaxed">{item.desc}</p>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-32 bg-zinc-900 pt-32 pb-12 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-32">
            <div className="max-w-xs">
              <div className="flex items-center gap-3 mb-6">
                <ShoppingBag className="w-6 h-6 text-white" />
                <span className="font-display font-bold text-2xl tracking-tight text-white">SmartShop</span>
              </div>
              <p className="text-zinc-500 font-light leading-relaxed">
                Redefining the way we discover and purchase products through advanced market intelligence.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-16">
              <div className="flex flex-col gap-4">
                <span className="font-display font-bold text-sm uppercase tracking-widest text-white">Product</span>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Features</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">API</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Pricing</a>
              </div>
              <div className="flex flex-col gap-4">
                <span className="font-display font-bold text-sm uppercase tracking-widest text-white">Company</span>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">About</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Careers</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Blog</a>
              </div>
              <div className="flex flex-col gap-4">
                <span className="font-display font-bold text-sm uppercase tracking-widest text-white">Support</span>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Help Center</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Contact</a>
                <a href="#" className="text-zinc-500 hover:text-white transition-colors font-light">Status</a>
              </div>
            </div>
          </div>
          
          {/* Massive Typographic Mark */}
          <div className="relative select-none pointer-events-none mb-20 flex justify-center">
            <h2 className="text-[20vw] font-display font-bold text-white leading-[0.75] tracking-tighter uppercase opacity-100 animate-float">
              Market
            </h2>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-sm text-zinc-500 font-light">© 2024 SmartShop Intelligence. All rights reserved.</p>
            <div className="flex gap-8 text-sm text-zinc-500 font-light">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
