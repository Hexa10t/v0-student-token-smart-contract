// Web3 utilities for interacting with MXNB smart contract
import { ethers } from "ethers"

// MXNB Contract ABI (simplified - add full ABI in production)
export const MXNB_ABI = [
  "function registerStudent(address studentAddress, string calldata name, string calldata grade, string calldata allergies) external",
  "function depositToStudent(address student, uint256 amount, string calldata concept) external",
  "function placeOrder(address student, uint256 amount, string calldata items, bytes32 menuReference) external returns (uint256)",
  "function completeOrder(uint256 orderId, address cafeteriaWallet) external",
  "function getStudentBalance(address student) external view returns (uint256)",
  "function getStudentInfo(address student) external view returns (string memory name, string memory grade, address parent, uint256 balance, uint256 totalSpent, uint256 totalDeposits, string memory allergies)",
  "function getTransactionHistory(address student) external view returns (tuple(address user, address counterparty, uint256 amount, uint8 txType, string concept, uint256 timestamp, bytes32 reference)[] memory)",
  "function balanceOf(address account) external view returns (uint256)",
  "function mint(address to, uint256 amount) external",
  "event StudentRegistered(address indexed studentAddress, address indexed parent, string name, string grade)",
  "event DepositProcessed(address indexed student, address indexed depositor, uint256 amount, string concept, uint256 timestamp)",
  "event FoodOrderPlaced(uint256 indexed orderId, address indexed student, address indexed parent, uint256 amount, string items, bytes32 menuReference, uint256 timestamp)",
  "event OrderCompleted(uint256 indexed orderId, address indexed student, address indexed cafeteria, uint256 timestamp)",
]

export function getContractAddress(): string {
  const network = process.env.NEXT_PUBLIC_NETWORK || "testnet"

  if (network === "mainnet") {
    return process.env.NEXT_PUBLIC_MXNB_CONTRACT_ADDRESS_MAINNET || "0x0000000000000000000000000000000000000000"
  }

  return process.env.NEXT_PUBLIC_MXNB_CONTRACT_ADDRESS_TESTINET || "0x0000000000000000000000000000000000000000"
}

export const MXNB_CONTRACT_ADDRESS = getContractAddress()

// Get provider (read-only)
export function getProvider() {
  if (typeof window === "undefined") return null

  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || "https://rpc.sepolia.org"
  return new ethers.JsonRpcProvider(rpcUrl)
}

// Get signer (for transactions)
export async function getSigner() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask not installed")
  }

  const provider = new ethers.BrowserProvider(window.ethereum)
  await provider.send("eth_requestAccounts", [])
  return provider.getSigner()
}

// Get contract instance (read-only)
export function getContract() {
  const provider = getProvider()
  if (!provider) return null

  return new ethers.Contract(MXNB_CONTRACT_ADDRESS, MXNB_ABI, provider)
}

// Get contract instance with signer (for transactions)
export async function getContractWithSigner() {
  const signer = await getSigner()
  return new ethers.Contract(MXNB_CONTRACT_ADDRESS, MXNB_ABI, signer)
}

// Helper: Register student on blockchain
export async function registerStudentOnChain(studentAddress: string, name: string, grade: string, allergies: string) {
  const contract = await getContractWithSigner()
  const tx = await contract.registerStudent(studentAddress, name, grade, allergies)
  await tx.wait()
  return tx.hash
}

// Helper: Deposit to student
export async function depositToStudentOnChain(studentAddress: string, amount: string, concept: string) {
  const contract = await getContractWithSigner()
  const amountInWei = ethers.parseEther(amount)
  const tx = await contract.depositToStudent(studentAddress, amountInWei, concept)
  await tx.wait()
  return tx.hash
}

// Helper: Place order on blockchain
export async function placeOrderOnChain(studentAddress: string, amount: string, items: string, menuReference: string) {
  const contract = await getContractWithSigner()
  const amountInWei = ethers.parseEther(amount)
  const menuRefBytes = ethers.id(menuReference)
  const tx = await contract.placeOrder(studentAddress, amountInWei, items, menuRefBytes)
  const receipt = await tx.wait()

  // Extract order ID from event
  const event = receipt.logs.find((log: any) => {
    try {
      const parsed = contract.interface.parseLog(log)
      return parsed?.name === "FoodOrderPlaced"
    } catch {
      return false
    }
  })

  return {
    txHash: tx.hash,
    orderId: event ? contract.interface.parseLog(event)?.args[0].toString() : null,
  }
}

// Helper: Complete order on blockchain
export async function completeOrderOnChain(orderId: string, cafeteriaWallet: string) {
  const contract = await getContractWithSigner()
  const tx = await contract.completeOrder(orderId, cafeteriaWallet)
  await tx.wait()
  return tx.hash
}

// Helper: Get student balance
export async function getStudentBalance(studentAddress: string): Promise<string> {
  const contract = getContract()
  if (!contract) return "0"

  const balance = await contract.getStudentBalance(studentAddress)
  return ethers.formatEther(balance)
}

// Helper: Get student info
export async function getStudentInfo(studentAddress: string) {
  const contract = getContract()
  if (!contract) return null

  const info = await contract.getStudentInfo(studentAddress)
  return {
    name: info[0],
    grade: info[1],
    parent: info[2],
    balance: ethers.formatEther(info[3]),
    totalSpent: ethers.formatEther(info[4]),
    totalDeposits: ethers.formatEther(info[5]),
    allergies: info[6],
  }
}

// Helper: Format MXNB amount
export function formatMXNB(amount: string): string {
  return `$${Number.parseFloat(amount).toFixed(2)} MXN`
}

export function isWeb3Available(): boolean {
  return typeof window !== "undefined" && !!window.ethereum
}

export function getNetworkInfo() {
  return {
    network: process.env.NEXT_PUBLIC_NETWORK || "testnet",
    contractAddress: getContractAddress(),
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || "https://rpc.sepolia.org",
  }
}
