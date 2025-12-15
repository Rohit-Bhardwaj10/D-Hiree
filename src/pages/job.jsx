import { useEffect } from "react";
import { BarLoader } from "react-spinners";
import MDEditor from "@uiw/react-md-editor";
import { useParams } from "react-router-dom";
import { 
  Briefcase, 
  DoorClosed, 
  DoorOpen, 
  MapPinIcon, 
  Laptop, 
  UserCheck,
  Calendar,
  Users
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApplyJobDrawer } from "@/components/apply-job";
import ApplicationCard from "@/components/application-card";

import useFetch from "@/hooks/use-fetch";
import { getSingleJob, updateHiringStatus } from "@/api/apiJobs";
import { useWeb3 } from "@/contexts/Web3Context";

const JobPage = () => {
  const { id } = useParams();
  const { walletAddress, isLoading } = useWeb3();

  const {
    loading: loadingJob,
    data: job,
    fn: fnJob,
  } = useFetch(getSingleJob, {
    job_id: id,
  });

  useEffect(() => {
    if (!isLoading) fnJob();
  }, [isLoading, id]);

  const { loading: loadingHiringStatus, fn: fnHiringStatus } = useFetch(
    updateHiringStatus,
    {
      job_id: id,
    }
  );

  const handleStatusChange = (value) => {
    const isOpen = value === "open";
    fnHiringStatus(isOpen).then(() => fnJob());
  };

  if (isLoading || loadingJob) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  // Check if current user is the recruiter (compare wallet addresses)
  const isRecruiter = walletAddress && 
    job?.recruiter_id?.toLowerCase() === walletAddress?.toLowerCase();

  // Check if current user has already applied
  const existingApplication = job?.applications?.find(
    (ap) => ap.candidate_id?.toLowerCase() === walletAddress?.toLowerCase()
  );

  return (
    <div className="flex flex-col gap-8 mt-5">
      {/* Header */}
      <div className="flex flex-col-reverse gap-6 md:flex-row justify-between items-center">
        <h1 className="gradient-title font-extrabold pb-3 text-4xl sm:text-6xl">
          {job?.title || "Job Details"}
        </h1>
        {job?.company?.logo_url && (
          <img 
            src={job.company.logo_url} 
            className="h-12" 
            alt={job?.company?.name || "Company"} 
          />
        )}
      </div>

      {/* Job Meta Info */}
      <div className="flex flex-wrap gap-4">
        <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2">
          <MapPinIcon className="w-4 h-4" /> {job?.location || "Remote"}
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2">
          <Briefcase className="w-4 h-4" /> {job?.job_type || "N/A"}
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2">
          <UserCheck className="w-4 h-4" /> {job?.experience || "N/A"}
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2">
          <Laptop className="w-4 h-4" /> {job?.tech_stack || "N/A"}
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2">
          <Users className="w-4 h-4" /> {job?.applications?.length || 0} Applicants
        </Badge>
        <Badge 
          className={`flex items-center gap-2 px-3 py-2 ${
            job?.isOpen 
              ? "bg-green-500/20 text-green-500" 
              : "bg-red-500/20 text-red-500"
          }`}
        >
          {job?.isOpen ? (
            <>
              <DoorOpen className="w-4 h-4" /> Hiring
            </>
          ) : (
            <>
              <DoorClosed className="w-4 h-4" /> Closed
            </>
          )}
        </Badge>
      </div>

      {/* Recruiter Controls */}
      {isRecruiter && (
        <Card className="border-primary/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4 justify-between flex-wrap">
              <span className="text-sm text-muted-foreground">
                You are the recruiter for this job
              </span>
              <Select onValueChange={handleStatusChange}>
                <SelectTrigger
                  className={`w-48 ${job?.isOpen ? "border-green-500" : "border-red-500"}`}
                >
                  <SelectValue
                    placeholder={
                      "Status: " + (job?.isOpen ? "Open" : "Closed")
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Job Description */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">About the job</h2>
        <p className="text-muted-foreground leading-relaxed">{job?.description}</p>
      </div>

      {/* Requirements */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">
          What we are looking for
        </h2>
        <div data-color-mode="dark">
          <MDEditor.Markdown
            source={job?.requirements}
            className="bg-transparent"
          />
        </div>
      </div>

      {/* Apply Button - only show if not recruiter and job is open */}
      {!isRecruiter && job?.isOpen && walletAddress && (
        <ApplyJobDrawer
          job={job}
          fetchJob={fnJob}
          applied={existingApplication}
          walletAddress={walletAddress}
        />
      )}

      {/* Already Applied Message */}
      {!isRecruiter && existingApplication && (
        <Card className="border-blue-500/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-blue-500">
              <Calendar className="w-5 h-5" />
              <span>
                You applied on {new Date(existingApplication.created_at).toLocaleDateString()}
              </span>
              <Badge className={`ml-auto capitalize ${
                existingApplication.status === "hired" ? "bg-green-500/20 text-green-500" :
                existingApplication.status === "rejected" ? "bg-red-500/20 text-red-500" :
                "bg-yellow-500/20 text-yellow-500"
              }`}>
                {existingApplication.status}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {loadingHiringStatus && <BarLoader width={"100%"} color="#36d7b7" />}

      {/* Applications List - only visible to recruiter */}
      {job?.applications?.length > 0 && isRecruiter && (
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-xl">
            Applications ({job.applications.length})
          </h2>
          {job.applications.map((application) => (
            <ApplicationCard 
              key={application.id} 
              application={application}
              onRefresh={fnJob}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default JobPage;
