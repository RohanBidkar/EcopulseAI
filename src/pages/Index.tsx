import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Leaf, Zap, BarChart3, Brain, ArrowRight } from "lucide-react";
import GlobalImpactCounter from "@/components/GlobalImpactCounter";
import EcoPlusLogo from "@/components/EcoPlusLogo";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/design");
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-gray-900 dark:via-emerald-950 dark:to-teal-950 relative">
      {/* Animated gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-400/30 to-teal-400/30 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-cyan-400/30 to-blue-400/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">

        <div className="text-center max-w-4xl mx-auto space-y-8 mt-20 animate-in fade-in zoom-in-95 duration-1000">
          <div className="animate-in fade-in slide-in-from-top-8 duration-1000 delay-200">
            <EcoPlusLogo />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
            Predict & Prevent
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">Energy Waste</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
            AI-powered sustainability dashboard that helps you monitor, analyze, and reduce your
            energy and water consumption in real-time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-700">
            <Button size="lg" onClick={() => navigate("/auth")} className="group bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg hover:shadow-2xl hover:shadow-emerald-500/50 hover:scale-105 transition-all duration-300">
              Get Started
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")} className="hover:scale-105 transition-all duration-300 hover:shadow-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
              View Demo
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-1000">
          <div className="text-center space-y-4 p-6 rounded-2xl glass-card border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 group-hover:shadow-emerald-500/50 transition-all duration-500">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold">AI Predictions</h3>
            <p className="text-muted-foreground">
              Get intelligent insights and recommendations to optimize your resource usage
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl glass-card border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 group-hover:shadow-emerald-500/50 transition-all duration-500">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold">Real-time Monitoring</h3>
            <p className="text-muted-foreground">
              Track your energy and water consumption with live updates and alerts
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl glass-card border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500 group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 group-hover:shadow-emerald-500/50 transition-all duration-500">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold">Detailed Analytics</h3>
            <p className="text-muted-foreground">
              Visualize trends, set goals, and measure your environmental impact
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-32">
          <GlobalImpactCounter />
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-12">Why EcoPulse AI?</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">15-30%</div>
              <div className="text-muted-foreground">Average Savings</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">Real-time</div>
              <div className="text-muted-foreground">Monitoring</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">AI-Powered</div>
              <div className="text-muted-foreground">Insights</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-64 text-center p-12 rounded-3xl glass-card border border-white/30 shadow-2xl hover:scale-105 transition-all duration-500 animate-in fade-in zoom-in-95 duration-1000">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Start Saving?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join EcoPulse AI today and take control of your environmental impact with
            AI-powered sustainability insights.
          </p>
          <Button size="lg" onClick={() => navigate("/auth")}>
            Create Free Account
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">© 2025 EcoPulse AI.</p>
            <Button variant="link" onClick={() => navigate("/about-ai")} className="text-sm">
              About Our AI Technology
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;