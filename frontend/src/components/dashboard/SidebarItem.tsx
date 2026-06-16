import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { navLink, navLinkActive, navLinkIcon, navLinkIconActive, sidebarNavItemCollapsed } from "../../theme/classes";

export type SidebarItemProps = {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
};

export function SidebarItem({
  to,
  icon: Icon,
  label,
  end,
  collapsed = false,
  onNavigate,
}: SidebarItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        `${navLink} group relative ${collapsed ? sidebarNavItemCollapsed : ""} ${isActive ? navLinkActive : ""}`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`sidebar-nav-icon-wrap${isActive ? " sidebar-nav-icon-wrap--active" : ""}`}
            aria-hidden
          >
            <Icon className={isActive ? navLinkIconActive : navLinkIcon} />
          </span>
          {!collapsed ? <span className="sidebar-nav-label min-w-0 flex-1 truncate">{label}</span> : null}
        </>
      )}
    </NavLink>
  );
}
