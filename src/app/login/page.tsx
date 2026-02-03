'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useTranslation } from '@/hooks/use-translation';


const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  
  useEffect(() => {
    if (!isUserLoading && user) {
        if (user.email === 'admin@gmail.com') {
            router.replace('/admin');
        } else {
            router.replace('/my-requests');
        }
    }
  }, [user, isUserLoading, router]);

  const onSubmit = async (data: LoginFormValues) => {
    if (!auth) return;
    setIsSubmitting(true);

    // Special case for admin login, we don't try to create it with a user-provided password
    if (data.email === 'admin@gmail.com') {
      try {
        await signInWithEmailAndPassword(auth, data.email, data.password);
      } catch (error: any) {
        // If admin doesn't exist, try creating it with the known password
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
             try {
                 await createUserWithEmailAndPassword(auth, data.email, "100200300");
                 // Now try to sign in with the password we just created
                 await signInWithEmailAndPassword(auth, data.email, "100200300");
             } catch (e) {
                  toast({ variant: 'destructive', title: 'Login Failed', description: "Incorrect admin password." });
             }
        } else {
             toast({ variant: 'destructive', title: 'Login Failed', description: error.message });
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Standard user flow: try to sign up, if they exist, sign them in.
    try {
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: "Account Created",
        description: "Your account has been created successfully. You are now logged in.",
      });
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        // This is the login path
        try {
          await signInWithEmailAndPassword(auth, data.email, data.password);
          // Success, useEffect will redirect
        } catch (signInError: any) {
          toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: "Incorrect password. Please try again.",
          });
        }
      } else {
        // This is a real sign up error
        toast({
          variant: 'destructive',
          title: 'Sign Up Failed',
          description: error.message || 'Could not create your account.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isUserLoading || user) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center py-12">
      <Card className="mx-auto w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">{t('login.title')}</CardTitle>
          <CardDescription>{t('login.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="email">{t('login.email_label')}</Label>
                      <FormControl>
                        <Input
                          id="email"
                          type="email"
                          placeholder="email@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="password">{t('login.password_label')}</Label>
                      <FormControl>
                        <Input id="password" type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                  {t('login.submit_button')}
                </Button>
              </form>
            </Form>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
