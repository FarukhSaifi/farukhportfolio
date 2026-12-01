"use client";

import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { ToastContainer } from "@/components/ToastContainer";
import { AnalyticsProvider } from "@/context/AnalyticsContext";
import { isAnalyticsExcludedPath } from "@/lib/analytics";
import { APP_CONFIG } from "@/lib/constants";
import {
  BorderStyle,
  DataThemeProvider,
  IconProvider,
  NeutralColor,
  ScalingSize,
  Schemes,
  SolidStyle,
  SolidType,
  SurfaceStyle,
  Theme,
  ThemeProvider,
  ToastProvider,
  TransitionStyle,
} from "@once-ui-system/core";
import { ChartMode, ChartVariant } from "@once-ui-system/core/data";
import { LayoutProvider } from "@once-ui-system/core/next";
import { Analytics } from "@vercel/analytics/react";
import { dataStyle, style } from "../resources";
import { iconLibrary } from "../resources/icons";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LayoutProvider>
      <ThemeProvider
        theme={style.theme as Theme}
        brand={style.brand as Schemes}
        accent={style.accent as Schemes}
        neutral={style.neutral as NeutralColor}
        solid={style.solid as SolidType}
        solidStyle={style.solidStyle as SolidStyle}
        border={style.border as BorderStyle}
        surface={style.surface as SurfaceStyle}
        transition={style.transition as TransitionStyle}
        scaling={style.scaling as ScalingSize}
      >
        <DataThemeProvider
          variant={dataStyle.variant as ChartVariant}
          mode={dataStyle.mode as ChartMode}
          height={dataStyle.height}
          axis={{
            stroke: dataStyle.axis.stroke,
          }}
          tick={{
            fill: dataStyle.tick.fill,
            fontSize: dataStyle.tick.fontSize,
            line: dataStyle.tick.line,
          }}
        >
          <ToastProvider>
            <AnalyticsProvider>
              <IconProvider icons={iconLibrary}>{children}</IconProvider>
              <AnalyticsTracker />
            </AnalyticsProvider>
          </ToastProvider>
        </DataThemeProvider>
        <ToastContainer />
        {APP_CONFIG.IS_PRODUCTION && (
          <Analytics
            beforeSend={(event) => {
              try {
                const path = new URL(event.url).pathname;
                if (isAnalyticsExcludedPath(path)) return null;
              } catch {
                // Ignore malformed URLs
              }
              return event;
            }}
          />
        )}
        <GoogleTagManager />
      </ThemeProvider>
    </LayoutProvider>
  );
}
