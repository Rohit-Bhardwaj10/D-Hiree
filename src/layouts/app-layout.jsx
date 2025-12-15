import Header from "@/components/header";
import { Outlet } from "react-router-dom";
import { Github, Twitter, Linkedin, Heart } from "lucide-react";

const AppLayout = () => {
  return (
    <div>
      <div className="grid-background"></div>
      <main className="min-h-screen container mx-auto px-4">
        <Header />
        <Outlet />
      </main>
      
      <footer className="mt-20 border-t border-gray-800 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="font-bold text-lg gradient-title">DHiree</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                The world's first decentralized job marketplace secured by Ethereum smart contracts. 
                Connecting talent with opportunity, trustlessly.
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider">Platform</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/jobListing" className="hover:text-primary transition-colors">Find Jobs</a></li>
                <li><a href="/jobs" className="hover:text-primary transition-colors">Post a Job</a></li>
                <li><a href="/payments" className="hover:text-primary transition-colors">Smart Escrow</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider">Connect</h3>
              <div className="flex gap-4">
                <a href="https://x.com/whoisrohit45" className="text-muted-foreground hover:text-blue-500 transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="https://github.com/Rohit-Bhardwaj10" className="text-muted-foreground hover:text-gray-100 transition-colors">
                  <Github className="w-5 h-5" />
                </a>
                <a href="https://www.linkedin.com/in/dev-rohitbhardwaj/" className="text-muted-foreground hover:text-blue-700 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} DHiree. All rights reserved.
            </p>
            <div className="flex items-center gap-2 text-sm font-medium">
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-500 fill-red-500 animate-pulse" />
              <span>by <span className="text-primary font-bold">Rohit Bhardwaj</span></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
