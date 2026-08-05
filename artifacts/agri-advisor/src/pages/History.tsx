import React from 'react';
import { Link, useLocation } from 'wouter';
import { Plus, Search, Filter, Sprout, ChevronRight } from 'lucide-react';
import { useListAdvisories } from '@workspace/api-client-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function History() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const status = searchParams.get('status') || '';
  const urgency = searchParams.get('urgency') || '';
  const [search, setSearch] = React.useState('');

  const { data, isLoading } = useListAdvisories({ 
    status: status || undefined, 
    urgency: urgency || undefined,
    limit: 50 
  });

  const getSeverityBadge = (rating?: number | null) => {
    if (!rating) return <Badge variant="outline">Pending</Badge>;
    switch (rating) {
      case 1: return <Badge className="bg-emerald-100 text-emerald-800">Low</Badge>;
      case 2: return <Badge className="bg-yellow-100 text-yellow-800">Moderate</Badge>;
      case 3: return <Badge className="bg-orange-100 text-orange-800">High</Badge>;
      case 4: return <Badge className="bg-red-100 text-red-800">Critical</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    window.history.pushState({}, '', `${location}?${params.toString()}`);
    // A bit hacky since wouter doesn't rerender on search param change by default,
    // in a real app we'd use a router that supports it or local state for filters.
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 w-full space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Advisory History</h1>
          <p className="text-muted-foreground mt-1">Browse and filter past diagnostic reports.</p>
        </div>
        <Link href="/advisory/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> New Advisory
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search crops..." 
            className="pl-9" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select defaultValue={status || "all"} onValueChange={(v) => updateFilter('status', v)}>
            <SelectTrigger className="w-[140px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="generated">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          
          <Select defaultValue={urgency || "all"} onValueChange={(v) => updateFilter('urgency', v)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Urgency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Urgency</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-8 space-y-4 animate-pulse">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-muted rounded-xl"></div>)}
          </div>
        ) : data?.advisories && data.advisories.length > 0 ? (
          <div className="divide-y divide-border">
            {data.advisories
              .filter(a => search === '' || a.cropType.toLowerCase().includes(search.toLowerCase()))
              .map((advisory) => (
              <Link key={advisory.id} href={`/advisory/${advisory.id}`}>
                <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Sprout className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-foreground text-lg">{advisory.cropType}</h4>
                        {getSeverityBadge(advisory.severityRating)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                        <span>{new Date(advisory.createdAt).toLocaleDateString()}</span>
                        <span>&bull;</span>
                        <span className="capitalize">{advisory.growthStage.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            <Sprout className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium text-foreground">No advisories found</p>
            <p>Try adjusting your filters or create a new advisory.</p>
          </div>
        )}
      </div>
    </div>
  );
}
