import { Navigate, useLocation } from "react-router-dom";
import { CITIZEN_HOME } from "../utils/authPaths";

/** Redirect old citizen URLs (/employee/*) to /user/* */
export function CitizenLegacyRedirect() {
  const { pathname, search } = useLocation();
  const next = pathname.replace(/^\/employee/, CITIZEN_HOME) + search;
  return <Navigate to={next} replace />;
}
