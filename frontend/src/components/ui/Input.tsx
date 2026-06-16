import type { InputHTMLAttributes, ReactNode } from "react";
import { input } from "../../theme/classes";

export function Input(
  props: InputHTMLAttributes<HTMLInputElement> & {
    leadingIcon?: ReactNode;
  }
) {
  const { className = "", leadingIcon, ...rest } = props;
  if (!leadingIcon) {
    return <input className={`${input} ${className}`.trim()} {...rest} />;
  }
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 my-auto flex h-4 w-4 items-center justify-center text-text-muted">
        {leadingIcon}
      </span>
      <input className={`${input} ps-10 ${className}`.trim()} {...rest} />
    </div>
  );
}
