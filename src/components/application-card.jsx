/* eslint-disable react/prop-types */
import { useState } from "react";
import { Boxes, BriefcaseBusiness, Download, School, DollarSign, AlertTriangle, CheckCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { updateApplicationStatus } from "@/api/apiApplication";
import { createPayment, getPaymentByApplication } from "@/api/apiPayments";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { useEffect } from "react";

const ApplicationCard = ({ application, isCandidate = false, onRefresh = () => {} }) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = application?.resume;
    link.target = "_blank";
    link.click();
  };

  const { loading: loadingHiringStatus, fn: fnHiringStatus } = useFetch(
    updateApplicationStatus,
    {
      application_id: application.id,
    }
  );

  const { 
    loading: loadingPayment, 
    data: existingPayment, 
    fn: fnGetPayment 
  } = useFetch(getPaymentByApplication, {
    application_id: application.id,
  });

  const { 
    loading: loadingCreatePayment, 
    fn: fnCreatePayment 
  } = useFetch(createPayment);

  useEffect(() => {
    if (application.status === "hired") {
      fnGetPayment();
    }
  }, [application.status]);

  const handleStatusChange = (status) => {
    fnHiringStatus(status).then(() => {
      if (status === "hired") {
        setShowPaymentDialog(true);
      }
      onRefresh();
    });
  };

  const handleCreatePayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) return;

    await fnCreatePayment({
      job_id: application.job_id,
      application_id: application.id,
      candidate_address: application.candidate_id,
      amount: paymentAmount,
    });

    setShowPaymentDialog(false);
    setPaymentAmount("");
    fnGetPayment();
    onRefresh();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "hired":
        return "bg-green-500/20 text-green-500";
      case "rejected":
        return "bg-red-500/20 text-red-500";
      case "interviewing":
        return "bg-blue-500/20 text-blue-500";
      default:
        return "bg-yellow-500/20 text-yellow-500";
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors">
      {(loadingHiringStatus || loadingPayment || loadingCreatePayment) && (
        <BarLoader width={"100%"} color="#36d7b7" />
      )}
      <CardHeader>
        <CardTitle className="flex justify-between items-center font-bold">
          <div className="flex items-center gap-3">
            {isCandidate
              ? `${application?.job?.title} at ${application?.job?.company?.name}`
              : (
                <span className="font-mono text-sm">
                  {application?.candidate_id?.slice(0, 8)}...{application?.candidate_id?.slice(-6)}
                </span>
              )}
            <Badge className={`${getStatusColor(application.status)} border-none capitalize`}>
              {application.status}
            </Badge>
          </div>
          <Download
            size={18}
            className="bg-white text-black rounded-full h-8 w-8 p-1.5 cursor-pointer hover:bg-gray-200"
            onClick={handleDownload}
          />
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 flex-1">
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          <div className="flex gap-2 items-center text-sm">
            <BriefcaseBusiness size={15} className="text-muted-foreground" /> 
            {application?.experience || "N/A"} experience
          </div>
          <div className="flex gap-2 items-center text-sm">
            <School size={15} className="text-muted-foreground" />
            {application?.education || "N/A"}
          </div>
          <div className="flex gap-2 items-center text-sm">
            <Boxes size={15} className="text-muted-foreground" /> 
            {application?.skills || "N/A"}
          </div>
        </div>

        {/* Payment Status for hired applications */}
        {application.status === "hired" && existingPayment && (
          <div className="mt-2 p-3 rounded-lg bg-secondary/50 border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                <span className="font-semibold">{existingPayment.amount} ETH</span>
              </div>
              <Badge className={`
                ${existingPayment.status === "released" ? "bg-green-500/20 text-green-500" : 
                  existingPayment.status === "pending" ? "bg-yellow-500/20 text-yellow-500" :
                  existingPayment.status === "in_dispute" ? "bg-red-500/20 text-red-500" :
                  "bg-blue-500/20 text-blue-500"
                } border-none capitalize
              `}>
                {existingPayment.status === "in_dispute" ? "In Dispute" : existingPayment.status}
              </Badge>
            </div>
          </div>
        )}

        {/* Payment needed notification for hired without payment */}
        {application.status === "hired" && !existingPayment && !isCandidate && (
          <div className="mt-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
            <div className="flex items-center gap-2 text-yellow-500">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm">Payment escrow not created yet</span>
            </div>
          </div>
        )}
        <hr className="border-border" />
      </CardContent>
      <CardFooter className="flex justify-between flex-wrap gap-4">
        <span className="text-sm text-muted-foreground">
          Applied: {new Date(application?.created_at).toLocaleDateString()}
        </span>
        {isCandidate ? (
          <div className="flex items-center gap-2">
            {application.status === "hired" && existingPayment?.status === "pending" && (
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <DollarSign className="w-4 h-4 text-green-500" />
                {existingPayment.amount} ETH pending
              </span>
            )}
            {application.status === "hired" && existingPayment?.status === "released" && (
              <span className="text-sm text-green-500 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                Payment received
              </span>
            )}
          </div>
        ) : (
          <div className="flex gap-2 items-center">
            <Select
              onValueChange={handleStatusChange}
              defaultValue={application.status}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Application Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="interviewing">Interviewing</SelectItem>
                <SelectItem value="hired">Hired</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            {application.status === "hired" && !existingPayment && (
              <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
                <DialogTrigger asChild>
                  <Button variant="default" size="sm">
                    <DollarSign className="w-4 h-4 mr-1" />
                    Create Payment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-500" />
                      Create Payment Escrow
                    </DialogTitle>
                    <DialogDescription>
                      This will create an escrow payment on the blockchain. The funds will be held until you release them to the candidate.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Payment Amount (ETH)
                    </label>
                    <Input
                      type="number"
                      step="0.001"
                      min="0"
                      placeholder="e.g., 0.5"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Candidate: {application?.candidate_id?.slice(0, 10)}...{application?.candidate_id?.slice(-6)}
                    </p>
                  </div>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowPaymentDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreatePayment}
                      disabled={!paymentAmount || parseFloat(paymentAmount) <= 0 || loadingCreatePayment}
                    >
                      {loadingCreatePayment ? "Creating..." : "Create Escrow"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default ApplicationCard;
