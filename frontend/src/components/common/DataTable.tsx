import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  card,
  premiumColClass,
  premiumTable,
  premiumTableCell,
  premiumTableHead,
  premiumTableRow,
  premiumTableShell,
  table,
  tableCell,
  tableHead,
  tableHeadCell,
  tableRow,
  tableScroll,
  tableWrap,
  typeBody,
  typeCaption,
} from "../../theme/classes";
import { EmptyState } from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";
import { RowActionsMenu, type RowAction } from "./RowActionsMenu";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
  /** Hide this column in mobile card layout (e.g. redundant with title). */
  hideOnMobile?: boolean;
  /** Column width hint for desktop */
  className?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  emptyMessage,
  emptyDescription,
  responsive = true,
  isLoading = false,
  skeletonRows = 6,
  stickyHeader = true,
  getRowActions,
  onRowClick,
  rowKey,
  variant = "premium",
  compactActions = true,
  pagination,
  caption,
}: {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
  emptyDescription?: string;
  responsive?: boolean;
  isLoading?: boolean;
  skeletonRows?: number;
  stickyHeader?: boolean;
  getRowActions?: (row: T) => RowAction[];
  onRowClick?: (row: T) => void;
  rowKey?: (row: T, index: number) => string | number;
  variant?: "default" | "premium" | "incidents";
  compactActions?: boolean;
  pagination?: ReactNode;
  caption?: string;
}) {
  const { t } = useTranslation();
  const resolvedEmptyMessage = emptyMessage ?? t("ui.emptyTable");
  const isPremium = variant === "premium" || variant === "incidents";
  const hasActions = Boolean(getRowActions);
  const allColumns = hasActions
    ? [...columns, { key: "_actions", header: "", hideOnMobile: true } as Column<T>]
    : columns;

  if (isLoading) {
    return (
      <TableSkeleton
        rows={skeletonRows}
        columns={Math.min(columns.length + (hasActions ? 1 : 0), 8)}
        premium={isPremium}
      />
    );
  }

  if (rows.length === 0) {
    return <EmptyState title={resolvedEmptyMessage} description={emptyDescription} />;
  }

  const mobileColumns = columns.filter((c) => !c.hideOnMobile);

  const resolveKey = (row: T, idx: number) => {
    if (rowKey) return rowKey(row, idx);
    const id = row.id;
    return typeof id === "string" || typeof id === "number" ? id : idx;
  };

  return (
    <>
      {responsive ? (
        <ul className="space-y-3 md:hidden" aria-label={resolvedEmptyMessage}>
          {rows.map((row, idx) => {
            const actions = getRowActions?.(row);
            return (
              <li
                key={resolveKey(row, idx)}
                className={`${isPremium ? "incidents-mobile-card" : card} p-4 ${onRowClick ? "cursor-pointer active:bg-primary-soft/30" : ""}`}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                role={onRowClick ? "button" : undefined}
                tabIndex={onRowClick ? 0 : undefined}
              >
                <dl className={`space-y-2 ${typeBody}`}>
                  {mobileColumns.map((c) => (
                    <div key={String(c.key)} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt className={`${typeCaption} text-text-muted`}>{c.header}</dt>
                      <dd className="text-end text-text-main">
                        {c.render ? c.render(row) : String(row[c.key as keyof T] ?? "")}
                      </dd>
                    </div>
                  ))}
                </dl>
                {actions?.length ? (
                  <div className="mt-3 flex justify-end border-t border-border/60 pt-3">
                    <RowActionsMenu actions={actions} compact={compactActions} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className={responsive ? "hidden md:block" : ""}>
        <div className={isPremium ? premiumTableShell : tableWrap}>
          <div className={stickyHeader && !isPremium ? tableScroll : "overflow-x-auto"}>
            <table className={isPremium ? premiumTable : table}>
              {caption ? (
                <caption className="sr-only">{caption}</caption>
              ) : null}
              <thead className={isPremium ? "sticky top-0 z-10" : tableHead}>
                <tr>
                  {allColumns.map((c) => (
                    <th
                      key={String(c.key)}
                      className={
                        isPremium
                          ? `${premiumTableHead} ${c.key === "_actions" ? premiumColClass("actions") : premiumColClass(String(c.key))} ${c.className ?? ""}`
                          : `${tableHeadCell} ${c.key === "_actions" ? "w-12" : ""} ${c.className ?? ""}`
                      }
                      scope="col"
                    >
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={isPremium ? "" : "divide-y divide-border/60"}>
                {rows.map((row, idx) => {
                  const actions = getRowActions?.(row);
                  return (
                    <tr
                      key={resolveKey(row, idx)}
                      className={isPremium ? premiumTableRow : tableRow}
                      data-interactive={onRowClick ? "true" : undefined}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                    >
                      {columns.map((c) => (
                        <td
                          key={String(c.key)}
                          className={
                            isPremium
                              ? `${premiumTableCell} ${premiumColClass(String(c.key))} ${c.className ?? ""}`
                              : `${tableCell} ${c.className ?? ""}`
                          }
                        >
                          {c.render ? c.render(row) : String(row[c.key as keyof T] ?? "")}
                        </td>
                      ))}
                      {hasActions ? (
                        <td
                          className={
                            isPremium
                              ? `${premiumTableCell} ${premiumColClass("actions")}`
                              : tableCell
                          }
                          onClick={(e) => e.stopPropagation()}
                        >
                          {actions?.length ? <RowActionsMenu actions={actions} compact={compactActions} /> : null}
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {pagination}
    </>
  );
}
