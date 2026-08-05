import React from 'react';
import { Link } from 'wouter';
import { Plus, MapPin, CheckCircle2, MoreVertical, Edit, Trash2, Shield } from 'lucide-react';
import { useListFarms, useSetFarmPrimary, useDeleteFarm } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Farms() {
  const { data: farms, isLoading } = useListFarms();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const setPrimary = useSetFarmPrimary();
  const deleteFarm = useDeleteFarm();

  const handleSetPrimary = async (id: number) => {
    try {
      await setPrimary.mutateAsync({ id });
      toast({ title: 'Primary farm updated' });
      queryClient.invalidateQueries({ queryKey: ['/api/farms'] as any });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Action failed' });
    }
  };

  const handleDelete = async (id: number, isPrimary: boolean) => {
    if (isPrimary) {
      toast({ variant: 'destructive', title: 'Cannot delete primary farm' });
      return;
    }
    if (confirm('Are you sure you want to delete this farm profile?')) {
      try {
        await deleteFarm.mutateAsync({ id });
        toast({ title: 'Farm deleted' });
        queryClient.invalidateQueries({ queryKey: ['/api/farms'] as any });
      } catch (e) {
        toast({ variant: 'destructive', title: 'Failed to delete' });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-4 md:p-8 w-full space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-muted rounded"></div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-muted rounded-xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 w-full space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">My Farms</h1>
          <p className="text-muted-foreground mt-1">Manage your farm profiles and field data.</p>
        </div>
        <Link href="/farms/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> Add Farm
          </Button>
        </Link>
      </div>

      {farms && farms.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {farms.map((farm) => (
            <Card key={farm.id} className={`relative overflow-hidden transition-all hover:shadow-md ${farm.isPrimary ? 'border-primary ring-1 ring-primary/20' : ''}`}>
              {farm.isPrimary && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center shadow-sm">
                  <Shield className="w-3 h-3 mr-1" /> PRIMARY
                </div>
              )}
              
              <CardHeader className="pb-3 pt-6">
                <CardTitle className="text-xl font-bold flex items-center justify-between">
                  <div className="truncate pr-4">{farm.farmName}</div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <Link href={`/farms/${farm.id}/edit`}>
                        <DropdownMenuItem className="cursor-pointer">
                          <Edit className="w-4 h-4 mr-2" /> Edit Details
                        </DropdownMenuItem>
                      </Link>
                      {!farm.isPrimary && (
                        <DropdownMenuItem className="cursor-pointer" onClick={() => handleSetPrimary(farm.id)}>
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Set as Primary
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="cursor-pointer text-destructive focus:text-destructive" 
                        onClick={() => handleDelete(farm.id, farm.isPrimary)}
                        disabled={farm.isPrimary}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete Farm
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardTitle>
                <div className="flex items-center text-muted-foreground text-sm">
                  <MapPin className="w-4 h-4 mr-1" /> {farm.country} {farm.region ? `(${farm.region})` : ''}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Size</p>
                    <p className="font-medium text-foreground">{farm.farmSizeHectares} ha</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Method</p>
                    <p className="font-medium text-foreground capitalize">{farm.farmingMethod}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Soil</p>
                    <p className="font-medium text-foreground capitalize">{farm.soilType.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Water</p>
                    <p className="font-medium text-foreground capitalize">{farm.waterSource.replace('_', ' ')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed rounded-xl bg-card">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-medium text-foreground mb-2">No farms added</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            Add a farm profile to streamline your advisory requests.
          </p>
          <Link href="/farms/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Create First Farm
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
