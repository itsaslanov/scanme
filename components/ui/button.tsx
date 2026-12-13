import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Button (foundations.md → Components → Button).
 * Primary · Secondary · Dark · Danger × Large / Medium. Icon left, optional
 * icon right (auth screens use "로그인 →"). Pass `href` to render a link.
 */

export type ButtonVariant = "primary" | "secondary" | "dark" | "danger";
export type ButtonSize = "lg" | "md";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-terracotta text-white hover:brightness-95 active:brightness-90",
  secondary: "border border-line bg-surface text-ink hover:bg-sand",
  dark: "bg-forest text-white hover:brightness-110",
  danger: "border border-danger/30 bg-danger-soft text-danger hover:brightness-[0.98]",
};

const SIZE: Record<ButtonSize, { box: string; icon: number }> = {
  lg: { box: "h-[54px] gap-2 rounded-card-sm px-[22px] text-base", icon: 18 },
  md: { box: "h-10 gap-2 rounded-input px-4 text-sm", icon: 16 },
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type LinkProps = CommonProps & {
  href: string;
  /** Open in a new tab (e.g. guest preview from the owner panel). */
  external?: boolean;
};

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
}: Pick<CommonProps, "variant" | "size" | "fullWidth" | "className">) {
  return cx(
    "inline-flex shrink-0 select-none items-center justify-center font-bold whitespace-nowrap transition",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANT[variant],
    SIZE[size].box,
    fullWidth && "w-full",
    className,
  );
}

function ButtonContent({
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  children,
}: Pick<CommonProps, "size" | "icon" | "iconRight" | "children">) {
  const iconSize = SIZE[size].icon;
  return (
    <>
      {Icon && <Icon size={iconSize} strokeWidth={2.25} aria-hidden />}
      {children}
      {IconRight && <IconRight size={iconSize} strokeWidth={2.25} aria-hidden />}
    </>
  );
}

export function Button(props: ButtonProps | LinkProps) {
  if (props.href !== undefined) {
    const { href, external, variant, size, icon, iconRight, fullWidth, className, children } =
      props;
    const cls = buttonClass({ variant, size, fullWidth, className });
    const content = (
      <ButtonContent size={size} icon={icon} iconRight={iconRight}>
        {children}
      </ButtonContent>
    );
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {content}
      </a>
    ) : (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }

  const {
    variant,
    size,
    icon,
    iconRight,
    fullWidth,
    className,
    children,
    type = "button",
    ...rest
  } = props;
  return (
    <button type={type} className={buttonClass({ variant, size, fullWidth, className })} {...rest}>
      <ButtonContent size={size} icon={icon} iconRight={iconRight}>
        {children}
      </ButtonContent>
    </button>
  );
}
