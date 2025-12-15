import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import useFetch from "@/hooks/use-fetch";
import { releasePayment, raiseDispute } from "@/api/apiPayments";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw,
  Shield,
  Ban
} from "lucide-react";
import { BarLoader } from "react-spinners";

const PaymentCard = ({ 
  payment, 
  isRecruiter = false, 
  onPaymentAction = () => {},
  jobTitle = "",
}) => {
  const [disputeReason, setDisputeReason] = useState("");
  const [showDisputeDialog, setShowDisputeDialog] = useState(false);

  const {
    loading: loadingRelease,
    fn: fnRelease,
  } = useFetch(releasePayment, { payment_id: payment.id });

  const {
    loading: loadingDispute,
    fn: fnDispute,
  } = useFetch(raiseDispute);

  const handleRelease = async () => {
    await fnRelease();
    onPaymentAction();
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim()) return;
    
    await fnDispute({
      payment_id: payment.id,
      reason: disputeReason,
      evidence: "",
    });
    setShowDisputeDialog(false);
    setDisputeReason("");
    onPaymentAction();
  };

  const statusConfig = {
    pending: { 
      icon: Clock, 
      color: "bg-yellow-500/20 text-yellow-500",
      label: "Pending" 
    },
    released: { 
      icon: CheckCircle, 
      color: "bg-green-500/20 text-green-500",
      label: "Released" 
    },
    refunded: { 
      icon: RefreshCw, 
      color: "bg-blue-500/20 text-blue-500",
      label: "Refunded" 
    },
    in_dispute: { 
      icon: AlertTriangle, 
      color: "bg-red-500/20 text-red-500",
      label: "In Dispute" 
    },
  };

  const config = statusConfig[payment.status] || statusConfig.pending;
  const StatusIcon = config.icon;

  return (
    <Card className="hover:border-primary/50 transition-colors">
      {(loadingRelease || loadingDispute) && (
        <BarLoader width="100%" color="#36d7b7" />
      )}
      <CardHeader className="pb-2">
        <CardTitle className="flex justify-between items-center text-lg">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            <span>{payment.amount} ETH</span>
          </div>
          <Badge className={`${config.color} border-none flex items-center gap-1`}>
            <StatusIcon className="w-3 h-3" />
            {config.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          {jobTitle && (
            <div className="col-span-2">
              <p className="text-muted-foreground">Job</p>
              <p className="font-medium">{jobTitle}</p>
            </div>
          )}
          <div>
            <p className="text-muted-foreground">
              {isRecruiter ? "Candidate" : "Recruiter"}
            </p>
            <p className="font-medium font-mono text-xs">
              {isRecruiter 
                ? `${payment.candidate.slice(0, 6)}...${payment.candidate.slice(-4)}`
                : `${payment.recruiter.slice(0, 6)}...${payment.recruiter.slice(-4)}`
              }
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Created</p>
            <p className="font-medium">
              {new Date(payment.created_at).toLocaleDateString()}
            </p>
          </div>
          {payment.released_at && (
            <div>
              <p className="text-muted-foreground">Released</p>
              <p className="font-medium">
                {new Date(payment.released_at).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </CardContent>

      {payment.status === "pending" && (
        <CardFooter className="flex gap-2 pt-0">
          {isRecruiter && (
            <Button 
              className="flex-1" 
              variant="default"
              onClick={handleRelease}
              disabled={loadingRelease}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Release Payment
            </Button>
          )}
          <Dialog open={showDisputeDialog} onOpenChange={setShowDisputeDialog}>
            <DialogTrigger asChild>
              <Button variant="destructive" className={isRecruiter ? "" : "flex-1"}>
                <AlertTriangle className="w-4 h-4 mr-2" />
                Raise Dispute
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-500" />
                  Raise a Dispute
                </DialogTitle>
                <DialogDescription>
                  Disputes are reviewed by an arbiter. Provide clear details about the issue.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Textarea
                  placeholder="Describe the reason for this dispute..."
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  rows={4}
                />
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setShowDisputeDialog(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={handleRaiseDispute}
                  disabled={!disputeReason.trim() || loadingDispute}
                >
                  Submit Dispute
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardFooter>
      )}

      {payment.status === "in_dispute" && (
        <CardFooter className="text-sm text-muted-foreground">
          <AlertTriangle className="w-4 h-4 mr-2 text-red-500" />
          This payment is under dispute review
        </CardFooter>
      )}
    </Card>
  );
};

export default PaymentCard;
