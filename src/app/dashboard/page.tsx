import type { Metadata } from "next";
import { DemoWorkspace } from "./workspace";

export const metadata: Metadata = { title: "My workspace" };

export default function DashboardPage() {
  return <DemoWorkspace />;
}
