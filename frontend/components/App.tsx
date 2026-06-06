"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { ConnectButton } from "./ConnectButton";

const ADDR = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0") as `0x${string}`;
const ABI = [
  { name: "tip", type: "function", stateMutability: "payable", inputs: [{ name: "to", type: "address" }, { name: "message", type: "string" }], outputs: [] },
  { name: "getRecentTips", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ type: "tuple[]", components: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "amount", type: "uint256" }, { name: "message", type: "string" }, { name: "timestamp", type: "uint256" }] }] },
  { name: "totalReceived", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "totalTips", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

const fmt = (a: string) => `${a.slice(0,6)}...${a.slice(-4)}`;
const timeAgo = (ts: bigint) => {
  const diff = Date.now() / 1000 - Number(ts);
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
};

export default function App() {
  const { address, isConnected } = useAccount();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("1");
  const [message, setMessage] = useState("");

  const { data: tips, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecentTips", args: [BigInt(10)] });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalTips" });
  const { data: myReceived } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalReceived", args: address ? [address] : undefined, query: { enabled: !!address } });

  const { writeContract, data: txHash, isPending, reset } = useWriteContract();
  const { isSuccess, isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash, query: { enabled: !!txHash } });

  useEffect(() => {
    if (!isSuccess) return;
    refetch(); setTo(""); setMessage(""); reset();
  }, [isSuccess]); // eslint-disable-line

  const busy = isPending || isConfirming;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">💙</span>
          <span className="font-bold text-lg">Arc Tip</span>
          <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full">{total?.toString() ?? "0"} tips sent</span>
        </div>
        <ConnectButton />
      </header>

      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-4xl font-extrabold bg-gradient-to-br from-blue-400 to-cyan-500 bg-clip-text text-transparent">Send a Tip 💙</h1>
          <p className="text-gray-400 text-sm">Support anyone instantly with USDC on Arc</p>
        </div>

        {isConnected && myReceived && myReceived > BigInt(0) && (
          <div className="text-center text-sm text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-xl py-2">
            You received <span className="font-bold">{formatEther(myReceived)} USDC</span> in tips
          </div>
        )}

        {busy && (
          <div className="text-center text-sm text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-xl py-3 animate-pulse">
            {isPending ? "Confirm in wallet..." : "Sending tip..."}
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs text-gray-500 uppercase tracking-wider">Recipient address</label>
            <input value={to} onChange={e => setTo(e.target.value)} placeholder="0x..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500 transition-colors" />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-500 uppercase tracking-wider">Amount (USDC)</label>
            <div className="flex gap-2">
              {["0.5","1","5","10"].map(v => (
                <button key={v} onClick={() => setAmount(v)} className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all ${amount===v?"bg-blue-500 border-blue-500 text-white":"bg-gray-800 border-gray-700 text-gray-400 hover:border-blue-500"}`}>{v}</button>
              ))}
              <input value={amount} onChange={e => setAmount(e.target.value)} className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-500 uppercase tracking-wider">Message (optional)</label>
            <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Great work! 🚀" maxLength={100} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors" />
          </div>
          <button
            onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "tip", args: [to as `0x${string}`, message], value: parseEther(amount || "0") })}
            disabled={!isConnected || busy || !to || !amount}
            className="w-full py-3 font-bold rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {!isConnected ? "Connect Wallet" : busy ? "Processing..." : `Send ${amount} USDC Tip 💙`}
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Recent Tips</h2>
          {tips?.slice().reverse().map((t, i) => (
            <div key={i} className="flex items-start gap-3 bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
              <span className="text-lg">💙</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-500"><span className="text-gray-300 font-mono">{fmt(t.from)}</span> → <span className="text-blue-400 font-mono">{fmt(t.to)}</span></div>
                {t.message && <div className="text-sm text-gray-300 mt-0.5 truncate">"{t.message}"</div>}
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold text-blue-400">{formatEther(t.amount)} USDC</div>
                <div className="text-xs text-gray-600">{timeAgo(t.timestamp)}</div>
              </div>
            </div>
          ))}
          {(!tips || tips.length === 0) && <p className="text-center text-gray-600 py-8">No tips yet. Be the first! 💙</p>}
        </div>
      </main>

      <footer className="border-t border-gray-800 py-4 text-center text-gray-600 text-xs">
        Built on <a href="https://arc.network" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Arc Network</a>
      </footer>
    </div>
  );
}
