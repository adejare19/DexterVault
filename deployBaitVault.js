const fs = require("fs");
const Web3 = require("web3");

// === CONFIGURE YOUR RPC & WALLET ===
const RPC_URL = "https://eth-hoodi.g.alchemy.com/v2/abKdlfrAH5SCZZBD8j-lOj98Y_9d9jCL"; 
const PRIVATE_KEY = "d1a57b2975a9570383839f3ce40dc30d2a3681bb3544d0677ff19f521cf9918b";

// === CONTRACT BUILD FILES ===
const abi = JSON.parse(fs.readFileSync("./build/BaitVault_sol_BaitVault.abi", "utf8"));
const bytecode = fs.readFileSync("./build/BaitVault_sol_BaitVault.bin", "utf8");


// === DEPLOY FUNCTION ===
async function deploy() {
    const web3 = new Web3(RPC_URL);
    const account = web3.eth.accounts.privateKeyToAccount(PRIVATE_KEY);
    web3.eth.accounts.wallet.add(account);

    const contract = new web3.eth.Contract(abi);

    console.log("Deploying BaitVault contract...");
    const deployed = await contract
        .deploy({ data: "0x" + bytecode })
        .send({ from: account.address, gas: 3000000 });

    console.log("✅ BaitVault deployed at:", deployed.options.address);
}

deploy().catch(console.error);
