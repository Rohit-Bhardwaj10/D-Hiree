import { initWeb3, getContracts, getWalletAddress } from "@/utils/web3";
import { uploadToIPFS } from "@/utils/ipfs";

/**
 * Apply to a job
 */
export async function applyToJob(token, _, jobData) {
  try {
    await initWeb3();
    const { applicationManager } = getContracts();
    
    // Upload resume to IPFS
    let resumeUrl = "";
    if (jobData.resume) {
      resumeUrl = await uploadToIPFS(jobData.resume);
      console.log("Resume uploaded to IPFS:", resumeUrl);
    }
    
    // Submit application to blockchain
    const tx = await applicationManager.applyToJob(
      jobData.job_id,
      resumeUrl,
      jobData.skills || "",
      jobData.experience || "",
      jobData.education || ""
    );
    
    console.log("Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Application submitted:", receipt.hash);
    
    // Get the application ID from event
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "ApplicationSubmitted"
    );
    
    if (event) {
      const applicationId = event.args[0];
      const application = await applicationManager.getApplication(applicationId);
      
      return [{
        id: Number(application.id),
        job_id: Number(application.jobId),
        candidate_id: application.candidate,
        resume: application.resumeUrl,
        skills: application.skills,
        experience: application.experience,
        education: application.education,
        status: ["applied", "interviewing", "hired", "rejected"][application.status],
        created_at: new Date(Number(application.appliedAt) * 1000).toISOString(),
      }];
    }
    
    throw new Error("Failed to retrieve application data");
  } catch (error) {
    console.error("Error applying to job:", error);
    throw new Error("Failed to submit application to blockchain");
  }
}

/**
 * Update application status (recruiter only)
 */
export async function updateApplicationStatus(token, { job_id }, status) {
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
    
    // Note: In production, you'd want to pass the application ID instead of job_id
    // This is a simplified version
    const tx = await applicationManager.updateApplicationStatus(
      job_id,
      statusValue
    );
    
    await tx.wait();
    
    const application = await applicationManager.getApplication(job_id);
    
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
