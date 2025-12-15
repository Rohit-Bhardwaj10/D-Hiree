// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ApplicationManager {
    enum ApplicationStatus {
        Applied,
        Interviewing,
        Hired,
        Rejected
    }

    struct Application {
        uint256 id;
        uint256 jobId;
        address candidate;
        string resumeUrl; // IPFS hash
        string skills;
        string experience;
        string education;
        ApplicationStatus status;
        uint256 appliedAt;
        bool exists;
    }

    struct SavedJob {
        uint256 jobId;
        address candidate;
        uint256 savedAt;
        bool exists;
    }

    uint256 private applicationCounter;
    mapping(uint256 => Application) public applications;
    mapping(address => uint256[]) public candidateApplications;
    mapping(uint256 => uint256[]) public jobApplications;
    mapping(bytes32 => bool) private savedJobsMap; // hash of (candidate + jobId)
    mapping(address => uint256[]) public candidateSavedJobs;

    event ApplicationSubmitted(
        uint256 indexed applicationId,
        uint256 indexed jobId,
        address indexed candidate
    );
    event ApplicationStatusUpdated(
        uint256 indexed applicationId,
        ApplicationStatus status
    );
    event JobSaved(uint256 indexed jobId, address indexed candidate);
    event JobUnsaved(uint256 indexed jobId, address indexed candidate);

    modifier applicationExists(uint256 _applicationId) {
        require(
            applications[_applicationId].exists,
            "Application does not exist"
        );
        _;
    }

    function applyToJob(
        uint256 _jobId,
        string memory _resumeUrl,
        string memory _skills,
        string memory _experience,
        string memory _education
    ) external returns (uint256) {
        applicationCounter++;

        Application memory newApplication = Application({
            id: applicationCounter,
            jobId: _jobId,
            candidate: msg.sender,
            resumeUrl: _resumeUrl,
            skills: _skills,
            experience: _experience,
            education: _education,
            status: ApplicationStatus.Applied,
            appliedAt: block.timestamp,
            exists: true
        });

        applications[applicationCounter] = newApplication;
        candidateApplications[msg.sender].push(applicationCounter);
        jobApplications[_jobId].push(applicationCounter);

        emit ApplicationSubmitted(applicationCounter, _jobId, msg.sender);

        return applicationCounter;
    }

    function updateApplicationStatus(
        uint256 _applicationId,
        ApplicationStatus _status
    ) external applicationExists(_applicationId) {
        // In a real implementation, you'd verify the caller is the job recruiter
        applications[_applicationId].status = _status;
        emit ApplicationStatusUpdated(_applicationId, _status);
    }

    function getApplication(
        uint256 _applicationId
    )
        external
        view
        applicationExists(_applicationId)
        returns (Application memory)
    {
        return applications[_applicationId];
    }

    function getCandidateApplications(
        address _candidate
    ) external view returns (Application[] memory) {
        uint256[] memory appIds = candidateApplications[_candidate];
        Application[] memory result = new Application[](appIds.length);

        for (uint256 i = 0; i < appIds.length; i++) {
            if (applications[appIds[i]].exists) {
                result[i] = applications[appIds[i]];
            }
        }

        return result;
    }

    function getJobApplications(
        uint256 _jobId
    ) external view returns (Application[] memory) {
        uint256[] memory appIds = jobApplications[_jobId];
        uint256 activeCount = 0;

        // Count active applications
        for (uint256 i = 0; i < appIds.length; i++) {
            if (applications[appIds[i]].exists) {
                activeCount++;
            }
        }

        Application[] memory result = new Application[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < appIds.length; i++) {
            if (applications[appIds[i]].exists) {
                result[currentIndex] = applications[appIds[i]];
                currentIndex++;
            }
        }

        return result;
    }

    // Saved Jobs functionality
    function saveJob(uint256 _jobId) external {
        bytes32 saveKey = keccak256(abi.encodePacked(msg.sender, _jobId));
        require(!savedJobsMap[saveKey], "Job already saved");

        savedJobsMap[saveKey] = true;
        candidateSavedJobs[msg.sender].push(_jobId);

        emit JobSaved(_jobId, msg.sender);
    }

    function unsaveJob(uint256 _jobId) external {
        bytes32 saveKey = keccak256(abi.encodePacked(msg.sender, _jobId));
        require(savedJobsMap[saveKey], "Job not saved");

        savedJobsMap[saveKey] = false;

        // Remove from array (note: this leaves a gap, could be optimized)
        uint256[] storage savedJobs = candidateSavedJobs[msg.sender];
        for (uint256 i = 0; i < savedJobs.length; i++) {
            if (savedJobs[i] == _jobId) {
                savedJobs[i] = savedJobs[savedJobs.length - 1];
                savedJobs.pop();
                break;
            }
        }

        emit JobUnsaved(_jobId, msg.sender);
    }

    function isJobSaved(
        address _candidate,
        uint256 _jobId
    ) external view returns (bool) {
        bytes32 saveKey = keccak256(abi.encodePacked(_candidate, _jobId));
        return savedJobsMap[saveKey];
    }

    function getSavedJobs(
        address _candidate
    ) external view returns (uint256[] memory) {
        return candidateSavedJobs[_candidate];
    }

    function getTotalApplications() external view returns (uint256) {
        return applicationCounter;
    }
}
