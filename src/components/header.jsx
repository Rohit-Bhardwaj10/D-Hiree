import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { BriefcaseBusiness, Heart, PenBox, UserCircle, DollarSign, LogOut } from "lucide-react";
import { useWeb3 } from "@/contexts/Web3Context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const { walletAddress, connectWallet, disconnectWallet, isConnected } = useWeb3();

  const formatAddress = (addr) => {
    return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";
  };

  return (
    <nav className="py-4 flex justify-between items-center">
      <Link to="/">
        <img src="/logo.png" className="h-20" alt="Hirrd Logo" />
      </Link>

      <div className="flex gap-8 items-center">
        {!isConnected ? (
          <Button variant="outline" onClick={connectWallet}>
            Connect Wallet
          </Button>
        ) : (
          <>
            <Link to="/jobs">
              <Button variant="destructive" className="rounded-none">
                <PenBox size={20} className="mr-2" />
                Post a Job
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-2 cursor-pointer hover:underline font-mono font-bold">
                  <UserCircle size={28} />
                  <span>{formatAddress(walletAddress)}</span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/myjobs" className="flex items-center cursor-pointer">
                    <BriefcaseBusiness size={16} className="mr-2" />
                    My Jobs
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/saved-jobs" className="flex items-center cursor-pointer">
                    <Heart size={16} className="mr-2" />
                    Saved Jobs
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/payments" className="flex items-center cursor-pointer">
                    <DollarSign size={16} className="mr-2" />
                    Payments
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={disconnectWallet}
                  className="text-red-500 cursor-pointer focus:text-red-500 focus:bg-red-500/10"
                >
                  <LogOut size={16} className="mr-2" />
                  Disconnect Wallet
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </nav>
  );
};

export default Header;
