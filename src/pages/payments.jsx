import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";
import useFetch from "@/hooks/use-fetch";
import { getRecruiterPayments, getCandidatePayments } from "@/api/apiPayments";
import { useWeb3 } from "@/contexts/Web3Context";
import PaymentCard from "@/components/payment-card";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  Wallet
} from "lucide-react";

const PaymentsPage = () => {
  const { walletAddress, isLoading } = useWeb3();
  const [activeTab, setActiveTab] = useState("received");

  // Payments as recruiter (outgoing)
  const {
    loading: loadingRecruiterPayments,
    data: recruiterPayments,
    fn: fnRecruiterPayments,
  } = useFetch(getRecruiterPayments);

  // Payments as candidate (incoming)
  const {
    loading: loadingCandidatePayments,
    data: candidatePayments,
    fn: fnCandidatePayments,
  } = useFetch(getCandidatePayments);

  useEffect(() => {
    if (walletAddress) {
      fnRecruiterPayments();
      fnCandidatePayments();
    }
  }, [walletAddress]);

  if (isLoading) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  // Security check: If not connected, don't render ANYTHING potentially sensitive
  if (!walletAddress) {
    return null; 
  }

  const loading = loadingRecruiterPayments || loadingCandidatePayments;

  // Calculate stats
  const calculateStats = (payments) => {
    if (!payments) return { total: 0, pending: 0, released: 0, inDispute: 0 };
    
    return {
      total: payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0),
      pending: payments.filter(p => p.status === "pending").length,
      released: payments.filter(p => p.status === "released").length,
      inDispute: payments.filter(p => p.status === "in_dispute").length,
    };
  };

  const receivedStats = calculateStats(candidatePayments);
  const sentStats = calculateStats(recruiterPayments);

  return (
    <div>
      <h1 className="gradient-title font-extrabold text-5xl sm:text-7xl text-center pb-8">
        Payments
      </h1>

      {!walletAddress && (
        <Card className="mb-8 max-w-md mx-auto border-yellow-500">
          <CardContent className="p-6 text-center flex items-center gap-2 justify-center">
            <Wallet className="w-5 h-5 text-yellow-500" />
            <p className="text-yellow-500 font-medium">
              Please connect your MetaMask wallet to view payments.
            </p>
          </CardContent>
        </Card>
      )}

      {walletAddress && (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <CardContent className="p-4 text-center">
                <ArrowDownLeft className="w-8 h-8 mx-auto text-green-500 mb-2" />
                <p className="text-2xl font-bold">{receivedStats.total.toFixed(4)} ETH</p>
                <p className="text-sm text-muted-foreground">Total Received</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
              <CardContent className="p-4 text-center">
                <ArrowUpRight className="w-8 h-8 mx-auto text-blue-500 mb-2" />
                <p className="text-2xl font-bold">{sentStats.total.toFixed(4)} ETH</p>
                <p className="text-sm text-muted-foreground">Total Sent</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-yellow-500/20">
              <CardContent className="p-4 text-center">
                <Clock className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
                <p className="text-2xl font-bold">
                  {receivedStats.pending + sentStats.pending}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
              <CardContent className="p-4 text-center">
                <AlertTriangle className="w-8 h-8 mx-auto text-red-500 mb-2" />
                <p className="text-2xl font-bold">
                  {receivedStats.inDispute + sentStats.inDispute}
                </p>
                <p className="text-sm text-muted-foreground">In Dispute</p>
              </CardContent>
            </Card>
          </div>

          {loading && (
            <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
          )}

          {!loading && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="received" className="flex items-center gap-2">
                  <ArrowDownLeft className="w-4 h-4" />
                  Received ({candidatePayments?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="sent" className="flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4" />
                  Sent ({recruiterPayments?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="received">
                <PaymentsList 
                  payments={candidatePayments} 
                  isRecruiter={false}
                  onPaymentAction={() => {
                    fnRecruiterPayments();
                    fnCandidatePayments();
                  }}
                />
              </TabsContent>

              <TabsContent value="sent">
                <PaymentsList 
                  payments={recruiterPayments} 
                  isRecruiter={true}
                  onPaymentAction={() => {
                    fnRecruiterPayments();
                    fnCandidatePayments();
                  }}
                />
              </TabsContent>
            </Tabs>
          )}
        </>
      )}
    </div>
  );
};

// Payments list component
const PaymentsList = ({ payments, isRecruiter, onPaymentAction }) => {
  if (!payments?.length) {
    return (
      <div className="text-center py-16">
        <DollarSign className="w-20 h-20 mx-auto text-muted-foreground mb-4" />
        <p className="text-2xl font-semibold text-muted-foreground mb-2">
          No Payments Yet
        </p>
        <p className="text-muted-foreground max-w-md mx-auto">
          {isRecruiter 
            ? "Payments you send to candidates will appear here."
            : "Payments you receive from recruiters will appear here."
          }
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {payments.map((payment) => (
        <PaymentCard
          key={payment.id}
          payment={payment}
          isRecruiter={isRecruiter}
          onPaymentAction={onPaymentAction}
        />
      ))}
    </div>
  );
};

export default PaymentsPage;
