require("dotenv").config();
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  const RPC_URL = process.env.RPC_URL;
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  const VAULT_ADDRESS = process.env.VAULT_ADDRESS;

  if (!RPC_URL || !PRIVATE_KEY || !VAULT_ADDRESS) {
    throw new Error("Missing env vars: RPC_URL, PRIVATE_KEY, VAULT_ADDRESS");
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  const artifactPath = path.join(__dirname, "build", "BaitVault.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const vault = new ethers.Contract(VAULT_ADDRESS, artifact.abi, wallet);

  // Load from file or define inline
  const addresses = JSON.parse(fs.readFileSync(path.join(__dirname, "whitelist.json"), "utf8"));

  console.log(`Whitelisting ${addresses.length} addresses...`);
  let success = 0, failed = 0;

  for (const addr of addresses) {
    try {
      const tx = await vault.setWhitelist(addr, true);
      console.log(`→ sent: ${addr} | tx: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`   ✓ mined in block ${receipt.blockNumber}, gasUsed=${receipt.gasUsed.toString()}`);
      success++;
    } catch (err) {
      console.error(`   ✗ failed: ${addr} | ${err?.message || err}`);
      failed++;
    }
  }

  console.log(`Done. success=${success}, failed=${failed}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
