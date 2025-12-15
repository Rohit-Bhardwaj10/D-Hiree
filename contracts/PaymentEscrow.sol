// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PaymentEscrow {
    enum PaymentStatus {
        Pending, // Payment deposited by recruiter
        Released, // Payment released to candidate
        Refunded, // Payment refunded to recruiter
        InDispute // Conflict raised
    }

    enum DisputeStatus {
        None,
        Raised,
        Resolved
    }

    struct Payment {
        uint256 id;
        uint256 jobId;
        uint256 applicationId;
        address recruiter;
        address candidate;
        uint256 amount;
        PaymentStatus status;
        uint256 createdAt;
        uint256 releasedAt;
        bool exists;
    }

    struct Dispute {
        uint256 id;
        uint256 paymentId;
        address raisedBy;
        string reason;
        string evidence; // IPFS hash
        DisputeStatus status;
        string resolution;
        address resolvedBy;
        uint256 createdAt;
        uint256 resolvedAt;
        bool exists;
    }

    uint256 private paymentCounter;
    uint256 private disputeCounter;

    mapping(uint256 => Payment) public payments;
    mapping(uint256 => Dispute) public disputes;
    mapping(uint256 => uint256) public applicationPayments; // applicationId => paymentId
    mapping(uint256 => uint256) public paymentDisputes; // paymentId => disputeId
    mapping(address => uint256[]) public recruiterPayments;
    mapping(address => uint256[]) public candidatePayments;

    // Admin/Arbiter address for dispute resolution
    address public arbiter;

    event PaymentCreated(
        uint256 indexed paymentId,
        uint256 indexed jobId,
        uint256 indexed applicationId,
        address recruiter,
        address candidate,
        uint256 amount
    );

    event PaymentReleased(
        uint256 indexed paymentId,
        address indexed candidate,
        uint256 amount
    );

    event PaymentRefunded(
        uint256 indexed paymentId,
        address indexed recruiter,
        uint256 amount
    );

    event DisputeRaised(
        uint256 indexed disputeId,
        uint256 indexed paymentId,
        address indexed raisedBy,
        string reason
    );

    event DisputeResolved(
        uint256 indexed disputeId,
        uint256 indexed paymentId,
        string resolution,
        address indexed resolvedBy
    );

    modifier paymentExists(uint256 _paymentId) {
        require(payments[_paymentId].exists, "Payment does not exist");
        _;
    }

    modifier onlyRecruiter(uint256 _paymentId) {
        require(
            payments[_paymentId].recruiter == msg.sender,
            "Not payment recruiter"
        );
        _;
    }

    modifier onlyCandidate(uint256 _paymentId) {
        require(
            payments[_paymentId].candidate == msg.sender,
            "Not payment candidate"
        );
        _;
    }

    modifier onlyParty(uint256 _paymentId) {
        require(
            payments[_paymentId].recruiter == msg.sender ||
                payments[_paymentId].candidate == msg.sender,
            "Not a party to this payment"
        );
        _;
    }

    modifier onlyArbiter() {
        require(msg.sender == arbiter, "Only arbiter can call this");
        _;
    }

    constructor() {
        arbiter = msg.sender;
    }

    function setArbiter(address _newArbiter) external onlyArbiter {
        arbiter = _newArbiter;
    }

    /**
     * Create a payment escrow for a job application
     */
    function createPayment(
        uint256 _jobId,
        uint256 _applicationId,
        address _candidate
    ) external payable returns (uint256) {
        require(msg.value > 0, "Payment amount must be greater than 0");
        require(_candidate != address(0), "Invalid candidate address");
        require(
            applicationPayments[_applicationId] == 0,
            "Payment already exists for this application"
        );

        paymentCounter++;

        Payment memory newPayment = Payment({
            id: paymentCounter,
            jobId: _jobId,
            applicationId: _applicationId,
            recruiter: msg.sender,
            candidate: _candidate,
            amount: msg.value,
            status: PaymentStatus.Pending,
            createdAt: block.timestamp,
            releasedAt: 0,
            exists: true
        });

        payments[paymentCounter] = newPayment;
        applicationPayments[_applicationId] = paymentCounter;
        recruiterPayments[msg.sender].push(paymentCounter);
        candidatePayments[_candidate].push(paymentCounter);

        emit PaymentCreated(
            paymentCounter,
            _jobId,
            _applicationId,
            msg.sender,
            _candidate,
            msg.value
        );

        return paymentCounter;
    }

    /**
     * Release payment to candidate (recruiter action)
     */
    function releasePayment(
        uint256 _paymentId
    ) external paymentExists(_paymentId) onlyRecruiter(_paymentId) {
        Payment storage payment = payments[_paymentId];
        require(
            payment.status == PaymentStatus.Pending,
            "Payment not in pending status"
        );

        payment.status = PaymentStatus.Released;
        payment.releasedAt = block.timestamp;

        // Transfer funds to candidate
        (bool success, ) = payment.candidate.call{value: payment.amount}("");
        require(success, "Transfer failed");

        emit PaymentReleased(_paymentId, payment.candidate, payment.amount);
    }

    /**
     * Raise a dispute on a payment
     */
    function raiseDispute(
        uint256 _paymentId,
        string memory _reason,
        string memory _evidence
    )
        external
        paymentExists(_paymentId)
        onlyParty(_paymentId)
        returns (uint256)
    {
        Payment storage payment = payments[_paymentId];
        require(
            payment.status == PaymentStatus.Pending,
            "Payment not in pending status"
        );
        require(
            paymentDisputes[_paymentId] == 0,
            "Dispute already exists for this payment"
        );

        payment.status = PaymentStatus.InDispute;

        disputeCounter++;

        Dispute memory newDispute = Dispute({
            id: disputeCounter,
            paymentId: _paymentId,
            raisedBy: msg.sender,
            reason: _reason,
            evidence: _evidence,
            status: DisputeStatus.Raised,
            resolution: "",
            resolvedBy: address(0),
            createdAt: block.timestamp,
            resolvedAt: 0,
            exists: true
        });

        disputes[disputeCounter] = newDispute;
        paymentDisputes[_paymentId] = disputeCounter;

        emit DisputeRaised(disputeCounter, _paymentId, msg.sender, _reason);

        return disputeCounter;
    }

    /**
     * Resolve a dispute (arbiter or mutual agreement)
     * @param _releaseToCandidate - true to release to candidate, false to refund recruiter
     */
    function resolveDispute(
        uint256 _disputeId,
        bool _releaseToCandidate,
        string memory _resolution
    ) external {
        require(disputes[_disputeId].exists, "Dispute does not exist");
        Dispute storage dispute = disputes[_disputeId];
        require(
            dispute.status == DisputeStatus.Raised,
            "Dispute not in raised status"
        );

        Payment storage payment = payments[dispute.paymentId];

        // Only arbiter or the party NOT who raised can resolve
        bool canResolve = msg.sender == arbiter ||
            (msg.sender == payment.recruiter &&
                dispute.raisedBy == payment.candidate) ||
            (msg.sender == payment.candidate &&
                dispute.raisedBy == payment.recruiter);

        require(canResolve, "Not authorized to resolve this dispute");

        dispute.status = DisputeStatus.Resolved;
        dispute.resolution = _resolution;
        dispute.resolvedBy = msg.sender;
        dispute.resolvedAt = block.timestamp;

        if (_releaseToCandidate) {
            payment.status = PaymentStatus.Released;
            payment.releasedAt = block.timestamp;
            (bool success, ) = payment.candidate.call{value: payment.amount}(
                ""
            );
            require(success, "Transfer failed");
            emit PaymentReleased(
                dispute.paymentId,
                payment.candidate,
                payment.amount
            );
        } else {
            payment.status = PaymentStatus.Refunded;
            (bool success, ) = payment.recruiter.call{value: payment.amount}(
                ""
            );
            require(success, "Refund failed");
            emit PaymentRefunded(
                dispute.paymentId,
                payment.recruiter,
                payment.amount
            );
        }

        emit DisputeResolved(
            _disputeId,
            dispute.paymentId,
            _resolution,
            msg.sender
        );
    }

    /**
     * Get payment details
     */
    function getPayment(
        uint256 _paymentId
    ) external view paymentExists(_paymentId) returns (Payment memory) {
        return payments[_paymentId];
    }

    /**
     * Get payment by application ID
     */
    function getPaymentByApplication(
        uint256 _applicationId
    ) external view returns (Payment memory) {
        uint256 paymentId = applicationPayments[_applicationId];
        require(paymentId != 0, "No payment for this application");
        return payments[paymentId];
    }

    /**
     * Get dispute details
     */
    function getDispute(
        uint256 _disputeId
    ) external view returns (Dispute memory) {
        require(disputes[_disputeId].exists, "Dispute does not exist");
        return disputes[_disputeId];
    }

    /**
     * Get dispute by payment ID
     */
    function getDisputeByPayment(
        uint256 _paymentId
    ) external view returns (Dispute memory) {
        uint256 disputeId = paymentDisputes[_paymentId];
        require(disputeId != 0, "No dispute for this payment");
        return disputes[disputeId];
    }

    /**
     * Get all payments for a recruiter
     */
    function getRecruiterPayments(
        address _recruiter
    ) external view returns (Payment[] memory) {
        uint256[] memory paymentIds = recruiterPayments[_recruiter];
        Payment[] memory result = new Payment[](paymentIds.length);

        for (uint256 i = 0; i < paymentIds.length; i++) {
            result[i] = payments[paymentIds[i]];
        }

        return result;
    }

    /**
     * Get all payments for a candidate
     */
    function getCandidatePayments(
        address _candidate
    ) external view returns (Payment[] memory) {
        uint256[] memory paymentIds = candidatePayments[_candidate];
        Payment[] memory result = new Payment[](paymentIds.length);

        for (uint256 i = 0; i < paymentIds.length; i++) {
            result[i] = payments[paymentIds[i]];
        }

        return result;
    }

    /**
     * Get total payments count
     */
    function getTotalPayments() external view returns (uint256) {
        return paymentCounter;
    }

    /**
     * Get total disputes count
     */
    function getTotalDisputes() external view returns (uint256) {
        return disputeCounter;
    }
}
