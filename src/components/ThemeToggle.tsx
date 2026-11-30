"use client";

import { IconButton, useTheme } from "@once-ui-system/core";
import React, { useEffect, useState } from "react";

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <IconButton
        icon="dark"
        variant="ghost"
        size="m"
        aria-label="Switch color theme"
        aria-hidden
        tabIndex={-1}
        style={{ visibility: "hidden" }}
      />
    );
  }

  const activeTheme = resolvedTheme === "dark" ? "dark" : "light";
  const icon = activeTheme === "dark" ? "light" : "dark";
  const nextTheme = activeTheme === "light" ? "dark" : "light";

  return (
    <IconButton
      icon={icon}
      variant="ghost"
      size="m"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode`}
    />
  );
};
