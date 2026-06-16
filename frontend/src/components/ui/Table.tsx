import type { ReactNode } from "react";
import { table, tableCell, tableHead, tableHeadCell, tableRow, tableScroll, tableWrap } from "../../theme/classes";

export function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className={tableWrap}>
      <div className={tableScroll}>
        <table className={table}>
          <thead className={tableHead}>
            <tr>
              {headers.map((h) => (
                <th key={h} className={tableHeadCell} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((r, i) => (
              <tr key={i} className={tableRow}>
                {r.map((cell, j) => (
                  <td key={j} className={tableCell}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
