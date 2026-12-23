import { useState, type ComponentProps } from "react";
import { cn } from "cn";

import { EyeIcon, EyeSlashIcon } from "@/components/common/icons";
import { IconButton } from "@/components/common/icon-button";
import { Input } from "@/components/ui/input";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type"> & {
  /** What the button shows or hides, for its spoken name: "Show password". */
  toggles?: string;
};

// The Input with an eye button inside its right end (ADR-067). Always starts hidden.
export function PasswordInput({
  className,
  toggles = "password",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        // Once visible it is a text box: a browser's spellchecker may send its text to a server.
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        className={cn(
          // ::-ms-reveal is Edge's own eye, which would sit beside this one.
          "pr-(--control-height) [&::-ms-reveal]:hidden",
          className,
        )}
        {...props}
        type={visible ? "text" : "password"}
      />
      <IconButton
        // The name changes with the state, so no aria-pressed: both would say it twice.
        aria-label={`${visible ? "Hide" : "Show"} ${toggles}`}
        className="absolute inset-y-0 right-[calc((var(--control-height)-var(--target-min))/2)] my-auto"
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeSlashIcon /> : <EyeIcon />}
      </IconButton>
    </div>
  );
}
