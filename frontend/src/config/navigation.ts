import {
  LayoutDashboard,
  Library,
  ScanSearch,
  BrainCircuit,
  ShieldCheck,
  Activity,
  ChartNoAxesCombined,
  FileText,
  Settings,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Page } from "../types";

export const navigation: { name: Page; icon: LucideIcon }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Circuit Dataset", icon: Library },
  { name: "Visual Question Generation", icon: ScanSearch },
  { name: "AI Model Evaluation", icon: BrainCircuit },
  { name: "Evidence Verification", icon: ShieldCheck },
  { name: "Robustness Testing", icon: Activity },
  { name: "Results & Analytics", icon: ChartNoAxesCombined },
  { name: "Research Reports", icon: FileText },
  { name: "Settings", icon: Settings },
  { name: "Generate Diagram", icon: Workflow },
];