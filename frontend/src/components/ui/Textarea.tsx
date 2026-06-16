import type { TextareaHTMLAttributes } from "react";
import { textarea } from "../../theme/classes";

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", ...rest } = props;
  return <textarea className={`${textarea} ${className}`.trim()} {...rest} />;
}
