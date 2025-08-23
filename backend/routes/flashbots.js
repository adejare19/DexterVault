import express from "express";
import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const abi = [
  "function relayerOnlyWithdraw(address token, address beneficiary, uint256 amount, bytes secret)"
];
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

router.post("/withdraw", async (req, res) => {
  try {
    const { token, beneficiary, amount, secret } = req.body;
    const tx = await contract.relayerOnlyWithdraw(token, beneficiary, amount, secret);
    res.json({ hash: tx.hash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
