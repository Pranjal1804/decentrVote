import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { hardhat } from "wagmi/chains";

/**
 * Wagmi + RainbowKit configuration
 * Configured for local Hardhat network by default
 */
export const config = getDefaultConfig({
    appName: "ZK-Voting",
    projectId: "zk-voting-demo-project", // WalletConnect project ID (get from cloud.walletconnect.com)
    chains: [hardhat],
    transports: {
        [hardhat.id]: http("http://127.0.0.1:8545"),
    },
    ssr: false,
});
