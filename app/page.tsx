"use client";

import { NavigationLayout } from "@/components/navigation/navigation-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, UtensilsCrossed, QrCode, Zap, Shield, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();

  const features = [
    {
      icon: QrCode,
      title: "QR Ordering",
      description: "Contactless menu access and instant ordering",
      color: "from-blue-500/20 to-cyan-500/20",
    },
    {
      icon: Zap,
      title: "Real-Time",
      description: "Live order tracking from kitchen to table",
      color: "from-yellow-500/20 to-orange-500/20",
    },
    {
      icon: Shield,
      title: "Secure",
      description: "Enterprise-grade security and payment processing",
      color: "from-green-500/20 to-emerald-500/20",
    },
    {
      icon: TrendingUp,
      title: "Analytics",
      description: "Advanced insights and performance metrics",
      color: "from-purple-500/20 to-pink-500/20",
    },
  ];

  return (
    <NavigationLayout>
      <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12 lg:p-24 vh-fix relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-terracotta/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-charcoal/5 rounded-full blur-3xl animate-float [animation-delay:1s]" />
        </div>

        <div className="z-10 max-w-6xl w-full space-y-12 animate-slide-up-fade">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/20 mb-4">
              <Sparkles className="h-4 w-4 text-terracotta" />
              <span className="text-sm font-semibold text-charcoal/80">Modern Restaurant Management</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-center leading-tight">
              Welcome to{" "}
              <span className="gradient-text">SmartDiningOS</span>
            </h1>
            
            <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto px-4">
              The future of restaurant management. Streamline operations, delight customers, and grow your business.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                onClick={() => router.push("/discover")}
                className="group"
              >
                <UtensilsCrossed className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                Explore Restaurants
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => router.push("/auth/login")}
              >
                Get Started
              </Button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pt-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className="group glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300 cursor-pointer hover:-translate-y-1"
                  >
                    <CardContent className="p-6">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm`}>
                        <Icon className="h-7 w-7 text-terracotta" />
                      </div>
                      <h3 className="text-lg font-bold mb-2 text-charcoal group-hover:text-terracotta transition-colors">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </NavigationLayout>
  );
}
