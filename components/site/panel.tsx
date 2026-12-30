"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { trackPanelOpened } from "@/lib/analytics";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  icon: ReactNode;
  name: "help" | "statistics";
  title: string;
}

/** A dialog on wide screens and a drawer on phones. */
export function Panel({ children, icon, name, title }: Readonly<Props>) {
  const isWide = useMediaQuery("(min-width: 768px)");
  const trackOpen = (isOpen: boolean) => {
    if (isOpen) trackPanelOpened({ panel: name, trigger: "icon" });
  };
  const trigger = <Button aria-label={title} size="icon" variant="ghost" />;

  if (isWide) {
    return (
      <Dialog onOpenChange={trackOpen}>
        <DialogTrigger render={trigger}>{icon}</DialogTrigger>
        <DialogContent initialFocus="content">
          <DialogTitle>{title}</DialogTitle>
          {children}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer onOpenChange={trackOpen}>
      <DrawerTrigger render={trigger}>{icon}</DrawerTrigger>
      <DrawerContent initialFocus="content">
        <DrawerTitle>{title}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  );
}
