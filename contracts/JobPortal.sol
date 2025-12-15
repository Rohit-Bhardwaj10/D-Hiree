// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract JobPortal {
    struct Job {
        uint256 id;
        string title;
        string description;
        string location;
        uint256 companyId;
        string requirements; // JSON string or IPFS hash
        string jobType;
        string techStack;
        string experience;
        address recruiter;
        bool isOpen;
        uint256 createdAt;
        bool exists;
    }

    uint256 private jobCounter;
    mapping(uint256 => Job) public jobs;
    mapping(address => uint256[]) public recruiterJobs;
    mapping(uint256 => uint256[]) public companyJobs;

    event JobPosted(
        uint256 indexed jobId,
        string title,
        uint256 indexed companyId,
        address indexed recruiter
    );
    event JobUpdated(uint256 indexed jobId, bool isOpen);
    event JobDeleted(uint256 indexed jobId);

    modifier jobExists(uint256 _jobId) {
        require(jobs[_jobId].exists, "Job does not exist");
        _;
    }

    modifier onlyRecruiter(uint256 _jobId) {
        require(jobs[_jobId].recruiter == msg.sender, "Not job recruiter");
        _;
    }

    function postJob(
        string memory _title,
        string memory _description,
        string memory _location,
        uint256 _companyId,
        string memory _requirements,
        string memory _jobType,
        string memory _techStack,
        string memory _experience,
        bool _isOpen
    ) external returns (uint256) {
        jobCounter++;

        Job memory newJob = Job({
            id: jobCounter,
            title: _title,
            description: _description,
            location: _location,
            companyId: _companyId,
            requirements: _requirements,
            jobType: _jobType,
            techStack: _techStack,
            experience: _experience,
            recruiter: msg.sender,
            isOpen: _isOpen,
            createdAt: block.timestamp,
            exists: true
        });

        jobs[jobCounter] = newJob;
        recruiterJobs[msg.sender].push(jobCounter);
        companyJobs[_companyId].push(jobCounter);

        emit JobPosted(jobCounter, _title, _companyId, msg.sender);

        return jobCounter;
    }

    function updateJobStatus(
        uint256 _jobId,
        bool _isOpen
    ) external jobExists(_jobId) onlyRecruiter(_jobId) {
        jobs[_jobId].isOpen = _isOpen;
        emit JobUpdated(_jobId, _isOpen);
    }

    function deleteJob(
        uint256 _jobId
    ) external jobExists(_jobId) onlyRecruiter(_jobId) {
        jobs[_jobId].exists = false;
        emit JobDeleted(_jobId);
    }

    function getJob(
        uint256 _jobId
    ) external view jobExists(_jobId) returns (Job memory) {
        return jobs[_jobId];
    }

    function getAllJobs() external view returns (Job[] memory) {
        uint256 activeJobCount = 0;

        // Count active jobs
        for (uint256 i = 1; i <= jobCounter; i++) {
            if (jobs[i].exists) {
                activeJobCount++;
            }
        }

        Job[] memory allJobs = new Job[](activeJobCount);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= jobCounter; i++) {
            if (jobs[i].exists) {
                allJobs[currentIndex] = jobs[i];
                currentIndex++;
            }
        }

        return allJobs;
    }

    function getJobsByLocation(
        string memory _location
    ) external view returns (Job[] memory) {
        uint256 count = 0;

        // Count matching jobs
        for (uint256 i = 1; i <= jobCounter; i++) {
            if (
                jobs[i].exists &&
                keccak256(bytes(jobs[i].location)) ==
                keccak256(bytes(_location))
            ) {
                count++;
            }
        }

        Job[] memory matchingJobs = new Job[](count);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= jobCounter; i++) {
            if (
                jobs[i].exists &&
                keccak256(bytes(jobs[i].location)) ==
                keccak256(bytes(_location))
            ) {
                matchingJobs[currentIndex] = jobs[i];
                currentIndex++;
            }
        }

        return matchingJobs;
    }

    function getJobsByCompany(
        uint256 _companyId
    ) external view returns (Job[] memory) {
        uint256[] memory jobIds = companyJobs[_companyId];
        uint256 activeCount = 0;

        // Count active jobs
        for (uint256 i = 0; i < jobIds.length; i++) {
            if (jobs[jobIds[i]].exists) {
                activeCount++;
            }
        }

        Job[] memory companyJobsList = new Job[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < jobIds.length; i++) {
            if (jobs[jobIds[i]].exists) {
                companyJobsList[currentIndex] = jobs[jobIds[i]];
                currentIndex++;
            }
        }

        return companyJobsList;
    }

    function getRecruiterJobs(
        address _recruiter
    ) external view returns (Job[] memory) {
        uint256[] memory jobIds = recruiterJobs[_recruiter];
        uint256 activeCount = 0;

        // Count active jobs
        for (uint256 i = 0; i < jobIds.length; i++) {
            if (jobs[jobIds[i]].exists) {
                activeCount++;
            }
        }

        Job[] memory recruiterJobsList = new Job[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < jobIds.length; i++) {
            if (jobs[jobIds[i]].exists) {
                recruiterJobsList[currentIndex] = jobs[jobIds[i]];
                currentIndex++;
            }
        }

        return recruiterJobsList;
    }

    function getTotalJobs() external view returns (uint256) {
        return jobCounter;
    }
}
