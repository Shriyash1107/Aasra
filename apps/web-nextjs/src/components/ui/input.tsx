import * as React from "react";

function cx(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(" ");
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cx(
        "h-11 w-full rounded-xl bg-card px-4 text-sm text-text placeholder:text-muted border border-border outline-none focus:ring-2 focus:ring-primary/30",
        props.className
      )}
    />
  );
}

