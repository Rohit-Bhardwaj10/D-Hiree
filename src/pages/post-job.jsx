import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { State } from "country-state-city";
import { BarLoader } from "react-spinners";
import MDEditor from "@uiw/react-md-editor";

import { getCompanies } from "@/api/apiCompanies";
import { addNewJob } from "@/api/apiJobs";
import { useWeb3 } from "@/contexts/Web3Context";
import useFetch from "@/hooks/use-fetch";

import AddCompanyDrawer from "@/components/add-company-drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Wallet } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().min(1, { message: "Description is required" }),
  location: z.string().min(1, { message: "Select a location" }),
  company_id: z.string().min(1, { message: "Select or Add a new Company" }),
  requirements: z.string().min(1, { message: "Requirements are required" }),
  job_type: z.string().min(1, { message: "Select a job type" }),
  tech_stack: z.string().min(1, { message: "Tech stack is required" }),
  experience: z.string().min(1, { message: "Experience level is required" }),
});

const PostJob = () => {
  const navigate = useNavigate();
  const { walletAddress, isConnected, isLoading } = useWeb3();
  const [transactionStatus, setTransactionStatus] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: { 
      location: "", 
      company_id: "", 
      requirements: "", 
      job_type: "", 
      experience: "" 
    },
    resolver: zodResolver(schema),
  });

  const {
    loading: loadingCreateJob,
    error: errorCreateJob,
    data: dataCreateJob,
    fn: fnCreateJob,
  } = useFetch(addNewJob);

  const onSubmit = async (data) => {
    if (!walletAddress) {
      setTransactionStatus({
        type: "error",
        message: "Please connect MetaMask wallet first",
      });
      return;
    }

    setTransactionStatus({
      type: "pending",
      message: "Confirm the transaction in MetaMask...",
    });

    try {
      await fnCreateJob({
        ...data,
        company_id: parseInt(data.company_id),
        recruiter_id: walletAddress,
        isOpen: true,
      });
    } catch (error) {
      setTransactionStatus({
        type: "error",
        message: error.message || "Transaction failed",
      });
    }
  };

  useEffect(() => {
    if (dataCreateJob?.length > 0) {
      setTransactionStatus({
        type: "success",
        message: "Job posted successfully on blockchain!",
      });
      setTimeout(() => {
        navigate("/joblisting");
      }, 2000);
    }
  }, [dataCreateJob, navigate]);

  useEffect(() => {
    if (errorCreateJob) {
      setTransactionStatus({
        type: "error",
        message: errorCreateJob.message || "Failed to post job",
      });
    }
  }, [errorCreateJob]);

  const {
    loading: loadingCompanies,
    data: companies,
    fn: fnCompanies,
  } = useFetch(getCompanies);

  useEffect(() => {
    if (!isLoading) {
      fnCompanies();
    }
  }, [isLoading]);

  if (isLoading || loadingCompanies) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  if (!isConnected) {
    return <Navigate to="/" />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="gradient-title font-extrabold text-5xl sm:text-7xl text-center pb-8">
        Post a Dev Job
      </h1>

      {/* Wallet Connection Status */}
      <Card className={`mb-6 ${walletAddress ? 'border-green-500/50' : 'border-yellow-500/50'}`}>
        <CardContent className="p-4 flex items-center gap-3">
          <Wallet className={`w-5 h-5 ${walletAddress ? 'text-green-500' : 'text-yellow-500'}`} />
          {walletAddress ? (
            <span className="text-sm">
              Connected: <code className="bg-secondary px-2 py-1 rounded">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</code>
            </span>
          ) : (
            <span className="text-sm text-yellow-500">
              Please connect MetaMask to post jobs on blockchain
            </span>
          )}
        </CardContent>
      </Card>

      {/* Transaction Status */}
      {transactionStatus && (
        <Card className={`mb-6 ${
          transactionStatus.type === 'success' ? 'border-green-500' : 
          transactionStatus.type === 'error' ? 'border-red-500' : 
          'border-blue-500'
        }`}>
          <CardContent className="p-4 flex items-center gap-3">
            {transactionStatus.type === 'success' && (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            )}
            {transactionStatus.type === 'error' && (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            {transactionStatus.type === 'pending' && (
              <BarLoader width={20} color="#36d7b7" />
            )}
            <span className={`text-sm ${
              transactionStatus.type === 'success' ? 'text-green-500' : 
              transactionStatus.type === 'error' ? 'text-red-500' : 
              'text-blue-500'
            }`}>
              {transactionStatus.message}
            </span>
          </CardContent>
        </Card>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 p-4 pb-0"
      >
        <Input 
          placeholder="Job Title (e.g. Senior React Developer)" 
          {...register("title")} 
        />
        {errors.title && <p className="text-red-500">{errors.title.message}</p>}

        <Textarea 
          placeholder="Job Description" 
          {...register("description")} 
          rows={4}
        />
        {errors.description && (
          <p className="text-red-500">{errors.description.message}</p>
        )}

        <div className="flex gap-4 items-center flex-wrap sm:flex-nowrap">
          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Job Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="New York, USA">New York, USA</SelectItem>
                    <SelectItem value="San Francisco, USA">San Francisco, USA</SelectItem>
                    <SelectItem value="London, UK">London, UK</SelectItem>
                    <SelectItem value="Berlin, Germany">Berlin, Germany</SelectItem>
                    <SelectItem value="Singapore">Singapore</SelectItem>
                    <SelectItem value="Dubai, UAE">Dubai, UAE</SelectItem>
                    {State.getStatesOfCountry("IN").map(({ name }) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <Controller
            name="company_id"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a Company">
                    {field.value
                      ? companies?.find((com) => com.id === Number(field.value))?.name
                      : "Select a Company"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {companies?.length > 0 ? (
                      companies.map(({ name, id }) => (
                        <SelectItem key={id} value={String(id)}>
                          {name}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        No companies found. Add one using the button below.
                      </div>
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <AddCompanyDrawer fetchCompanies={fnCompanies} />
        </div>
        {errors.location && (
          <p className="text-red-500">{errors.location.message}</p>
        )}
        {errors.company_id && (
          <p className="text-red-500">{errors.company_id.message}</p>
        )}

        <div className="flex gap-4 items-center flex-wrap sm:flex-nowrap">
          <Controller
            name="job_type"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="full-time">Full Time</SelectItem>
                    <SelectItem value="contract">Contract (Freelance)</SelectItem>
                    <SelectItem value="part-time">Part Time</SelectItem>
                    <SelectItem value="project-based">Project Based</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <Controller
            name="experience"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Experience Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="junior">Junior</SelectItem>
                    <SelectItem value="mid">Mid-Level</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                    <SelectItem value="expert">Expert/Architect</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <Input 
            placeholder="Tech Stack (e.g. React, Node.js, Python)" 
            {...register("tech_stack")} 
            className="flex-1" 
          />
        </div>
        {errors.job_type && (
          <p className="text-red-500">{errors.job_type.message}</p>
        )}
        {errors.experience && (
          <p className="text-red-500">{errors.experience.message}</p>
        )}
        {errors.tech_stack && (
          <p className="text-red-500">{errors.tech_stack.message}</p>
        )}

        <div data-color-mode="dark">
          <Controller
            name="requirements"
            control={control}
            render={({ field }) => (
              <MDEditor value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        {errors.requirements && (
          <p className="text-red-500">{errors.requirements.message}</p>
        )}

        {loadingCreateJob && <BarLoader width={"100%"} color="#36d7b7" />}
        
        <Button 
          type="submit" 
          variant="blue" 
          size="lg" 
          className="mt-2"
          disabled={loadingCreateJob || !walletAddress}
        >
          {loadingCreateJob ? "Submitting to Blockchain..." : "Post Job on Blockchain"}
        </Button>
        
        <p className="text-xs text-muted-foreground text-center mt-2">
          This will create a blockchain transaction. Gas fees apply.
        </p>
      </form>
    </div>
  );
};

export default PostJob;
