import React from 'react';
import { Link, useRoute } from 'wouter';
import { 
  ArrowLeft, 
  Leaf, 
  Thermometer, 
  Droplets, 
  Bug, 
  Activity, 
  Clock, 
  Map,
  Sprout
} from 'lucide-react';
import { useGetCrop, getGetCropQueryKey } from '@workspace/api-client-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CropDetail() {
  const [, params] = useRoute('/crops/:slug');
  const slug = params?.slug || '';

  const { data: crop, isLoading } = useGetCrop(slug, { 
    query: { enabled: !!slug, queryKey: getGetCropQueryKey(slug) } 
  });

  if (isLoading) {
    return <div className="p-8 flex justify-center"><Sprout className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!crop) {
    return <div className="p-8 text-center text-muted-foreground">Crop not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 w-full space-y-8">
      {/* Header */}
      <div>
        <Link href="/crops">
          <Button variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Library
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Badge className="mb-3 capitalize bg-primary/10 text-primary hover:bg-primary/20 border-none">{crop.category}</Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-2">{crop.commonName}</h1>
            {crop.scientificName && (
              <p className="text-xl italic text-muted-foreground">{crop.scientificName} {crop.family && `• ${crop.family} family`}</p>
            )}
          </div>
          <Link href={`/advisory/new?crop=${crop.slug}`}>
            <Button size="lg" className="w-full md:w-auto">Get Advisory for this Crop</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          
          <Card className="border-border shadow-sm overflow-hidden">
            <div className="bg-muted/30 border-b p-6">
              <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary" /> Ideal Growing Conditions
              </h3>
            </div>
            <CardContent className="p-0">
              <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
                
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg shrink-0">
                      <Thermometer className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Temperature</p>
                      <p className="font-bold text-lg">{crop.idealTemperatureMin}&deg; — {crop.idealTemperatureMax}&deg;C</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shrink-0">
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Rainfall</p>
                      <p className="font-bold text-lg">{crop.idealRainfallMmMin} — {crop.idealRainfallMmMax} mm</p>
                    </div>
                  </div>
                  {crop.growthDurationDaysMin && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-100 text-purple-600 rounded-lg shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Time to Harvest</p>
                        <p className="font-bold text-lg">{crop.growthDurationDaysMin} — {crop.growthDurationDaysMax} days</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 flex flex-col gap-4">
                  {crop.idealSoilTypes && crop.idealSoilTypes.length > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0">
                        <Leaf className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Preferred Soil</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {crop.idealSoilTypes.map(s => (
                            <Badge key={s} variant="outline" className="capitalize text-xs">{s.replace('_', ' ')}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {crop.idealPhMin && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 text-slate-600 rounded-lg shrink-0">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Soil pH</p>
                        <p className="font-bold text-lg">{crop.idealPhMin} — {crop.idealPhMax}</p>
                      </div>
                    </div>
                  )}
                  {crop.originRegion && (
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-green-100 text-green-600 rounded-lg shrink-0">
                        <Map className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Origin</p>
                        <p className="font-bold">{crop.originRegion}</p>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </CardContent>
          </Card>

          {crop.aiGrowingTips && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <h3 className="font-serif text-lg font-bold text-primary mb-3">AI Agronomist Notes</h3>
                <div className="prose prose-sm prose-p:leading-relaxed text-foreground" dangerouslySetInnerHTML={{ __html: crop.aiGrowingTips }} />
              </CardContent>
            </Card>
          )}

        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base flex items-center gap-2">
                <Bug className="w-4 h-4 text-destructive" /> Common Pests
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {crop.commonPests && crop.commonPests.length > 0 ? (
                <ul className="space-y-2">
                  {crop.commonPests.map((pest, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-destructive mt-1.5 shrink-0" />
                      {pest}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No prominent pest data available.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-500" /> Common Diseases
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {crop.commonDiseases && crop.commonDiseases.length > 0 ? (
                <ul className="space-y-2">
                  {crop.commonDiseases.map((disease, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                      {disease}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No prominent disease data available.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
