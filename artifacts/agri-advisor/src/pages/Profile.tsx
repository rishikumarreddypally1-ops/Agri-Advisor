import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Globe, Save } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useUpdateMe } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  phoneNumber: z.string().optional(),
  preferredLanguage: z.string().min(2, "Language is required"),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const updateMe = useUpdateMe();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      phoneNumber: user?.phoneNumber || '',
      preferredLanguage: user?.preferredLanguage || 'en',
    },
  });

  const onSubmit = async (data: ProfileValues) => {
    try {
      await updateMe.mutateAsync({ data });
      toast({ title: 'Profile updated successfully' });
      // Reload page to refresh context, or AuthContext needs an update method.
      // For now, simple reload works or we just rely on the API success.
    } catch (e) {
      toast({ variant: 'destructive', title: 'Failed to update profile' });
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 w-full space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Account Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information and preferences.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        
        {/* Profile Card */}
        <Card className="md:col-span-1 shadow-sm h-fit">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center text-3xl font-bold mb-4">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold">{user.fullName}</h2>
            <p className="text-sm text-muted-foreground mb-4">{user.email}</p>
            <Badge className="capitalize px-3 py-1 text-sm">{user.role}</Badge>
            
            <div className="w-full mt-8 pt-6 border-t space-y-3 text-sm text-left">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="w-4 h-4" /> {user.email}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <Globe className="w-4 h-4" /> Language: {user.preferredLanguage.toUpperCase()}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <User className="w-4 h-4" /> Member since {new Date(user.createdAt).getFullYear()}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Edit Information</CardTitle>
            <CardDescription>Update your contact details and preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField control={form.control} name="fullName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number (Optional)</FormLabel>
                    <FormControl><Input placeholder="+1 234 567 890" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="preferredLanguage" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Language Code</FormLabel>
                    <FormControl><Input placeholder="en, fr, es, etc." {...field} /></FormControl>
                    <FormDescription className="text-xs text-muted-foreground mt-1">Used to translate your AI advisories.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="flex justify-end pt-4 border-t">
                  <Button type="submit" disabled={updateMe.isPending}>
                    {updateMe.isPending ? 'Saving...' : (
                      <><Save className="w-4 h-4 mr-2" /> Save Changes</>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
