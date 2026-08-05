import React, { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { useCreateFarm, useUpdateFarm, useGetFarm, getGetFarmQueryKey } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

const formSchema = z.object({
  farmName: z.string().min(2, "Farm name is required"),
  country: z.string().min(2, "Country is required"),
  region: z.string().optional(),
  farmSizeHectares: z.coerce.number().min(0.1, "Size must be > 0"),
  soilType: z.enum(['clay','sandy','loam','silt','sandy_loam','clay_loam','peat','chalky','unknown']),
  waterSource: z.enum(['rain_fed','irrigation_river','irrigation_borehole','irrigation_dam','mixed','none']),
  farmingMethod: z.enum(['conventional','organic','integrated','agroforestry','hydroponic']),
});

type FormValues = z.infer<typeof formSchema>;

export default function FarmForm() {
  const [, params] = useRoute('/farms/:id/edit');
  const isEdit = !!params?.id;
  const id = isEdit ? parseInt(params.id as string) : 0;
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: farm, isLoading: isFetching } = useGetFarm(id, { 
    query: { enabled: isEdit, queryKey: getGetFarmQueryKey(id) } 
  });
  
  const createMutation = useCreateFarm();
  const updateMutation = useUpdateFarm();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      farmName: '', country: '', region: '', farmSizeHectares: 1, 
      soilType: 'loam', waterSource: 'rain_fed', farmingMethod: 'conventional'
    },
  });

  const initializedForId = useRef<number | null>(null);

  useEffect(() => {
    if (isEdit && farm && initializedForId.current !== id) {
      initializedForId.current = id;
      form.reset({
        farmName: farm.farmName,
        country: farm.country,
        region: farm.region || '',
        farmSizeHectares: farm.farmSizeHectares,
        soilType: farm.soilType as any,
        waterSource: farm.waterSource as any,
        farmingMethod: farm.farmingMethod as any,
      });
    }
  }, [farm, isEdit, id, form]);

  const onSubmit = async (data: FormValues) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id, data });
        toast({ title: 'Farm updated successfully' });
      } else {
        await createMutation.mutateAsync({ data });
        toast({ title: 'Farm created successfully' });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/farms'] as any });
      setLocation('/farms');
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving farm',
        description: e?.data?.error || 'Unknown error occurred',
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEdit && isFetching) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 w-full">
      <div className="mb-8 flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => setLocation('/farms')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="font-serif text-3xl font-bold">{isEdit ? 'Edit Farm' : 'New Farm'}</h1>
          <p className="text-muted-foreground mt-1">Configure your field details for better AI insights.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6 md:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid gap-6 md:grid-cols-2">
                <FormField control={form.control} name="farmName" render={({ field }) => (
                  <FormItem className="md:col-span-2"><FormLabel>Farm Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="country" render={({ field }) => (
                  <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="region" render={({ field }) => (
                  <FormItem><FormLabel>Region / State (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="farmSizeHectares" render={({ field }) => (
                  <FormItem><FormLabel>Farm Size (Hectares)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="soilType" render={({ field }) => (
                  <FormItem><FormLabel>Soil Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select soil" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {['clay','sandy','loam','silt','sandy_loam','clay_loam','peat','chalky','unknown'].map(t => 
                          <SelectItem key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="waterSource" render={({ field }) => (
                  <FormItem><FormLabel>Water Source</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {['rain_fed','irrigation_river','irrigation_borehole','irrigation_dam','mixed','none'].map(t => 
                          <SelectItem key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="farmingMethod" render={({ field }) => (
                  <FormItem><FormLabel>Farming Method</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {['conventional','organic','integrated','agroforestry','hydroponic'].map(t => 
                          <SelectItem key={t} value={t}>{t.replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex justify-end pt-6 border-t">
                <Button type="button" variant="outline" className="mr-4" onClick={() => setLocation('/farms')}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Saving...' : 'Save Farm'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
