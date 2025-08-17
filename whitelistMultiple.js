const fs = require("fs");
const Web3 = require("web3");

// === CONFIGURE YOUR RPC & WALLET ===
const RPC_URL = "https://eth-hoodi.g.alchemy.com/v2/abKdlfrAH5SCZZBD8j-lOj98Y_9d9jCL"; 
const PRIVATE_KEY = "d1a57b2975a9570383839f3ce40dc30d2a3681bb3544d0677ff19f521cf9918b";

// === CONTRACT DETAILS ===
const VAULT_ADDRESS = "0x436534C110E87b76a2A9FF08db0B5676Ce0a8F6c"; // your deployed vault
const ADDRESSES_TO_WHITELIST = [
    "0x66c3fd6494DCf362afCa098b5496aF44FE793ccF",
    "0xE1742a6cFF0139DdCEE87F024c755283B6A988Be",
    "0xa5a7468bda6ffE54e7A9bf8e88CA196A506c7124"
];

// Load the ABI
const abi = JSON.parse(fs.readFileSync("./build/BaitVault_sol_BaitVault.abi", "utf8"));

// === WHITELIST FUNCTION ===
async function whitelistMultiple() {
    const web3 = new Web3(RPC_URL);
    const account = web3.eth.accounts.privateKeyToAccount(PRIVATE_KEY);
    web3.eth.accounts.wallet.add(account);

    const vault = new web3.eth.Contract(abi, VAULT_ADDRESS);

    for (let addr of ADDRESSES_TO_WHITELIST) {
        console.log("Whitelisting address:", addr);
        const tx = await vault.methods.whitelistUser(addr, true)
            .send({ from: account.address, gas: 100000 });
        console.log("✅ Whitelisted! Tx hash:", tx.transactionHash);
    }

    console.log("All addresses whitelisted!");
}

whitelistMultiple().catch(console.error);
