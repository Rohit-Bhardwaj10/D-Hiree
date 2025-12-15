import { Navigate, useLocation } from "react-router-dom";
import { useWeb3 } from "@/contexts/Web3Context";
import { BarLoader } from "react-spinners";

const ProtectedRoute = ({ children }) => {
  const { walletAddress, isLoading, isConnected } = useWeb3();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <BarLoader color="#36d7b7" width={200} />
      </div>
    );
  }

  if (!isConnected || !walletAddress) {
    // Redirect to home (which has the connect button) if not connected
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;