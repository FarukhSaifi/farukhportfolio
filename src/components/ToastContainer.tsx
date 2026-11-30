"use client";

import { Toast, toastService, ToastType } from "@/lib/toast";
import { Button, Column, Icon, IconButton, type IconName, Row, Text } from "@once-ui-system/core";
import { useEffect, useState } from "react";

interface ToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleRemove = () => {
    setIsLeaving(true);
    setTimeout(() => onRemove(toast.id), 300);
  };

  const getToastIcon = (type: ToastType): IconName => {
    switch (type) {
      case "success":
        return "check";
      case "error":
        return "danger";
      case "warning":
        return "warning";
      case "info":
        return "info";
      default:
        return "info";
    }
  };

  const getToastColors = (type: ToastType) => {
    switch (type) {
      case "success":
        return {
          background: "brand-alpha-weak" as const,
          border: "brand-alpha-medium" as const,
          icon: "brand-weak" as const,
          title: "brand-strong" as const,
          message: "brand-weak" as const,
        };
      case "error":
        return {
          background: "accent-alpha-weak" as const,
          border: "accent-alpha-medium" as const,
          icon: "accent-weak" as const,
          title: "accent-strong" as const,
          message: "accent-weak" as const,
        };
      case "warning":
        return {
          background: "accent-alpha-weak" as const,
          border: "accent-alpha-medium" as const,
          icon: "accent-weak" as const,
          title: "accent-strong" as const,
          message: "accent-weak" as const,
        };
      case "info":
        return {
          background: "neutral-alpha-weak" as const,
          border: "neutral-alpha-medium" as const,
          icon: "neutral-weak" as const,
          title: "neutral-strong" as const,
          message: "neutral-weak" as const,
        };
      default:
        return {
          background: "neutral-alpha-weak" as const,
          border: "neutral-alpha-medium" as const,
          icon: "neutral-weak" as const,
          title: "neutral-strong" as const,
          message: "neutral-weak" as const,
        };
    }
  };

  const colors = getToastColors(toast.type);

  return (
    <div
      role="status"
      aria-live={toast.type === "error" ? "assertive" : "polite"}
      style={{
        transform: isVisible && !isLeaving ? "translateX(0)" : "translateX(100%)",
        opacity: isVisible && !isLeaving ? 1 : 0,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        minWidth: "min(320px, calc(100vw - 40px))",
        maxWidth: "400px",
        boxShadow: "0 4px 12px var(--neutral-alpha-medium)",
        borderRadius: "var(--radius-m)",
      }}
    >
      <Row
        padding="m"
        background={colors.background}
        border={colors.border}
        radius="m"
        gap="s"
        vertical="start"
        fillWidth
      >
        <Icon name={getToastIcon(toast.type)} onBackground={colors.icon} size="s" />

        <Column gap="xs" flex={1}>
          <Text variant="label-strong-s" onBackground={colors.title}>
            {toast.title}
          </Text>
          {toast.message && (
            <Text variant="body-default-xs" onBackground={colors.message}>
              {toast.message}
            </Text>
          )}
          {toast.action && (
            <Button
              variant="secondary"
              size="s"
              onClick={toast.action.onClick}
            >
              {toast.action.label}
            </Button>
          )}
        </Column>

        <IconButton
          icon="close"
          variant="secondary"
          size="s"
          aria-label="Dismiss notification"
          onClick={handleRemove}
        />
      </Row>
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const unsubscribe = toastService.subscribe(setToasts);
    return unsubscribe;
  }, []);

  if (toasts.length === 0) return null;

  return (
    <Column
      position="fixed"
      top="20"
      right="20"
      zIndex={9}
      horizontal="end"
      gap="8"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={(id) => toastService.remove(id)} />
      ))}
    </Column>
  );
}
