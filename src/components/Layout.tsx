import { ReactNode, useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Leaf, LayoutDashboard, MessageSquare, BarChart3, Settings, LogOut, FileText, Trophy, Users, Sparkles, Target, Home, MessagesSquare, TrendingUp, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Bell from "./notifications/Bell";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "You have been successfully signed out.",
    });
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Leaf className="w-12 h-12 text-primary animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { path: "/design", icon: Sparkles, label: "Design" },
    { path: "/predict", icon: TrendingUp, label: "Predict" },
    { path: "/house-planning", icon: Home, label: "House Plan" },
    { path: "/smart-city", icon: Building2, label: "Smart City" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-gray-900 dark:via-emerald-950 dark:to-teal-950">
      {/* iOS-style gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-gradient-to-br from-teal-400/15 to-emerald-400/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }} />
      </div>

      <nav className="sticky top-0 z-50 ios-blur border-b border-white/20 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/design" className="flex items-center space-x-2.5 group">
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg transition-all duration-500 group-hover:scale-110">
                <Leaf className="w-5 h-5 text-white transition-transform duration-500 group-hover:rotate-12" />
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">EcoPulse AI</span>
            </Link>

            <div className="hidden md:flex items-center space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant="ghost"
                      className={`relative flex items-center space-x-2 rounded-xl transition-all duration-300 group ${
                        isActive 
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-xl hover:from-emerald-600 hover:to-teal-700' 
                          : 'hover:bg-emerald-100 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                      <span className="font-semibold">{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="transition-all duration-300 hover:scale-110">
                <Bell />
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleSignOut}
                className="transition-all duration-300 hover:scale-110 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 group"
              >
                <LogOut className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative container mx-auto px-4 py-8 pb-24 md:pb-8 animate-in fade-in duration-700">{children}</main>

      {/* iOS-style Floating Chat Button */}
      <Link 
        to="/chat"
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-40 w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
      >
        <MessagesSquare className="w-7 h-7 transition-transform duration-300 group-hover:scale-110" />
      </Link>

      {/* iOS-style Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 ios-blur border-t border-white/20 z-50 shadow-lg">
        <div className="flex items-center justify-around py-3 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className="flex flex-col items-center p-2 min-w-[60px] transition-all duration-300 group"
              >
                <div className={`p-2.5 rounded-2xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg' 
                    : 'text-gray-600 dark:text-gray-400 group-hover:bg-white/30 dark:group-hover:bg-white/10'
                }`}>
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                </div>
                <span className={`text-xs mt-1.5 font-medium transition-all duration-300 ${
                  isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;