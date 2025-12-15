import { useEffect } from "react";
import { BarLoader } from "react-spinners";
import useFetch from "@/hooks/use-fetch";
import { getMyJobs } from "@/api/apiJobs";
import { getApplications } from "@/api/apiApplication";
import { useWeb3 } from "@/contexts/Web3Context";
import JobCard from "@/components/job-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Briefcase, FileText, Clock, CheckCircle, XCircle, Wallet } from "lucide-react";

const MyJobs = () => {
  const { walletAddress, isConnected, isLoading } = useWeb3();
  
  // For now, assume recruiter role - in a real app you'd have role management
  // We'll show both views - posted jobs and applications
  const isRecruiter = true; // Could be based on user preference or on-chain role

  // Fetch jobs posted by this wallet (recruiter view)
  const {
    loading: loadingJobs,
    data: myJobs,
    fn: fnMyJobs,
  } = useFetch(getMyJobs, { recruiter_id: walletAddress });

  // Fetch applications by this wallet (candidate view)
  const {
    loading: loadingApplications,
    data: applications,
    fn: fnApplications,
  } = useFetch(getApplications, { user_id: walletAddress });

  useEffect(() => {
    if (walletAddress) {
      fnMyJobs();
      fnApplications();
    }
  }, [walletAddress]);

  // Clear sensitive data when wallet disconnects
  if (!walletAddress && isConnected === false) {
    if (myJobs?.length > 0 || applications?.length > 0) {
      // Force a re-render or redirect would handle this, 
      // but conditionally rendering based on walletAddress (which we already do below) is the React way.
      // The issue is likely the 'data' from useFetch persisting.
    }
  }

  if (isLoading) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  // Security check: If not connected, don't render ANYTHING potentially sensitive
  if (!isConnected || !walletAddress) {
    return null; 
  }

  // Count applications by status
  const applicationStats = applications?.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {}) || {};

  return (
    <div>
      <h1 className="gradient-title font-extrabold text-5xl sm:text-7xl text-center pb-8">
        My Dashboard
      </h1>

      {!walletAddress && (
        <Card className="mb-8 max-w-md mx-auto border-yellow-500">
          <CardContent className="p-6 text-center flex items-center gap-2 justify-center">
            <Wallet className="w-5 h-5 text-yellow-500" />
            <p className="text-yellow-500 font-medium">
              Please connect your MetaMask wallet to view your dashboard.
            </p>
          </CardContent>
        </Card>
      )}

      {walletAddress && (
        <Tabs defaultValue="posted" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="posted" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Posted Jobs ({myJobs?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              My Applications ({applications?.length || 0})
            </TabsTrigger>
          </TabsList>

          {/* Posted Jobs Tab */}
          <TabsContent value="posted">
            {loadingJobs && (
              <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
            )}

            {loadingJobs === false && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myJobs?.length ? (
                  myJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      isMyJob={true}
                      onJobAction={() => fnMyJobs()}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-10">
                    <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <p className="text-xl text-muted-foreground">No Jobs Posted Yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Post your first job to start receiving applications.
                    </p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications">
            {/* Application Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <FileText className="w-8 h-8 mx-auto text-blue-500 mb-2" />
                  <p className="text-2xl font-bold">{applications?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Total</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Clock className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
                  <p className="text-2xl font-bold">{applicationStats.applied || 0}</p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <CheckCircle className="w-8 h-8 mx-auto text-green-500 mb-2" />
                  <p className="text-2xl font-bold">{applicationStats.hired || 0}</p>
                  <p className="text-sm text-muted-foreground">Hired</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <XCircle className="w-8 h-8 mx-auto text-red-500 mb-2" />
                  <p className="text-2xl font-bold">{applicationStats.rejected || 0}</p>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                </CardContent>
              </Card>
            </div>

            {loadingApplications && (
              <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
            )}

            {loadingApplications === false && (
              <ApplicationsList applications={applications} />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

// Applications list component
const ApplicationsList = ({ applications }) => {
  if (!applications?.length) {
    return (
      <div className="text-center py-10">
        <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <p className="text-xl text-muted-foreground">No Applications Found</p>
        <p className="text-sm text-muted-foreground mt-2">
          Apply to jobs and your applications will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <Card key={application.id} className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="flex justify-between items-center">
              <span>{application.job?.title || `Job #${application.job_id}`}</span>
              <StatusBadge status={application.status} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Company</p>
                <p className="font-medium">{application.job?.company?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Applied On</p>
                <p className="font-medium">
                  {new Date(application.created_at).toLocaleDateString()}
                </p>
              </div>
              {application.skills && (
                <div className="col-span-2">
                  <p className="text-muted-foreground">Skills</p>
                  <p className="font-medium">{application.skills}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// Status badge component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    applied: { color: "bg-yellow-500/20 text-yellow-500", label: "Applied" },
    interviewing: { color: "bg-blue-500/20 text-blue-500", label: "Interviewing" },
    hired: { color: "bg-green-500/20 text-green-500", label: "Hired" },
    rejected: { color: "bg-red-500/20 text-red-500", label: "Rejected" },
  };

  const config = statusConfig[status] || statusConfig.applied;

  return (
    <Badge className={`${config.color} border-none`}>
      {config.label}
    </Badge>
  );
};

export default MyJobs;