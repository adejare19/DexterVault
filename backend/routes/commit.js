import express from "express";
import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const abi = [
  "function commit(bytes32 commitment) external",
  "function reveal(address token,address beneficiary,uint256 amount,bytes32 secret) external"
];
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

// commit
router.post("/", async (req, res) => {
  try {
    const { commitment } = req.body;
    const tx = await contract.commit(commitment);
    res.json({ hash: tx.hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// reveal
router.post("/reveal", async (req, res) => {
  try {
    const { token, beneficiary, amount, secret } = req.body;
    const tx = await contract.reveal(token, beneficiary, amount, secret);
    res.json({ hash: tx.hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
