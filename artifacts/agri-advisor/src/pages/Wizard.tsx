import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation } from 'wouter';
import { Sprout, ChevronRight, ChevronLeft, Map, Droplets, ThermometerSun, CheckCircle2, Loader2 } from 'lucide-react';
import { useCreateAdvisory, AdvisoryInputGrowthStage, AdvisoryInputUrgencyLevel, AdvisoryInputIrrigationMethod } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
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
import { Slider } from '@/components/ui/slider';

const wizardSchema = z.object({
  // Step 1
  farmName: z.string().min(2, "Farm name is required"),
  country: z.string().min(2, "Country is required"),
  region: z.string().optional(),
  farmSizeHectares: z.coerce.number().min(0.1, "Size must be > 0"),
  soilType: z.string().min(1, "Select soil type"),
  waterSource: z.string().min(1, "Select water source"),
  farmingMethod: z.string().min(1, "Select farming method"),
  
  // Step 2
  cropType: z.string().min(2, "Crop type is required"),
  cropVariety: z.string().optional(),
  plantingDate: z.string().min(1, "Planting date is required"),
  growthStage: z.nativeEnum(AdvisoryInputGrowthStage, { required_error: "Select growth stage" }),
  areaUnderCropHectares: z.coerce.number().min(0.1, "Area must be > 0").optional(),
  
  // Step 3
  symptomsDescription: z.string().min(20, "Please provide at least 20 characters describing the symptoms"),
  affectedAreaPercent: z.number().min(0).max(100),
  symptomOnsetDate: z.string().min(1, "Symptom onset date is required"),
  observedPestsOrDiseases: z.array(z.string()).optional(),
  
  // Step 4
  temperatureMinCelsius: z.coerce.number(),
  temperatureMaxCelsius: z.coerce.number(),
  rainfallLast30DaysMm: z.coerce.number().min(0),
  humidityPercent: z.coerce.number().min(0).max(100),
  irrigationMethod: z.nativeEnum(AdvisoryInputIrrigationMethod, { required_error: "Select irrigation method" }),
  lastFertilizerType: z.string().optional(),
  lastFertilizerDate: z.string().optional(),
  lastFertilizerAmountKgPerHa: z.coerce.number().optional().or(z.literal(0)),
  
  // Step 5
  advisoryGoals: z.array(z.string()).min(1, "Select at least one goal"),
  urgencyLevel: z.nativeEnum(AdvisoryInputUrgencyLevel),
  preferredLanguage: z.string().default("en"),
  additionalContext: z.string().optional(),
});

type WizardValues = z.infer<typeof wizardSchema>;

const STEPS = [
  { id: 1, title: 'Farm Context', icon: Map },
  { id: 2, title: 'Crop Details', icon: Sprout },
  { id: 3, title: 'Observations', icon: ThermometerSun },
  { id: 4, title: 'Environment', icon: Droplets },
  { id: 5, title: 'Goals', icon: CheckCircle2 },
];

export default function Wizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createAdvisory = useCreateAdvisory();

  const methods = useForm<WizardValues>({
    resolver: zodResolver(wizardSchema),
    defaultValues: {
      farmName: '', country: '', region: '', farmSizeHectares: 1, soilType: 'loam', waterSource: 'rain_fed', farmingMethod: 'conventional',
      cropType: '', cropVariety: '', plantingDate: new Date().toISOString().split('T')[0], growthStage: 'vegetative',
      symptomsDescription: '', affectedAreaPercent: 10, symptomOnsetDate: new Date().toISOString().split('T')[0], observedPestsOrDiseases: [],
      temperatureMinCelsius: 15, temperatureMaxCelsius: 28, rainfallLast30DaysMm: 50, humidityPercent: 60, irrigationMethod: 'none',
      advisoryGoals: [], urgencyLevel: 'medium', preferredLanguage: 'en',
    },
    mode: 'onChange',
  });

  const { trigger, handleSubmit, formState: { errors } } = methods;

  const handleNext = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 1) fieldsToValidate = ['farmName', 'country', 'farmSizeHectares', 'soilType', 'waterSource', 'farmingMethod'];
    if (currentStep === 2) fieldsToValidate = ['cropType', 'plantingDate', 'growthStage', 'areaUnderCropHectares'];
    if (currentStep === 3) fieldsToValidate = ['symptomsDescription', 'affectedAreaPercent', 'symptomOnsetDate'];
    if (currentStep === 4) fieldsToValidate = ['temperatureMinCelsius', 'temperatureMaxCelsius', 'rainfallLast30DaysMm', 'humidityPercent', 'irrigationMethod'];

    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) {
      setCurrentStep(s => Math.min(s + 1, STEPS.length));
    }
  };

  const handlePrev = () => {
    setCurrentStep(s => Math.max(s - 1, 1));
  };

  const onSubmit = async (data: WizardValues) => {
    try {
      const result = await createAdvisory.mutateAsync({ 
        data: {
          ...data,
          lastFertilizerAmountKgPerHa: data.lastFertilizerAmountKgPerHa === 0 ? null : data.lastFertilizerAmountKgPerHa
        }
      });
      toast({ title: 'Advisory Generated', description: 'AI analysis complete.' });
      setLocation(`/advisory/${result.id}`);
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to generate',
        description: e?.data?.error || 'An error occurred during analysis.'
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 w-full">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold">New Advisory</h1>
        <p className="text-muted-foreground">Get AI-powered diagnosis and treatment recommendations</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2 rounded-full -z-10"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full -z-10 transition-all duration-300"
          style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
        ></div>
        <div className="flex justify-between">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 bg-background transition-colors
                  ${isActive ? 'border-primary text-primary shadow-sm' : 
                    isCompleted ? 'border-primary bg-primary text-primary-foreground' : 'border-muted text-muted-foreground'}
                `}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-xs mt-2 font-medium hidden sm:block ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
        {createAdvisory.isPending ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-6">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
              <Sprout className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-foreground">AgriAdvisor AI is analyzing your crop situation...</h3>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">Cross-referencing symptoms, environmental data, and growth stages across our agricultural database.</p>
            </div>
          </div>
        ) : (
          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {/* STEP 1: FARM CONTEXT */}
              <div className={currentStep === 1 ? 'block' : 'hidden'}>
                <h2 className="text-xl font-bold mb-6">Farm Context</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  <FormField control={methods.control} name="farmName" render={({ field }) => (
                    <FormItem><FormLabel>Farm Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="country" render={({ field }) => (
                    <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="region" render={({ field }) => (
                    <FormItem><FormLabel>Region / State (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="farmSizeHectares" render={({ field }) => (
                    <FormItem><FormLabel>Farm Size (Hectares)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="soilType" render={({ field }) => (
                    <FormItem><FormLabel>Soil Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                  <FormField control={methods.control} name="waterSource" render={({ field }) => (
                    <FormItem><FormLabel>Water Source</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                  <FormField control={methods.control} name="farmingMethod" render={({ field }) => (
                    <FormItem><FormLabel>Farming Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
              </div>

              {/* STEP 2: CROP DETAILS */}
              <div className={currentStep === 2 ? 'block' : 'hidden'}>
                <h2 className="text-xl font-bold mb-6">Crop Details</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  <FormField control={methods.control} name="cropType" render={({ field }) => (
                    <FormItem><FormLabel>Crop Type</FormLabel><FormControl><Input placeholder="e.g. Maize, Tomato, Coffee" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="cropVariety" render={({ field }) => (
                    <FormItem><FormLabel>Variety (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="plantingDate" render={({ field }) => (
                    <FormItem><FormLabel>Planting Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="growthStage" render={({ field }) => (
                    <FormItem><FormLabel>Growth Stage</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {Object.values(AdvisoryInputGrowthStage).map(t => 
                            <SelectItem key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={methods.control} name="areaUnderCropHectares" render={({ field }) => (
                    <FormItem><FormLabel>Area Under Crop (Hectares)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </div>

              {/* STEP 3: OBSERVATIONS */}
              <div className={currentStep === 3 ? 'block' : 'hidden'}>
                <h2 className="text-xl font-bold mb-6">Observations</h2>
                <div className="space-y-6">
                  <FormField control={methods.control} name="symptomsDescription" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Symptoms Description (Min 20 chars)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe what you see on the leaves, stems, roots, or fruits..." className="h-32" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField control={methods.control} name="symptomOnsetDate" render={({ field }) => (
                      <FormItem><FormLabel>When did symptoms start?</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={methods.control} name="affectedAreaPercent" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex justify-between">Affected Area <span>{field.value}%</span></FormLabel>
                        <FormControl>
                          <Slider value={[field.value]} max={100} step={1} onValueChange={(vals) => field.onChange(vals[0])} className="py-4" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  
                  <FormField control={methods.control} name="observedPestsOrDiseases" render={() => (
                    <FormItem>
                      <FormLabel className="mb-3 block">Suspected Pests/Diseases (Optional)</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {['Aphids', 'Armyworms', 'Whiteflies', 'Spider Mites', 'Early Blight', 'Late Blight', 'Rust', 'Nitrogen Deficiency', 'Drought Stress'].map((item) => (
                          <FormField key={item} control={methods.control} name="observedPestsOrDiseases" render={({ field }) => {
                            return (
                              <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3 shadow-sm bg-background">
                                <FormControl>
                                  <Checkbox checked={field.value?.includes(item)} onCheckedChange={(checked) => {
                                      const current = field.value || [];
                                      return checked ? field.onChange([...current, item]) : field.onChange(current.filter((val) => val !== item));
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal text-sm">{item}</FormLabel>
                              </FormItem>
                            )
                          }} />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* STEP 4: ENVIRONMENT */}
              <div className={currentStep === 4 ? 'block' : 'hidden'}>
                <h2 className="text-xl font-bold mb-6">Environment</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  <FormField control={methods.control} name="temperatureMinCelsius" render={({ field }) => (
                    <FormItem><FormLabel>Min Temp (°C)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="temperatureMaxCelsius" render={({ field }) => (
                    <FormItem><FormLabel>Max Temp (°C)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="rainfallLast30DaysMm" render={({ field }) => (
                    <FormItem><FormLabel>Rainfall (last 30d, mm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="humidityPercent" render={({ field }) => (
                    <FormItem><FormLabel>Avg Humidity (%)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={methods.control} name="irrigationMethod" render={({ field }) => (
                    <FormItem><FormLabel>Irrigation Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {Object.values(AdvisoryInputIrrigationMethod).map(t => 
                            <SelectItem key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  <div className="col-span-1 md:col-span-2 mt-4 pt-4 border-t">
                    <h3 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wider">Recent Fertilization (Optional)</h3>
                    <div className="grid gap-6 md:grid-cols-3">
                      <FormField control={methods.control} name="lastFertilizerType" render={({ field }) => (
                        <FormItem><FormLabel>Fertilizer Type</FormLabel><FormControl><Input placeholder="e.g. NPK 17-17-17" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={methods.control} name="lastFertilizerDate" render={({ field }) => (
                        <FormItem><FormLabel>Application Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={methods.control} name="lastFertilizerAmountKgPerHa" render={({ field }) => (
                        <FormItem><FormLabel>Amount (kg/ha)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 5: GOALS */}
              <div className={currentStep === 5 ? 'block' : 'hidden'}>
                <h2 className="text-xl font-bold mb-6">Goals & Finalization</h2>
                <div className="space-y-6">
                  
                  <FormField control={methods.control} name="advisoryGoals" render={() => (
                    <FormItem>
                      <FormLabel className="mb-3 block text-base">What are you looking to achieve? (Select at least 1)</FormLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          {id: 'disease_diagnosis', label: 'Disease Diagnosis'},
                          {id: 'pest_identification', label: 'Pest Identification'},
                          {id: 'fertilization_plan', label: 'Fertilization Plan'},
                          {id: 'irrigation_advisory', label: 'Irrigation Advisory'},
                          {id: 'general_crop_management', label: 'General Management'}
                        ].map((item) => (
                          <FormField key={item.id} control={methods.control} name="advisoryGoals" render={({ field }) => {
                            return (
                              <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm bg-background hover:bg-muted/30 cursor-pointer transition-colors">
                                <FormControl>
                                  <Checkbox checked={field.value?.includes(item.id)} onCheckedChange={(checked) => {
                                      const current = field.value || [];
                                      return checked ? field.onChange([...current, item.id]) : field.onChange(current.filter((val) => val !== item.id));
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer w-full">{item.label}</FormLabel>
                              </FormItem>
                            )
                          }} />
                        ))}
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )} />

                  <div className="grid gap-6 md:grid-cols-2 mt-6">
                    <FormField control={methods.control} name="urgencyLevel" render={({ field }) => (
                      <FormItem><FormLabel>Urgency Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select urgency" /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low - Routine Check</SelectItem>
                            <SelectItem value="medium">Medium - Soon</SelectItem>
                            <SelectItem value="high">High - Immediate Attention</SelectItem>
                            <SelectItem value="critical">Critical - Emergency</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    
                    <FormField control={methods.control} name="additionalContext" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Any other details..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t mt-8">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handlePrev}
                  disabled={currentStep === 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                
                {currentStep < STEPS.length ? (
                  <Button type="button" onClick={handleNext}>
                    Next Step <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={createAdvisory.isPending}>
                    {createAdvisory.isPending ? 'Generating...' : 'Generate Advisory'}
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        )}
      </div>
    </div>
  );
}
