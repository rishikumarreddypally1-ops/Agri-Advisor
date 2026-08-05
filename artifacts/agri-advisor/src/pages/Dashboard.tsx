import React from 'react';
import { Link } from 'wouter';
import { 
  Sprout, 
  Map, 
  Leaf, 
  AlertOctagon, 
  Clock, 
  ChevronRight,
  Plus
} from 'lucide-react';
import { 
  useGetDashboardStats, 
  useGetRecentAdvisories,
  useGetCropBreakdown,
  useGetSeverityBreakdown
} from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: advisories, isLoading: advisoriesLoading } = useGetRecentAdvisories();
  const { data: cropBreakdown, isLoading: cropLoading } = useGetCropBreakdown();
  const { data: severityBreakdown, isLoading: severityLoading } = useGetSeverityBreakdown();

  const PIE_COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))'];
  
  const getSeverityColor = (severity: number) => {
    switch(severity) {
      case 1: return 'hsl(142 50% 40%)'; // Low
      case 2: return 'hsl(45 93% 47%)';  // Mod
      case 3: return 'hsl(24 95% 53%)';  // High
      case 4: return 'hsl(0 70% 50%)';   // Critical
      default: return 'hsl(var(--muted))';
    }
  };

  const getSeverityBadge = (rating?: number | null) => {
    if (!rating) return <Badge variant="outline">Pending</Badge>;
    switch (rating) {
      case 1: return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200">Low</Badge>;
      case 2: return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">Moderate</Badge>;
      case 3: return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-orange-200">High</Badge>;
      case 4: return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Critical</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const isLoading = statsLoading || advisoriesLoading || cropLoading || severityLoading;

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-10 bg-muted rounded w-1/4"></div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted rounded-xl"></div>)}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-80 bg-muted rounded-xl"></div>
          <div className="h-80 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1">Here is what's happening on your farms today.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/advisory/new">
            <Button data-testid="button-new-advisory">
              <Plus className="w-4 h-4 mr-2" />
              New Advisory
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Advisories</CardTitle>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Sprout className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-total-advisories">{stats?.totalAdvisories || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              +{stats?.generatedThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical Alerts</CardTitle>
            <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertOctagon className="w-4 h-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive" data-testid="stat-critical-alerts">{stats?.criticalAdvisories || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Require immediate action
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Registered Farms</CardTitle>
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Map className="w-4 h-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-total-farms">{stats?.totalFarms || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active farm profiles
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Crop Diversity</CardTitle>
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-accent-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-unique-crops">{stats?.uniqueCrops || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Unique crop varieties managed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm border-border flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Crop Distribution</CardTitle>
            <CardDescription>Advisories generated by crop type</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px] flex items-center justify-center pb-6">
            {cropBreakdown && cropBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cropBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="cropType"
                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {cropBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} advisories`, 'Count']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-muted-foreground">
                <Leaf className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No crop data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Severity Overview</CardTitle>
            <CardDescription>Health status distribution</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[250px] pb-6">
            {severityBreakdown && severityBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {severityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getSeverityColor(entry.severity)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <AlertOctagon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No severity data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-serif">Recent Advisories</CardTitle>
            <CardDescription>Your latest AI diagnostic reports</CardDescription>
          </div>
          <Link href="/advisory/history">
            <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/5">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {advisories && advisories.length > 0 ? (
            <div className="space-y-4">
              {advisories.map((advisory) => (
                <div key={advisory.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1 sm:mt-0">
                      <Sprout className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground flex items-center gap-2">
                        {advisory.cropType} 
                        {getSeverityBadge(advisory.severityRating)}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center"><Map className="w-3 h-3 mr-1" />{advisory.country}</span>
                        <span className="flex items-center"><Clock className="w-3 h-3 mr-1" />{new Date(advisory.createdAt).toLocaleDateString()}</span>
                        <Badge variant="secondary" className="text-[10px] py-0">{advisory.growthStage.replace('_', ' ')}</Badge>
                      </div>
                      {advisory.diagnosisSummary && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-1">{advisory.diagnosisSummary}</p>
                      )}
                    </div>
                  </div>
                  <div className="pl-14 sm:pl-0 shrink-0">
                    <Link href={`/advisory/${advisory.id}`}>
                      <Button variant="outline" size="sm">View Report</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-xl">
              <Sprout className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-20" />
              <h3 className="text-lg font-medium text-foreground mb-1">No advisories yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4">
                Generate your first AI crop advisory to get insights and treatment plans.
              </p>
              <Link href="/advisory/new">
                <Button>Create Advisory</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
