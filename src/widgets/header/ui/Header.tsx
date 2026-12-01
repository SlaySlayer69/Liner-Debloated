import { forwardRef, memo } from "react";
import WindowControls from "@/features/navigation/ui/WindowControls";
import { useWindowState } from "@/features/navigation";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.svg";
import { cn } from "@/shared/lib";
import { HistoryNavIsland } from "./HistoryNavIsland";

export interface HeaderProps {
  searchOpen?: boolean;
  onSearchToggle?: () => void;
  className?: string;
  /** the classic shell: logo on the left, spanning the whole window above the sidebar */
  classic?: boolean;
}

export const Header = forwardRef<HTMLElement, HeaderProps>(function Header(
  { className, classic = false },
  ref,
) {
  const { usesNativeControls } = useWindowState();
  return (
    <header
      ref={ref}
      data-window-drag
      className={cn(
        "relative z-45 w-full shrink-0 select-none bg-transparent flex items-center justify-between",
        classic ? "h-[44px]" : "h-[28px]",
        className,
      )}
    >
      <div className="flex items-center">
        {classic && (
          <div className="w-[56px] h-full flex items-center justify-center shrink-0">
            <Link
              to="/"
              data-no-window-drag
              title="Liner"
              className="flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src={logo}
                alt="Liner"
                width={39}
                height={30}
                className="h-[28px] w-auto object-contain theme-logo invert dark:invert-0 select-none"
                draggable={false}
              />
            </Link>
          </div>
        )}
        <HistoryNavIsland className="ml-[8px] gap-[8px]" />
      </div>

      <div className="flex items-center gap-[8px] mr-[6px] shrink-0">
        {!usesNativeControls && (
          <div
            data-no-window-drag
            data-window-controls
            data-no-tooltip="true"
            className="flex items-center gap-[10px] shrink-0 select-none pointer-events-auto"
          >
            {/* on the canvas: theme colors, like the history arrows (white vanished on light) */}
            <WindowControls bare />
          </div>
        )}
      </div>
    </header>
  );
});

export default memo(Header);
