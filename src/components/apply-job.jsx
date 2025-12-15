/* eslint-disable react/prop-types */
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import useFetch from "@/hooks/use-fetch";
import { applyToJob } from "@/api/apiApplication";
import { BarLoader } from "react-spinners";
import { useState } from "react";
import { Wallet, CheckCircle2, AlertCircle } from "lucide-react";

const schema = z.object({
  experience: z
    .number()
    .min(0, { message: "Experience must be at least 0" })
    .int(),
  skills: z.string().min(1, { message: "Skills are required" }),
  education: z.enum(["Intermediate", "Graduate", "Post Graduate"], {
    message: "Education is required",
  }),
  resume: z
    .any()
    .refine(
      (file) =>
        file[0] &&
        (file[0].type === "application/pdf" ||
          file[0].type === "application/msword" ||
          file[0].type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
      { message: "Only PDF or Word documents are allowed" }
    ),
});

export function ApplyJobDrawer({ user, job, fetchJob, applied = false, walletAddress }) {
  const [transactionStatus, setTransactionStatus] = useState(null);
  
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const {
    loading: loadingApply,
    error: errorApply,
    fn: fnApply,
  } = useFetch(applyToJob);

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
      await fnApply({
        job_id: job.id,
        skills: data.skills,
        experience: `${data.experience} years`,
        education: data.education,
        resume: data.resume[0],
      });
      
      setTransactionStatus({
        type: "success",
        message: "Application submitted successfully!",
      });
      
      fetchJob();
      reset();
      
      // Clear status after 3 seconds
      setTimeout(() => setTransactionStatus(null), 3000);
    } catch (error) {
      setTransactionStatus({
        type: "error",
        message: error.message || "Failed to submit application",
      });
    }
  };

  return (
    <Drawer open={applied ? false : undefined}>
      <DrawerTrigger asChild>
        <Button
          size="lg"
          variant={job?.isOpen && !applied ? "blue" : "destructive"}
          disabled={!job?.isOpen || applied}
        >
          {job?.isOpen ? (applied ? "Applied" : "Apply Now") : "Hiring Closed"}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            Apply for {job?.title} at {job?.company?.name}
          </DrawerTitle>
          <DrawerDescription>
            Your application will be submitted to the blockchain. Please fill out the form below.
          </DrawerDescription>
        </DrawerHeader>

        {/* Wallet Connection Status */}
        <div className="px-4">
          <Card className={`${walletAddress ? 'border-green-500/50' : 'border-yellow-500/50'}`}>
            <CardContent className="p-3 flex items-center gap-2">
              <Wallet className={`w-4 h-4 ${walletAddress ? 'text-green-500' : 'text-yellow-500'}`} />
              {walletAddress ? (
                <span className="text-sm">
                  Applying as: <code className="bg-secondary px-1 rounded text-xs">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</code>
                </span>
              ) : (
                <span className="text-sm text-yellow-500">
                  Please connect MetaMask to apply
                </span>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Transaction Status */}
        {transactionStatus && (
          <div className="px-4 mt-2">
            <Card className={`${
              transactionStatus.type === 'success' ? 'border-green-500' : 
              transactionStatus.type === 'error' ? 'border-red-500' : 
              'border-blue-500'
            }`}>
              <CardContent className="p-3 flex items-center gap-2">
                {transactionStatus.type === 'success' && (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                )}
                {transactionStatus.type === 'error' && (
                  <AlertCircle className="w-4 h-4 text-red-500" />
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
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 p-4 pb-0"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="experience" className="text-sm mb-1 block">Years of Experience</Label>
              <Input
                id="experience"
                type="number"
                placeholder="e.g., 3"
                {...register("experience", {
                  valueAsNumber: true,
                })}
              />
              {errors.experience && (
                <p className="text-red-500 text-xs mt-1">{errors.experience.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="skills" className="text-sm mb-1 block">Skills</Label>
              <Input
                id="skills"
                type="text"
                placeholder="React, Node.js, Python"
                {...register("skills")}
              />
              {errors.skills && (
                <p className="text-red-500 text-xs mt-1">{errors.skills.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label className="text-sm mb-2 block">Education Level</Label>
            <Controller
              name="education"
              control={control}
              render={({ field }) => (
                <RadioGroup 
                  onValueChange={field.onChange} 
                  value={field.value}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Intermediate" id="intermediate" />
                    <Label htmlFor="intermediate" className="cursor-pointer">Intermediate</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Graduate" id="graduate" />
                    <Label htmlFor="graduate" className="cursor-pointer">Graduate</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Post Graduate" id="post-graduate" />
                    <Label htmlFor="post-graduate" className="cursor-pointer">Post Graduate</Label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.education && (
              <p className="text-red-500 text-xs mt-1">{errors.education.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="resume" className="text-sm mb-1 block">Resume (PDF or Word)</Label>
            <Input
              id="resume"
              type="file"
              accept=".pdf, .doc, .docx"
              className="file:text-gray-500"
              {...register("resume")}
            />
            {errors.resume && (
              <p className="text-red-500 text-xs mt-1">{errors.resume.message}</p>
            )}
          </div>

          {errorApply?.message && (
            <p className="text-red-500 text-sm">{errorApply?.message}</p>
          )}
          
          {loadingApply && <BarLoader width={"100%"} color="#36d7b7" />}
          
          <Button 
            type="submit" 
            variant="blue" 
            size="lg"
            disabled={loadingApply || !walletAddress}
          >
            {loadingApply ? "Submitting to Blockchain..." : "Submit Application"}
          </Button>
          
          <p className="text-xs text-muted-foreground text-center">
            This will create a blockchain transaction. Gas fees apply.
          </p>
        </form>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
