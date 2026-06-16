import { useEffect } from "react";
import { registerNotificationSoundUnlock } from "../utils/notificationSound";

/** Unlocks notification audio on the first user click or key press. */
export function NotificationSoundInit() {
  useEffect(() => registerNotificationSoundUnlock(), []);
  return null;
}
