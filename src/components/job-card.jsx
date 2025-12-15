/* eslint-disable react/prop-types */
import { Heart, MapPinIcon, Trash2Icon, Briefcase, Clock } from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Link } from "react-router-dom";
import useFetch from "@/hooks/use-fetch";
import { deleteJob, saveJob } from "@/api/apiJobs";
import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";

const JobCard = ({
  job,
  savedInit = false,
  onJobAction = () => {},
  isMyJob = false,
}) => {
  const [saved, setSaved] = useState(savedInit);

  const { loading: loadingDeleteJob, fn: fnDeleteJob } = useFetch(deleteJob, {
    job_id: job.id,
  });

  const {
    loading: loadingSavedJob,
    data: savedJobResult,
    fn: fnSavedJob,
  } = useFetch(saveJob, {
    alreadySaved: saved,
  });

  const handleSaveJob = async () => {
    try {
      await fnSavedJob({
        job_id: job.id,
      });
      // Toggle saved state after successful blockchain transaction
      setSaved(!saved);
      onJobAction();
    } catch (error) {
      console.error("Error saving job:", error);
    }
  };

  const handleDeleteJob = async () => {
    await fnDeleteJob();
    onJobAction();
  };

  // Update saved state when savedJobResult changes
  useEffect(() => {
    if (savedJobResult?.success !== undefined) {
      // Toggle based on action taken
      setSaved(!saved);
    }
  }, [savedJobResult]);

  // Format description safely
  const getDescription = () => {
    if (!job?.description) return "";
    const firstPeriod = job.description.indexOf(".");
    if (firstPeriod > 0 && firstPeriod < 150) {
      return job.description.substring(0, firstPeriod + 1);
    }
    return job.description.substring(0, 100) + "...";
  };

  return (
    <Card className="flex flex-col hover:border-primary/50 transition-all duration-200">
      {loadingDeleteJob && (
        <BarLoader className="mt-4" width={"100%"} color="#36d7b7" />
      )}
      <CardHeader className="flex pb-3">
        <CardTitle className="flex justify-between items-start font-bold text-lg">
          <span className="line-clamp-2">{job?.title || "Untitled Job"}</span>
          {isMyJob && (
            <Trash2Icon
              fill="red"
              size={18}
              className="text-red-300 cursor-pointer hover:text-red-500 min-w-[18px] ml-2"
              onClick={handleDeleteJob}
            />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 flex-1 pt-0">
        <div className="flex justify-between items-center">
          {job?.company && job.company.logo_url ? (
            <img 
              src={job.company.logo_url} 
              className="h-6 object-contain" 
              alt={job.company.name || "Company"} 
            />
          ) : (
            <span className="text-sm text-muted-foreground">
              {job?.company?.name || "Unknown Company"}
            </span>
          )}
          <div className="flex gap-2 items-center text-sm text-muted-foreground">
            <MapPinIcon size={14} /> {job?.location || "Remote"}
          </div>
        </div>
        <hr className="border-border" />
        <p className="text-sm text-muted-foreground line-clamp-2">
          {getDescription()}
        </p>
        <div className="flex gap-2 flex-wrap">
          {job?.job_type && (
            <Badge variant="secondary" className="text-xs">
              <Briefcase className="w-3 h-3 mr-1" />
              {job.job_type}
            </Badge>
          )}
          {job?.experience && (
            <Badge variant="secondary" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {job.experience}
            </Badge>
          )}
          {job?.isOpen !== undefined && (
            <Badge 
              variant="secondary" 
              className={`text-xs ${job.isOpen ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}
            >
              {job.isOpen ? "Hiring" : "Closed"}
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 pt-4">
        <Link to={`/jobLisitng/${job.id}`} className="flex-1">
          <Button variant="secondary" className="w-full">
            More Details
          </Button>
        </Link>
        {!isMyJob && (
          <Button
            variant="outline"
            className={`w-12 ${saved ? 'border-red-500 hover:bg-red-500/10' : ''}`}
            onClick={handleSaveJob}
            disabled={loadingSavedJob}
          >
            {loadingSavedJob ? (
              <div className="animate-pulse">
                <Heart size={20} />
              </div>
            ) : saved ? (
              <Heart size={20} fill="red" stroke="red" />
            ) : (
              <Heart size={20} />
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default JobCard;
