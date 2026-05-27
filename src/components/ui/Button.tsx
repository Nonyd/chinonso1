import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "ghost" | "outline" | "text";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  asChild?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gold-600 text-navy-700 hover:bg-gold-500 font-body font-medium uppercase-track",
  ghost:
    "bg-transparent text-gold-600 border-b border-b-gold-600 hover:text-gold-500 hover:border-b-gold-500 font-body font-light uppercase-track rounded-none pb-0.5",
  outline:
    "bg-transparent text-cream-600 border border-half border-navy-600 hover:border-gold-600 hover:text-gold-600 font-body font-light uppercase-track",
  text: "bg-transparent text-text-secondary hover:text-text-primary font-body font-light",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-label-sm",
  md: "px-7 py-3.5 text-label-md",
  lg: "px-9 py-4 text-label-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading,
      className,
      children,
      disabled,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        disabled={!asChild && (disabled || loading)}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-300 ease-luxury cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading ? (
              <span className="inline-block w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
            ) : null}
            {children}
          </>
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";
