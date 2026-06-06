// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ArcTip {
    struct Tip {
        address from;
        address to;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    Tip[] public tips;
    mapping(address => uint256) public totalReceived;
    mapping(address => uint256) public totalSent;

    event Tipped(address indexed from, address indexed to, uint256 amount, string message);

    function tip(address to, string calldata message) external payable {
        require(msg.value > 0, "Amount required");
        require(to != address(0), "Invalid recipient");
        (bool ok,) = payable(to).call{value: msg.value}("");
        require(ok, "Transfer failed");
        tips.push(Tip(msg.sender, to, msg.value, message, block.timestamp));
        totalReceived[to] += msg.value;
        totalSent[msg.sender] += msg.value;
        emit Tipped(msg.sender, to, msg.value, message);
    }

    function getRecentTips(uint256 count) external view returns (Tip[] memory) {
        uint256 total = tips.length;
        uint256 n = count > total ? total : count;
        Tip[] memory result = new Tip[](n);
        for (uint256 i = 0; i < n; i++) result[i] = tips[total - n + i];
        return result;
    }

    function totalTips() external view returns (uint256) { return tips.length; }
}
