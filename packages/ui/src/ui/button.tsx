import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  // Base — ring-offset-* removed (not in Tailwind v4)
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      /**
       * Visual style of the button.
       */
      variant: {
        /** Filled with the brand primary color. Default call-to-action. */
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        /** Filled with the destructive/error color. Use for dangerous actions. */
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
        /** Outlined with a border, transparent background. Secondary actions. */
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        /** Subtle filled with muted background. Low-emphasis actions. */
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70",
        /** No background or border until hovered. Tertiary/ghost actions. */
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        /** Looks like a hyperlink. Use inline or for navigation. */
        link:
          "text-primary underline-offset-4 hover:underline active:opacity-80 h-auto! p-0!",
        /** Outlined with the primary brand color. Prominent secondary CTA. */
        "outline-primary":
          "border border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground active:bg-primary/90",
        /** Filled with the secondary/gold brand color. */
        secondary_brand:
          "bg-secondary-500 text-secondary-foreground hover:bg-secondary-600 active:bg-secondary-700",
        /** Filled with the success/green color. Confirmation actions. */
        success:
          "bg-success text-success-foreground hover:bg-success/90 active:bg-success/80",
        /** Filled with the warning/yellow color. Cautionary actions. */
        warning:
          "bg-warning text-warning-foreground hover:bg-warning/90 active:bg-warning/80",
      },

      /**
       * Size of the button.
       */
      size: {
        xs:      "h-7 rounded px-2 py-1 text-xs gap-1 [&_svg]:size-3",
        sm:      "h-8 rounded-md px-3 py-1.5 text-sm gap-1.5 [&_svg]:size-3.5",
        default: "h-10 rounded-md px-4 py-2 text-sm [&_svg]:size-4",
        lg:      "h-11 rounded-md px-6 py-2.5 text-base [&_svg]:size-5",
        xl:      "h-12 rounded-lg px-8 py-3 text-base [&_svg]:size-5",
        /** Square icon-only button. Pair with an aria-label. */
        icon:    "h-10 w-10 rounded-md p-0 [&_svg]:size-4",
        "icon-sm": "h-8 w-8 rounded-md p-0 [&_svg]:size-3.5",
        "icon-lg": "h-12 w-12 rounded-lg p-0 [&_svg]:size-5",
      },

      /**
       * Whether the button stretches to fill its container.
       */
      fullWidth: {
        true:  "w-full",
        false: "w-auto",
      },

      /**
       * Pill-shaped (fully rounded) button.
       */
      pill: {
        true:  "rounded-full",
        false: "",
      },

      /**
       * Shows a loading spinner and disables interaction.
       * Combine with `disabled` for full effect.
       */
      loading: {
        true:  "relative cursor-wait opacity-80",
        false: "",
      },
    },

    defaultVariants: {
      variant:   "default",
      size:      "default",
      fullWidth: false,
      pill:      false,
      loading:   false,
    },
  }
)

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * Renders the button as its child element (via Radix Slot).
   * Useful for rendering `<Link>` or `<a>` with button styles.
   */
  asChild?: boolean

  /**
   * Icon rendered before the label.
   */
  leftIcon?: React.ReactNode

  /**
   * Icon rendered after the label.
   */
  rightIcon?: React.ReactNode

  /**
   * Shows a spinner and disables the button. Also sets aria-busy.
   */
  loading?: boolean

  /**
   * Accessible label used when `loading` is true (screen readers).
   * Defaults to "Loading…"
   */
  loadingLabel?: string
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("animate-spin", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      pill,
      loading = false,
      loadingLabel = "Loading…",
      asChild = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"
    const isDisabled = disabled || loading

    return (
      <Comp
        ref={ref}
        className={cn(
          buttonVariants({ variant, size, fullWidth, pill, loading }),
          className
        )}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <>
            <Spinner />
            <span className="sr-only">{loadingLabel}</span>
            {/* Keep layout stable while loading */}
            {children && (
              <span className="opacity-0 pointer-events-none select-none" aria-hidden>
                {children}
              </span>
            )}
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </Comp>
    )
  }
)

Button.displayName = "Button"

export { Button, buttonVariants }