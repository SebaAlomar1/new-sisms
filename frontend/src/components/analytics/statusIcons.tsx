import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CircleDot,
  Clock,
  HelpCircle,
  Loader2,
  PauseCircle,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";

const STATUS_ICONS: Record<string, LucideIcon> = {
  NEW: CircleDot,
  IN_PROGRESS: Loader2,
  IN_EXECUTION: RefreshCw,
  NEEDS_INFO: HelpCircle,
  RESOLVED: CheckCircle2,
  COMPLETED: CheckCircle2,
  CLOSED: PauseCircle,
  PENDING_ROUTING: Clock,
  WAITING_PARTS: Truck,
  WAITING_OTHER_ENTITY: Clock,
  TRANSFERRED_TO_OTHER_DEPT: RefreshCw,
  PARTIALLY_PROCESSED: AlertCircle,
  CANCELLED_BY_CITIZEN: Ban,
  UNPROCESSABLE: XCircle,
  DELAYED: AlertCircle,
  CLOSED_WITHOUT_SOLUTION: XCircle,
};

export function statusIconFor(status: string): LucideIcon {
  return STATUS_ICONS[status] ?? CircleDot;
}
