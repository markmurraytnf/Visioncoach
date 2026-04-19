/**
 * CryptoMiner Pro - Official Merged Logic
 */

// --- 1. Global State ---
let isMining = false;
let userWallet = null;
let currentBalance = 0.00000000;
let miningInterval = null;
let miner = null; // For the Real WebMiner logic

// CONFIGURATION: Replace with your actual Monero address for real mining
const YOUR_XMR_ADDRESS = "4B9pCtvG...zzDTG9MT2f"; 

// --- 2. Wallet Connection Logic ---
async function handleWalletConnect() {
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Capture the first address in the array
            userWallet = accounts[0]; 
            
            // Format address for UI: 0x1234...abcd
            const shortAddr = `${userWallet.slice(0, 6)}...${userWallet.slice(-4)}`;
            
            const connectBtn = document.getElementById('connect-btn');
            connectBtn.innerText = `ID: ${shortAddr}`;
            connectBtn.style.backgroundColor = "#00ff88"; 
            connectBtn.style.color = "#0d1117";
            
            document.getElementById('withdraw-btn').style.display = "inline-block";
            console.log("Connected to:", userWallet);
        } catch (error) {
            console.error("Connection Error:", error);
            alert("Connection failed or rejected.");
        }
    } else {
        alert("MetaMask not found! Please install the Chrome extension.");
    }
}

// --- 3. Market Data (API) ---
async function updateMarketData() {
    try {
        const response = await fetch('https://coingecko.com');
        const data = await response.json();
        const price = data.bitcoin.usd;
        
        const btcPriceEl = document.getElementById('btc-price');
        if (btcPriceEl) btcPriceEl.innerText = `$${price.toLocaleString()}`;
        
        const profitValEl = document.getElementById('profit-val');
        if (isMining && profitValEl) {
            profitValEl.innerText = `$${(currentBalance * price).toFixed(2)}`;
        }
    } catch (e) {
        console.log("Price update failed.");
    }
}

// --- 4. Unified Mining Logic ---
function toggleMining() {
    const mineBtn = document.getElementById('mine-btn');
    const pulseDot = document.getElementById('pulse-dot');
    const statusLabel = document.getElementById('status-label');
    
    isMining = !isMining;
    
    if (isMining) {
        // UI Updates
        mineBtn.innerText = "Stop Mining";
        mineBtn.style.borderColor = "#ff4444";
        mineBtn.style.color = "#ff4444";
        if (pulseDot) pulseDot.classList.add('active-pulse');
        statusLabel.innerText = "Hardware Active";
        
        // Start Visual Counter
        miningInterval = setInterval(() => {
            currentBalance += 0.00000001;
            document.getElementById('balance').innerText = `${currentBalance.toFixed(8)} BTC`;
            document.getElementById('hashrate').innerText = `${(45 + Math.random()).toFixed(1)} TH/s`;
        }, 1000);

        // OPTIONAL: Start REAL WebMiner if library is present
        /*
        if (typeof WebMiner !== 'undefined') {
            miner = new WebMiner({ address: YOUR_XMR_ADDRESS, pool: 'pool.supportxmr.com:443' });
            miner.start();
        }
        */
    } else {
        // UI Updates
        mineBtn.innerText = "Start Mining";
        mineBtn.style.borderColor = "#00ff88";
        mineBtn.style.color = "#00ff88";
        if (pulseDot) pulseDot.classList.remove('active-pulse');
        statusLabel.innerText = "System Idle";
        
        // Stop Everything
        clearInterval(miningInterval);
        if (miner) miner.stop();
        document.getElementById('hashrate').innerText = "0.0 TH/s";
    }
}

// --- 5. Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const savedWallet = localStorage.getItem('userWallet');
    const connectBtn = document.getElementById('connect-btn');

    if (savedWallet) {
        // Update UI to show we are connected
        const shortAddr = `${savedWallet.slice(0, 6)}...${savedWallet.slice(-4)}`;
        connectBtn.innerText = `ID: ${shortAddr}`;
        connectBtn.style.backgroundColor = "#00ff88";
        connectBtn.style.color = "#0d1117";
        connectBtn.href = "#"; // Disable the link since we are connected
        
        // Show withdraw button
        if(document.getElementById('withdraw-btn')) {
            document.getElementById('withdraw-btn').style.display = "inline-block";
        }
    }

    // Initialize regular dashboard functions
    updateMarketData();
    const mineBtn = document.getElementById('mine-btn');
    if (mineBtn) mineBtn.onclick = toggleMining;
});