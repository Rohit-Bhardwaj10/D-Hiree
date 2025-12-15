import { initWeb3, getContracts, getWalletAddress } from "@/utils/web3";

/**
 * Fetch all jobs from blockchain
 */
export async function getJobs(token, { location, company_id, searchQuery } = {}) {
  try {
    await initWeb3();
    const { jobPortal, companyRegistry } = getContracts();
    
    let jobs = [];
    
    // Fetch based on filters
    if (location) {
      jobs = await jobPortal.getJobsByLocation(location);
    } else if (company_id) {
      jobs = await jobPortal.getJobsByCompany(company_id);
    } else {
      jobs = await jobPortal.getAllJobs();
    }
    
    // Transform and enrich job data
    const enrichedJobs = await Promise.all(
      jobs.map(async (job) => {
        try {
          const company = await companyRegistry.getCompany(job.companyId);
          
          return {
            id: Number(job.id),
            title: job.title,
            description: job.description,
            location: job.location,
            company_id: Number(job.companyId),
            requirements: job.requirements,
            job_type: job.jobType,
            tech_stack: job.techStack,
            experience: job.experience,
            recruiter_id: job.recruiter,
            isOpen: job.isOpen,
            created_at: new Date(Number(job.createdAt) * 1000).toISOString(),
            company: {
              name: company.name,
              logo_url: company.logoUrl,
            },
            saved: [],
          };
        } catch (error) {
          console.error("Error enriching job:", error);
          return null;
        }
      })
    );
    
    // Filter out any failed jobs and apply search query
    let filteredJobs = enrichedJobs.filter((job) => job !== null);
    
    if (searchQuery) {
      filteredJobs = filteredJobs.filter((job) =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filteredJobs;
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return null;
  }
}

/**
 * Fetch saved jobs for current user
 */
export async function getSavedJobs(token, { user_id }) {
  try {
    await initWeb3();
    const { applicationManager, jobPortal, companyRegistry } = getContracts();
    
    const savedJobIds = await applicationManager.getSavedJobs(user_id);
    
    const savedJobs = await Promise.all(
      savedJobIds.map(async (jobId) => {
        try {
          const job = await jobPortal.getJob(jobId);
          const company = await companyRegistry.getCompany(job.companyId);
          
          return {
            job_id: Number(job.id),
            job: {
              id: Number(job.id),
              title: job.title,
              description: job.description,
              location: job.location,
              company_id: Number(job.companyId),
              requirements: job.requirements,
              job_type: job.jobType,
              tech_stack: job.techStack,
              experience: job.experience,
              recruiter_id: job.recruiter,
              isOpen: job.isOpen,
              created_at: new Date(Number(job.createdAt) * 1000).toISOString(),
              company: {
                name: company.name,
                logo_url: company.logoUrl,
              },
            },
          };
        } catch (error) {
          console.error("Error fetching saved job:", error);
          return null;
        }
      })
    );
    
    return savedJobs.filter((job) => job !== null);
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    return null;
  }
}

/**
 * Fetch a single job by ID
 */
export async function getSingleJob(token, { job_id }) {
  try {
    await initWeb3();
    const { jobPortal, companyRegistry, applicationManager } = getContracts();
    
    const job = await jobPortal.getJob(job_id);
    const company = await companyRegistry.getCompany(job.companyId);
    const applications = await applicationManager.getJobApplications(job_id);
    
    return {
      id: Number(job.id),
      title: job.title,
      description: job.description,
      location: job.location,
      company_id: Number(job.companyId),
      requirements: job.requirements,
      job_type: job.jobType,
      tech_stack: job.techStack,
      experience: job.experience,
      recruiter_id: job.recruiter,
      isOpen: job.isOpen,
      created_at: new Date(Number(job.createdAt) * 1000).toISOString(),
      company: {
        name: company.name,
        logo_url: company.logoUrl,
      },
      applications: applications.map((app) => ({
        id: Number(app.id),
        job_id: Number(app.jobId),
        candidate_id: app.candidate,
        resume: app.resumeUrl,
        skills: app.skills,
        experience: app.experience,
        education: app.education,
        status: ["applied", "interviewing", "hired", "rejected"][app.status],
        created_at: new Date(Number(app.appliedAt) * 1000).toISOString(),
      })),
    };
  } catch (error) {
    console.error("Error fetching job:", error);
    return null;
  }
}

/**
 * Save or unsave a job
 */
export async function saveJob(token, { alreadySaved }, saveData) {
  try {
    await initWeb3();
    const { applicationManager } = getContracts();
    
    let tx;
    if (alreadySaved) {
      tx = await applicationManager.unsaveJob(saveData.job_id);
    } else {
      tx = await applicationManager.saveJob(saveData.job_id);
    }
    
    await tx.wait();
    return { success: true };
  } catch (error) {
    console.error("Error saving/unsaving job:", error);
    throw error;
  }
}

/**
 * Toggle job hiring status
 */
export async function updateHiringStatus(token, { job_id }, isOpen) {
  try {
    await initWeb3();
    const { jobPortal } = getContracts();
    
    const tx = await jobPortal.updateJobStatus(job_id, isOpen);
    await tx.wait();
    
    const job = await jobPortal.getJob(job_id);
    
    return [{
      id: Number(job.id),
      isOpen: job.isOpen,
    }];
  } catch (error) {
    console.error("Error updating hiring status:", error);
    return null;
  }
}

/**
 * Get jobs created by current user
 */
export async function getMyJobs(token, { recruiter_id }) {
  try {
    await initWeb3();
    const { jobPortal, companyRegistry } = getContracts();
    
    const jobs = await jobPortal.getRecruiterJobs(recruiter_id);
    
    const enrichedJobs = await Promise.all(
      jobs.map(async (job) => {
        try {
          const company = await companyRegistry.getCompany(job.companyId);
          
          return {
            id: Number(job.id),
            title: job.title,
            description: job.description,
            location: job.location,
            company_id: Number(job.companyId),
            requirements: job.requirements,
            job_type: job.jobType,
            tech_stack: job.techStack,
            experience: job.experience,
            recruiter_id: job.recruiter,
            isOpen: job.isOpen,
            created_at: new Date(Number(job.createdAt) * 1000).toISOString(),
            company: {
              name: company.name,
              logo_url: company.logoUrl,
            },
          };
        } catch (error) {
          console.error("Error enriching job:", error);
          return null;
        }
      })
    );
    
    return enrichedJobs.filter((job) => job !== null);
  } catch (error) {
    console.error("Error fetching my jobs:", error);
    return null;
  }
}

/**
 * Delete a job
 */
export async function deleteJob(token, { job_id }) {
  try {
    await initWeb3();
    const { jobPortal } = getContracts();
    
    const tx = await jobPortal.deleteJob(job_id);
    await tx.wait();
    
    return { success: true };
  } catch (error) {
    console.error("Error deleting job:", error);
    throw error;
  }
}

/**
 * Post a new job
 */
export async function addNewJob(token, _, jobData) {
  try {
    await initWeb3();
    const { jobPortal } = getContracts();
    
    // Post job to blockchain
    const tx = await jobPortal.postJob(
      jobData.title,
      jobData.description,
      jobData.location,
      jobData.company_id,
      jobData.requirements,
      jobData.job_type || "",
      jobData.tech_stack || "",
      jobData.experience || "",
      jobData.isOpen !== undefined ? jobData.isOpen : true
    );
    
    console.log("Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt.hash);
    
    // Get the job ID from event
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "JobPosted"
    );
    
    if (event) {
      const jobId = event.args[0];
      const job = await jobPortal.getJob(jobId);
      
      return [{
        id: Number(job.id),
        title: job.title,
        description: job.description,
        location: job.location,
        company_id: Number(job.companyId),
        requirements: job.requirements,
        job_type: job.jobType,
        tech_stack: job.techStack,
        experience: job.experience,
        recruiter_id: job.recruiter,
        isOpen: job.isOpen,
        created_at: new Date(Number(job.createdAt) * 1000).toISOString(),
      }];
    }
    
    throw new Error("Failed to retrieve job data");
  } catch (error) {
    console.error("Error adding job:", error);
    throw new Error("Failed to create job on blockchain");
  }
}
