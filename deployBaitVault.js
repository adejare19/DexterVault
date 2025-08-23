require("dotenv").config();
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  const RPC_URL = process.env.RPC_URL;
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  const TOKEN_ADDRESS = process.env.TOKEN_ADDRESS;       
  const SECURITY_WALLET = process.env.SECURITY_WALLET;  
  const SECRET_HASH = process.env.SECRET_HASH;           
  const OWNER_ADDRESS = process.env.OWNER_ADDRESS || undefined;

  if (!RPC_URL || !PRIVATE_KEY || !TOKEN_ADDRESS || !SECURITY_WALLET || !SECRET_HASH) {
    throw new Error("Missing env vars: RPC_URL, PRIVATE_KEY, TOKEN_ADDRESS, SECURITY_WALLET, SECRET_HASH");
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  const artifactPath = path.join(__dirname, "build", "BaitVault.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);

  const tx = await factory.deploy(
    TOKEN_ADDRESS,
    SECURITY_WALLET,
    SECRET_HASH,
    OWNER_ADDRESS || wallet.address
  );
  console.log("Deploy tx:", tx.deploymentTransaction().hash);

  const contract = await tx.waitForDeployment();
  console.log("BaitVault deployed at:", await contract.getAddress());
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
