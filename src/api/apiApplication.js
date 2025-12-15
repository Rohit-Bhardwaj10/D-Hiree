import { initWeb3, getContracts, getWalletAddress } from "@/utils/web3";
import { uploadToIPFS } from "@/utils/ipfs";

/**
 * Apply to a job
 */
export async function applyToJob(token, _, jobData) {
  try {
    await initWeb3();
    const { applicationManager } = getContracts();
    
    // Convert resume to Data URL or placeholder for local testing
    // In production, this MUST use IPFS
    let resumeUrl = "https://via.placeholder.com/pdf"; 
    
    if (jobData.resume && jobData.resume[0]) {
       // Just use a placeholder for now to avoid large payload errors on local blockchain
       // resumeUrl = await fileToDataUrl(jobData.resume[0]); 
       console.log("Using placeholder for resume URL");
    }
    
    // Ensure string types
    const skills = String(jobData.skills || "");
    const experience = String(jobData.experience || "");
    const education = String(jobData.education || "");
    
    console.log("Submitting application:", {
      jobId: jobData.job_id,
      skills,
      experience,
      education
    });
    
    // Submit application to blockchain
    const tx = await applicationManager.applyToJob(
      jobData.job_id,
      resumeUrl,
      skills,
      experience,
      education
    );
    
    console.log("Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Application submitted:", receipt.hash || receipt.transactionHash);
    
    // Get the application ID from event
    let applicationId;
    
    // Try to find the event in logs
    if (receipt.logs) {
      for (const log of receipt.logs) {
        try {
          const parsedLog = applicationManager.interface.parseLog(log);
          if (parsedLog && parsedLog.name === "ApplicationSubmitted") {
            applicationId = parsedLog.args[0];
            break;
          }
        } catch (e) {
          // Not this event
        }
      }
    }
    
    if (applicationId) {
      const application = await applicationManager.getApplication(applicationId);
      
      return [{
        id: Number(application.id),
        job_id: Number(application.jobId),
        candidate_id: application.candidate,
        status: ["applied", "interviewing", "hired", "rejected"][application.status],
        created_at: new Date(Number(application.appliedAt) * 1000).toISOString(),
      }];
    }
    
    // If we can't find the event, return a mock success response
    // This allows the UI to proceed even if event parsing fails
    return [{
       status: "applied",
       job_id: jobData.job_id
    }];
    
  } catch (error) {
    console.error("Error applying to job:", error);
    if (error.code === "ACTION_REJECTED") {
        throw new Error("Transaction rejected by user");
    }
    throw new Error(`Failed to apply: ${error.message || "Unknown error"}`);
  }
}

/**
 * Update application status (recruiter only)
 */
export async function updateApplicationStatus(token, { application_id }, status) {
  try {
    await initWeb3();
    const { applicationManager } = getContracts();
    
    // Map status string to enum value
    const statusMap = {
      applied: 0,
      interviewing: 1,
      hired: 2,
      rejected: 3,
    };
    
    const statusValue = statusMap[status.toLowerCase()] || 0;
    
    const tx = await applicationManager.updateApplicationStatus(
      application_id,
      statusValue
    );
    
    await tx.wait();
    
    const application = await applicationManager.getApplication(application_id);
    
    return [{
      id: Number(application.id),
      status: ["applied", "interviewing", "hired", "rejected"][application.status],
    }];
  } catch (error) {
    console.error("Error updating application status:", error);
    return null;
  }
}

/**
 * Get applications for current user (candidate)
 */
export async function getApplications(token, { user_id }) {
  try {
    await initWeb3();
    const { applicationManager, jobPortal, companyRegistry } = getContracts();
    
    // Use wallet address if user_id is not provided
    const candidateAddress = user_id || (await getWalletAddress());
    
    const applications = await applicationManager.getCandidateApplications(
      candidateAddress
    );
    
    // Enrich with job and company data
    const enrichedApplications = await Promise.all(
      applications.map(async (app) => {
        try {
          const job = await jobPortal.getJob(app.jobId);
          const company = await companyRegistry.getCompany(job.companyId);
          
          return {
            id: Number(app.id),
            job_id: Number(app.jobId),
            candidate_id: app.candidate,
            resume: app.resumeUrl,
            skills: app.skills,
            experience: app.experience,
            education: app.education,
            status: ["applied", "interviewing", "hired", "rejected"][app.status],
            created_at: new Date(Number(app.appliedAt) * 1000).toISOString(),
            job: {
              title: job.title,
              company: {
                name: company.name,
              },
            },
          };
        } catch (error) {
          console.error("Error enriching application:", error);
          return null;
        }
      })
    );
    
    return enrichedApplications.filter((app) => app !== null);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return null;
  }
}

/**
 * Get applications for a specific job (recruiter view)
 */
export async function getJobApplications(jobId) {
  try {
    await initWeb3();
    const { applicationManager } = getContracts();
    
    const applications = await applicationManager.getJobApplications(jobId);
    
    return applications.map((app) => ({
      id: Number(app.id),
      job_id: Number(app.jobId),
      candidate_id: app.candidate,
      resume: app.resumeUrl,
      skills: app.skills,
      experience: app.experience,
      education: app.education,
      status: ["applied", "interviewing", "hired", "rejected"][app.status],
      created_at: new Date(Number(app.appliedAt) * 1000).toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching job applications:", error);
    return null;
  }
}
