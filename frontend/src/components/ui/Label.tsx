import type { LabelHTMLAttributes } from "react";
import { label } from "../../theme/classes";

export function Label(props: LabelHTMLAttributes<HTMLLabelElement>) {
  const { className = "", ...rest } = props;
  return <label className={`${label} ${className}`.trim()} {...rest} />;
}
