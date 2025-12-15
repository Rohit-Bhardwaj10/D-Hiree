// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CompanyRegistry {
    struct Company {
        uint256 id;
        string name;
        string logoUrl; // IPFS hash or URL
        address owner;
        uint256 createdAt;
        bool exists;
    }

    uint256 private companyCounter;
    mapping(uint256 => Company) public companies;
    mapping(address => uint256[]) public ownerCompanies;
    
    event CompanyRegistered(uint256 indexed companyId, string name, address indexed owner);
    event CompanyUpdated(uint256 indexed companyId, string name, string logoUrl);
    
    modifier companyExists(uint256 _companyId) {
        require(companies[_companyId].exists, "Company does not exist");
        _;
    }
    
    modifier onlyCompanyOwner(uint256 _companyId) {
        require(companies[_companyId].owner == msg.sender, "Not company owner");
        _;
    }

    function registerCompany(
        string memory _name,
        string memory _logoUrl
    ) external returns (uint256) {
        companyCounter++;
        
        Company memory newCompany = Company({
            id: companyCounter,
            name: _name,
            logoUrl: _logoUrl,
            owner: msg.sender,
            createdAt: block.timestamp,
            exists: true
        });
        
        companies[companyCounter] = newCompany;
        ownerCompanies[msg.sender].push(companyCounter);
        
        emit CompanyRegistered(companyCounter, _name, msg.sender);
        
        return companyCounter;
    }
    
    function updateCompany(
        uint256 _companyId,
        string memory _name,
        string memory _logoUrl
    ) external companyExists(_companyId) onlyCompanyOwner(_companyId) {
        companies[_companyId].name = _name;
        companies[_companyId].logoUrl = _logoUrl;
        
        emit CompanyUpdated(_companyId, _name, _logoUrl);
    }
    
    function getCompany(uint256 _companyId) 
        external 
        view 
        companyExists(_companyId) 
        returns (Company memory) 
    {
        return companies[_companyId];
    }
    
    function getAllCompanies() external view returns (Company[] memory) {
        Company[] memory allCompanies = new Company[](companyCounter);
        
        for (uint256 i = 1; i <= companyCounter; i++) {
            if (companies[i].exists) {
                allCompanies[i - 1] = companies[i];
            }
        }
        
        return allCompanies;
    }
    
    function getOwnerCompanies(address _owner) external view returns (Company[] memory) {
        uint256[] memory companyIds = ownerCompanies[_owner];
        Company[] memory result = new Company[](companyIds.length);
        
        for (uint256 i = 0; i < companyIds.length; i++) {
            result[i] = companies[companyIds[i]];
        }
        
        return result;
    }
    
    function getTotalCompanies() external view returns (uint256) {
        return companyCounter;
    }
}
