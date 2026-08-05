import React, { useState } from 'react';
import { Link } from 'wouter';
import { Leaf, Search, Thermometer, Droplets, ShieldAlert, ArrowRight, Sprout } from 'lucide-react';
import { useListCrops } from '@workspace/api-client-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function Crops() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  const { data: crops, isLoading } = useListCrops();

  const categories = crops ? Array.from(new Set(crops.map(c => c.category))) : [];

  const filteredCrops = crops?.filter(c => {
    const matchesSearch = c.commonName.toLowerCase().includes(search.toLowerCase()) || 
                          (c.scientificName && c.scientificName.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === 'all' || c.category === activeCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 w-full space-y-8">
      {/* Header Area */}
      <div className="bg-primary text-primary-foreground rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10 max-w-2xl">
          <Badge className="bg-white/20 hover:bg-white/20 text-white border-none mb-4"><Leaf className="w-3 h-3 mr-1" /> Encyclopedia</Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">Crop Library</h1>
          <p className="text-primary-foreground/80 text-lg">Explore ideal growing conditions, common diseases, and AI-curated tips for over 50+ commercial crops.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by common or scientific name..." 
            className="pl-9 h-12 text-base" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex-1 overflow-x-auto pb-2 flex items-center gap-2">
          <Button 
            variant={activeCategory === 'all' ? 'default' : 'outline'}
            onClick={() => setActiveCategory('all')}
            className="rounded-full shrink-0"
          >
            All Crops
          </Button>
          {categories.map(cat => (
            <Button 
              key={cat}
              variant={activeCategory === cat ? 'default' : 'outline'}
              onClick={() => setActiveCategory(cat)}
              className="rounded-full shrink-0 capitalize"
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-pulse">
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-64 bg-muted rounded-2xl"></div>)}
        </div>
      ) : filteredCrops.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCrops.map((crop) => (
            <Link key={crop.slug} href={`/crops/${crop.slug}`}>
              <div className="group h-full bg-card border border-border rounded-2xl p-6 hover:shadow-md hover:border-primary/40 transition-all cursor-pointer flex flex-col">
                <div className="mb-4">
                  <Badge variant="secondary" className="mb-3 capitalize">{crop.category}</Badge>
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{crop.commonName}</h3>
                  {crop.scientificName && <p className="text-sm italic text-muted-foreground mt-1">{crop.scientificName}</p>}
                </div>
                
                <div className="mt-auto space-y-3 pt-4 border-t border-border/50">
                  {crop.idealTemperatureMin != null && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Thermometer className="w-4 h-4 mr-2 shrink-0 text-orange-500" />
                      <span>{crop.idealTemperatureMin}&deg; - {crop.idealTemperatureMax}&deg;C</span>
                    </div>
                  )}
                  {crop.growthDurationDaysMin != null && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Sprout className="w-4 h-4 mr-2 shrink-0 text-emerald-500" />
                      <span>{crop.growthDurationDaysMin}-{crop.growthDurationDaysMax} days to harvest</span>
                    </div>
                  )}
                  
                  <div className="flex items-center text-sm font-medium text-primary mt-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                    View full profile <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-medium text-foreground mb-2">No crops found</h3>
          <p className="text-muted-foreground">Try adjusting your search or category filter.</p>
        </div>
      )}
    </div>
  );
}
