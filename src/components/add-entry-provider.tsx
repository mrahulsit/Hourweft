"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { WorkEntryForm } from "@/components/work-entry-form";

interface AddEntryContextValue {
  openAdd: (date?: string) => void;
}

const AddEntryContext = createContext<AddEntryContextValue>({
  openAdd: () => {},
});

export function useAddEntry() {
  return useContext(AddEntryContext);
}

export const SAVED_EVENT = "worklog:saved";

export function notifySaved() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SAVED_EVENT));
  }
}

export function AddEntryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [defaultDate, setDefaultDate] = useState<string | undefined>(undefined);

  const openAdd = (date?: string) => {
    setDefaultDate(date);
    setOpen(true);
  };

  return (
    <AddEntryContext.Provider value={{ openAdd }}>
      {children}
      <WorkEntryForm
        open={open}
        onOpenChange={setOpen}
        defaultDate={defaultDate}
        onSaved={() => {
          setOpen(false);
          notifySaved();
        }}
      />
    </AddEntryContext.Provider>
  );
}