import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoteChain — Ethereum Sepolia Voting",
  description: "Professional internal voting dApp with Vercel backend, database, and Ethereum Sepolia smart contract."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
