// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract TripleReceiptBridge {
    struct Receipt { bytes32 txHash; address user; uint amount; uint timestamp; uint8 point; }
    mapping(bytes32 => Receipt[3]) public receipts;
    event ReceiptCreated(bytes32 indexed id, uint8 point, address user, uint amount);
    
    function createReceiptA(bytes32 id, uint amount) external {
        receipts[id][0] = Receipt(blockhash(block.number-1), msg.sender, amount, block.timestamp, 1);
        emit ReceiptCreated(id, 1, msg.sender, amount);
    }
    function attestReceiptB(bytes32 id) external {
        receipts[id][1] = Receipt(receipts[id][0].txHash, receipts[id][0].user, receipts[id][0].amount, block.timestamp, 2);
        emit ReceiptCreated(id, 2, receipts[id][0].user, receipts[id][0].amount);
    }
    function mintReceiptC(bytes32 id) external {
        receipts[id][2] = Receipt(receipts[id][0].txHash, receipts[id][0].user, receipts[id][0].amount, block.timestamp, 3);
        emit ReceiptCreated(id, 3, receipts[id][0].user, receipts[id][0].amount);
    }
    function verify(bytes32 id) external view returns (bool) {
        return receipts[id][0].timestamp !=0 && receipts[id][1].timestamp !=0 && receipts[id][2].timestamp !=0;
    }
}
