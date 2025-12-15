import { useEffect } from "react";
import { BarLoader } from "react-spinners";
import useFetch from "@/hooks/use-fetch";
import { getSavedJobs } from "@/api/apiJobs";
import { useWeb3 } from "@/contexts/Web3Context";
import JobCard from "@/components/job-card";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Bookmark, Wallet } from "lucide-react";

const SavedJobs = () => {
  const { walletAddress, isLoading } = useWeb3();

  const {
    loading: loadingSavedJobs,
    data: savedJobs,
    fn: fnSavedJobs,
  } = useFetch(getSavedJobs, { user_id: walletAddress });

  useEffect(() => {
    if (walletAddress) {
      fnSavedJobs();
    }
  }, [walletAddress]);

  if (isLoading) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  // Security check: If not connected, don't render ANYTHING potentially sensitive
  if (!walletAddress) {
    return null; 
  }

  return (
    <div>
      <h1 className="gradient-title font-extrabold text-5xl sm:text-7xl text-center pb-8">
        Saved Jobs
      </h1>

      {!walletAddress && (
        <Card className="mb-8 max-w-md mx-auto border-yellow-500">
          <CardContent className="p-6 text-center flex items-center gap-2 justify-center">
            <Wallet className="w-5 h-5 text-yellow-500" />
            <p className="text-yellow-500 font-medium">
              Please connect your MetaMask wallet to view your saved jobs.
            </p>
          </CardContent>
        </Card>
      )}

      {loadingSavedJobs && (
        <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
      )}

      {loadingSavedJobs === false && (
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedJobs?.length ? (
            savedJobs.map((saved) => (
              <JobCard
                key={saved.job_id}
                job={saved.job}
                savedInit={true}
                onJobAction={() => fnSavedJobs()}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-16">
              <div className="relative inline-block mb-6">
                <Bookmark className="w-20 h-20 text-muted-foreground" />
                <Heart className="w-8 h-8 text-red-500 absolute -bottom-1 -right-1" />
              </div>
              <p className="text-2xl font-semibold text-muted-foreground mb-2">
                No Saved Jobs Yet
              </p>
              <p className="text-muted-foreground max-w-md mx-auto">
                When you find a job you like, click the heart icon to save it here for later.
                Your saved jobs are stored on the blockchain and linked to your wallet.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
