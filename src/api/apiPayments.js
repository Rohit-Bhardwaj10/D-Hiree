import { initWeb3, getContracts, getWalletAddress } from "@/utils/web3";
import { ethers } from "ethers";

/**
 * Create a payment escrow for a job application
 */
export async function createPayment(token, _, paymentData) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    // Convert ETH to Wei
    const amountInWei = ethers.parseEther(paymentData.amount.toString());
    
    const tx = await paymentEscrow.createPayment(
      paymentData.job_id,
      paymentData.application_id,
      paymentData.candidate_address,
      { value: amountInWei }
    );
    
    console.log("Payment transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Payment created:", receipt.hash);
    
    // Get the payment ID from event
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "PaymentCreated"
    );
    
    if (event) {
      const paymentId = event.args[0];
      const payment = await paymentEscrow.getPayment(paymentId);
      
      return transformPayment(payment);
    }
    
    throw new Error("Failed to retrieve payment data");
  } catch (error) {
    console.error("Error creating payment:", error);
    throw new Error("Failed to create payment on blockchain");
  }
}

/**
 * Release payment to candidate
 */
export async function releasePayment(token, { payment_id }) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const tx = await paymentEscrow.releasePayment(payment_id);
    await tx.wait();
    
    const payment = await paymentEscrow.getPayment(payment_id);
    return transformPayment(payment);
  } catch (error) {
    console.error("Error releasing payment:", error);
    throw new Error("Failed to release payment");
  }
}

/**
 * Raise a dispute on a payment
 */
export async function raiseDispute(token, _, disputeData) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const tx = await paymentEscrow.raiseDispute(
      disputeData.payment_id,
      disputeData.reason,
      disputeData.evidence || ""
    );
    
    console.log("Dispute transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Dispute raised:", receipt.hash);
    
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "DisputeRaised"
    );
    
    if (event) {
      const disputeId = event.args[0];
      const dispute = await paymentEscrow.getDispute(disputeId);
      return transformDispute(dispute);
    }
    
    throw new Error("Failed to retrieve dispute data");
  } catch (error) {
    console.error("Error raising dispute:", error);
    throw new Error("Failed to raise dispute on blockchain");
  }
}

/**
 * Resolve a dispute
 */
export async function resolveDispute(token, _, resolveData) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const tx = await paymentEscrow.resolveDispute(
      resolveData.dispute_id,
      resolveData.release_to_candidate,
      resolveData.resolution
    );
    
    await tx.wait();
    
    const dispute = await paymentEscrow.getDispute(resolveData.dispute_id);
    return transformDispute(dispute);
  } catch (error) {
    console.error("Error resolving dispute:", error);
    throw new Error("Failed to resolve dispute");
  }
}

/**
 * Get payment by ID
 */
export async function getPayment(token, { payment_id }) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const payment = await paymentEscrow.getPayment(payment_id);
    return transformPayment(payment);
  } catch (error) {
    console.error("Error fetching payment:", error);
    return null;
  }
}

/**
 * Get payment by application ID
 */
export async function getPaymentByApplication(token, { application_id }) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const payment = await paymentEscrow.getPaymentByApplication(application_id);
    return transformPayment(payment);
  } catch (error) {
    console.error("Error fetching payment by application:", error);
    return null;
  }
}

/**
 * Get all payments for current user (as recruiter)
 */
export async function getRecruiterPayments() {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    const address = await getWalletAddress();
    
    const payments = await paymentEscrow.getRecruiterPayments(address);
    return payments.map(transformPayment);
  } catch (error) {
    console.error("Error fetching recruiter payments:", error);
    return [];
  }
}

/**
 * Get all payments for current user (as candidate)
 */
export async function getCandidatePayments() {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    const address = await getWalletAddress();
    
    const payments = await paymentEscrow.getCandidatePayments(address);
    return payments.map(transformPayment);
  } catch (error) {
    console.error("Error fetching candidate payments:", error);
    return [];
  }
}

/**
 * Get dispute by payment ID
 */
export async function getDisputeByPayment(token, { payment_id }) {
  try {
    await initWeb3();
    const { paymentEscrow } = getContracts();
    
    const dispute = await paymentEscrow.getDisputeByPayment(payment_id);
    return transformDispute(dispute);
  } catch (error) {
    console.error("Error fetching dispute:", error);
    return null;
  }
}

// Transform payment data from blockchain format
function transformPayment(payment) {
  const statusMap = ["pending", "released", "refunded", "in_dispute"];
  
  return {
    id: Number(payment.id),
    job_id: Number(payment.jobId),
    application_id: Number(payment.applicationId),
    recruiter: payment.recruiter,
    candidate: payment.candidate,
    amount: ethers.formatEther(payment.amount),
    amount_wei: payment.amount.toString(),
    status: statusMap[payment.status] || "pending",
    created_at: new Date(Number(payment.createdAt) * 1000).toISOString(),
    released_at: payment.releasedAt > 0 
      ? new Date(Number(payment.releasedAt) * 1000).toISOString() 
      : null,
  };
}

// Transform dispute data from blockchain format
function transformDispute(dispute) {
  const statusMap = ["none", "raised", "resolved"];
  
  return {
    id: Number(dispute.id),
    payment_id: Number(dispute.paymentId),
    raised_by: dispute.raisedBy,
    reason: dispute.reason,
    evidence: dispute.evidence,
    status: statusMap[dispute.status] || "none",
    resolution: dispute.resolution,
    resolved_by: dispute.resolvedBy,
    created_at: new Date(Number(dispute.createdAt) * 1000).toISOString(),
    resolved_at: dispute.resolvedAt > 0 
      ? new Date(Number(dispute.resolvedAt) * 1000).toISOString() 
      : null,
  };
}
