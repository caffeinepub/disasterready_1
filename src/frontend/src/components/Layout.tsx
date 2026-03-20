import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogIn, LogOut, Menu, ShieldAlert, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const NAV_LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/incidents", label: "Incidents" },
  { to: "/resources", label: "Resources" },
  { to: "/volunteers", label: "Volunteers" },
  { to: "/reports", label: "Reports" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const [mobileOpen, setMobileOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "oklch(0.13 0.008 230)" }}
    >
      {/* Top Nav */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.15 0.009 230), oklch(0.12 0.008 230))",
          borderColor: "oklch(0.23 0.009 230)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.6)",
        }}
      >
        <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 select-none"
            data-ocid="nav.link"
          >
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{ background: "oklch(0.58 0.20 24)" }}
            >
              <ShieldAlert
                className="w-5 h-5"
                style={{ color: "oklch(0.97 0 0)" }}
              />
            </div>
            <span
              className="text-xl font-bold tracking-tight"
              style={{ color: "oklch(0.95 0.005 230)" }}
            >
              DisasterReady
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.to === "/"
                  ? currentPath === "/"
                  : currentPath.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-4 py-2 text-sm font-medium transition-colors relative"
                  style={{
                    color: isActive
                      ? "oklch(0.95 0.005 230)"
                      : "oklch(0.65 0.008 230)",
                  }}
                  data-ocid="nav.link"
                >
                  {link.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                      style={{ backgroundColor: "oklch(0.58 0.20 24)" }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {!isInitializing &&
              (isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2">
                    <User
                      className="w-4 h-4"
                      style={{ color: "oklch(0.65 0.008 230)" }}
                    />
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.65 0.008 230)" }}
                    >
                      {identity?.getPrincipal().toString().slice(0, 12)}...
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clear}
                    className="gap-1.5 text-sm"
                    style={{
                      borderColor: "oklch(0.35 0.009 230)",
                      color: "oklch(0.65 0.008 230)",
                      backgroundColor: "transparent",
                    }}
                    data-ocid="nav.logout_button"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  onClick={login}
                  disabled={isLoggingIn}
                  className="gap-1.5 text-sm font-semibold px-4"
                  style={{
                    backgroundColor: "oklch(0.58 0.20 24)",
                    color: "oklch(0.97 0 0)",
                    border: "none",
                  }}
                  data-ocid="nav.login_button"
                >
                  {isLoggingIn ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      Connecting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <LogIn className="w-3.5 h-3.5" />
                      Log In
                    </span>
                  )}
                </Button>
              ))}
            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-1.5 rounded"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{ color: "oklch(0.65 0.008 230)" }}
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t"
              style={{
                borderColor: "oklch(0.23 0.009 230)",
                backgroundColor: "oklch(0.15 0.009 230)",
              }}
            >
              <nav className="px-4 py-3 flex flex-col gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.to === "/"
                      ? currentPath === "/"
                      : currentPath.startsWith(link.to);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded text-sm font-medium"
                      style={{
                        backgroundColor: isActive
                          ? "oklch(0.20 0.009 230)"
                          : "transparent",
                        color: isActive
                          ? "oklch(0.95 0.005 230)"
                          : "oklch(0.65 0.008 230)",
                        borderLeft: isActive
                          ? "3px solid oklch(0.58 0.20 24)"
                          : "3px solid transparent",
                      }}
                      data-ocid="nav.link"
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content */}
      <main
        className="flex-1 pt-16"
        style={{ minHeight: "calc(100vh - 64px)" }}
      >
        {children}
      </main>

      {/* Footer */}
      <footer
        className="border-t py-4"
        style={{
          borderColor: "oklch(0.23 0.009 230)",
          backgroundColor: "oklch(0.15 0.009 230)",
        }}
      >
        <div
          className="max-w-screen-xl mx-auto px-4 flex items-center justify-between text-xs"
          style={{ color: "oklch(0.50 0.008 230)" }}
        >
          <div className="flex items-center gap-2">
            <ShieldAlert
              className="w-3.5 h-3.5"
              style={{ color: "oklch(0.58 0.20 24)" }}
            />
            <span>DisasterReady Emergency Operations Platform</span>
          </div>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80 transition-opacity"
          >
            © {new Date().getFullYear()}. Built with ❤️ using caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
