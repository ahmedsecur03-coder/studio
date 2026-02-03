"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Mail, Phone, Twitter, Instagram, Linkedin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const socialLinks = [
  { Icon: Twitter, href: "#", name: "Twitter" },
  { Icon: Instagram, href: "#", name: "Instagram" },
  { Icon: Linkedin, href: "#", name: "LinkedIn" },
];

export default function ContactPage() {
  const { t } = useTranslation();

  return (
    <div className="container py-12 md:py-16">
      <Card className="mx-auto max-w-3xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl">{t('contact.title')}</CardTitle>
          <CardDescription>{t('contact.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 pt-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-4 rounded-lg border p-4">
              <Mail className="mt-1 h-6 w-6 text-primary" />
              <div>
                <h3 className="font-semibold">{t('contact.email')}</h3>
                <a href="mailto:contact@cobraaudio.com" className="text-muted-foreground hover:text-primary">
                  contact@cobraaudio.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-lg border p-4">
              <Phone className="mt-1 h-6 w-6 text-primary" />
              <div>
                <h3 className="font-semibold">{t('contact.phone')}</h3>
                <a href="tel:+971000000000" className="text-muted-foreground hover:text-primary ltr:tracking-widest">
                  +971 00 000 0000
                </a>
              </div>
            </div>
          </div>
          
          <div className="text-center">
             <h3 className="mb-4 font-semibold">{t('contact.socials')}</h3>
             <div className="flex justify-center gap-4">
                {socialLinks.map(({Icon, href, name}) => (
                  <Button key={name} variant="outline" size="icon" asChild>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      <Icon className="h-5 w-5" />
                      <span className="sr-only">{name}</span>
                    </a>
                  </Button>
                ))}
             </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
