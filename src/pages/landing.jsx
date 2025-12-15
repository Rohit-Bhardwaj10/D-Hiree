import { useEffect, useState } from "react";
import { getFaqs } from "@/api/apiCompanies";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link, useNavigate } from "react-router-dom";
import { 
  Briefcase, 
  Shield, 
  Code2, 
  Wallet, 
  Lock,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { useWeb3 } from "@/contexts/Web3Context";

const LandingPage = () => {
  const [faqs, setFaqs] = useState([]);
  const { connectWallet, isConnected } = useWeb3();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const faqsData = await getFaqs();
      if (faqsData) setFaqs(faqsData);
    };
    fetchData();
  }, []);

  const handlePostProject = async () => {
    if (isConnected) {
      navigate('/jobs');
    } else {
      await connectWallet();
      // If wallet connects successfully, the useEffect/state change might not trigger nav instantly
      // But typically user will have to click again or we can check isConnected in useEffect
    }
  };
  
  // Navigate when connected if the intention was to post
  // (Simplified for now - user just clicks again or connect opens wallet)

  return (
    <main className="flex flex-col gap-16 sm:gap-24 py-10 sm:py-20 px-4">
      {/* Hero Section */}
      <section className="text-center space-y-8 max-w-5xl mx-auto relative">
        
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-foreground text-sm font-medium border border-border mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <Shield className="w-4 h-4" />
            <span>Web3 Secured Freelance Platform</span>
          </div>
          
          <h1 className="flex flex-col items-center justify-center gradient-title font-extrabold text-5xl sm:text-7xl lg:text-8xl tracking-tighter leading-tight">
            Decentralized Work
            <span className="flex items-center gap-2 sm:gap-6 text-foreground">
              Future of Coding
            </span>
          </h1>
          
          <p className="text-muted-foreground font-mono text-sm sm:text-xl max-w-2xl mx-auto leading-relaxed">
            The first trustless marketplace for software development. 
            Connect with elite developers globally via smart contracts. 
            Zero platform fees, instant crypto payments, and verified reputation.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
          <Link to={"/jobListing"}>
            <Button variant="blue" size="xl" className="font-bold min-w-[200px] h-14 text-lg">
              Find Developer Jobs
            </Button>
          </Link>
          
          <Button 
            variant="outline" 
            size="xl" 
            className="font-bold min-w-[200px] h-14 text-lg border-2"
            onClick={handlePostProject}
          >
            Post a Project
          </Button>
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 text-center border-t border-gray-800/50 mt-12">
          <div className="space-y-1">
            <p className="text-3xl font-bold">100%</p>
            <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono">On-Chain</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold">0%</p>
            <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono">Platform Fees</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold">Instant</p>
            <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono">Settlements</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-bold">Secure</p>
            <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono">Escrows</p>
          </div>
        </div>
      </section>

      {/* Tech Stack Grid Replacement */}
      <section className="py-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Built for the Modern Web</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Supporting all major blockchain and software development stacks. 
            From Solidity to React, Rust to Python.
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
          {['React', 'Solidity', 'Rust', 'Node.js', 'Python', 'Go', 'TypeScript', 'Next.js', 'Ethereum', 'Polygon', 'IPFS', 'Hardhat'].map((tech) => (
            <div key={tech} className="flex items-center justify-center p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 transition-colors cursor-default group">
              <span className="font-mono font-medium text-muted-foreground group-hover:text-foreground transition-colors">{tech}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto w-full">
        <Card className="bg-gradient-to-b from-gray-900 to-transparent border-gray-800 hover:border-blue-500/50 transition-all duration-300">
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-blue-500" />
            </div>
            <CardTitle className="font-bold text-xl">Trustless Escrows</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed">
            Funds are locked in smart contracts and only released when you verify the work. No middlemen, no disputes, just code is law.
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-b from-gray-900 to-transparent border-gray-800 hover:border-green-500/50 transition-all duration-300">
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-4">
              <Wallet className="w-6 h-6 text-green-500" />
            </div>
            <CardTitle className="font-bold text-xl">Crypto Payments</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed">
            Get paid instantly in ETH, USDC, or DAI. No bank delays, no international wire fees, no currency conversion headaches.
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-b from-gray-900 to-transparent border-gray-800 hover:border-purple-500/50 transition-all duration-300">
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4">
              <Code2 className="w-6 h-6 text-purple-500" />
            </div>
            <CardTitle className="font-bold text-xl">Verified Code</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed">
            Every project is recorded on-chain. Build a verifiable portfolio that proves your skills better than any resume.
          </CardContent>
        </Card>
      </section>

      {/* For Developers / For Clients Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto w-full mt-10 items-stretch">
        <div className="relative group overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/30 p-8 sm:p-12 hover:border-blue-500/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-50">
            <Code2 className="w-24 h-24 text-blue-500/10" />
          </div>
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <span className="text-blue-500">For Developers</span>
          </h3>
          <ul className="space-y-4 text-muted-foreground">
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
              <span>Earn 100% of your rate - 0% platform fees</span>
            </li>
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
              <span>Instant payouts upon code approval</span>
            </li>
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
              <span>Build an immutable on-chain reputation</span>
            </li>
          </ul>
          <div className="mt-8">
            <Link to="/jobListing" className="inline-flex items-center text-blue-500 hover:text-blue-400 font-medium">
              Start Earning <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>

        <div className="relative group overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/30 p-8 sm:p-12 hover:border-purple-500/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-50">
            <Briefcase className="w-24 h-24 text-purple-500/10" />
          </div>
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <span className="text-purple-500">For Clients</span>
          </h3>
          <ul className="space-y-4 text-muted-foreground">
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0 mt-1" />
              <span>Access global top 1% developer talent</span>
            </li>
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0 mt-1" />
              <span>Secure your funds in smart contract escrows</span>
            </li>
            <li className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0 mt-1" />
              <span>Automated IP rights transfer via NFT</span>
            </li>
          </ul>
          <div className="mt-8">
            <Link to="/jobs" className="inline-flex items-center text-purple-500 hover:text-purple-400 font-medium">
              Hire Talent <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto w-full mt-10">
        <h2 className="text-3xl font-bold text-center mb-2">Frequently Asked Questions</h2>
        <p className="text-center text-muted-foreground mb-8">Everything you need to know about decentralized hiring</p>
        <Accordion type="multiple" className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index + 1}`}>
              <AccordionTrigger className="text-left py-4 hover:no-underline hover:text-blue-500 transition-colors">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-4">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </main>
  );
};

export default LandingPage;