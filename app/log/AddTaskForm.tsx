"use client";

import { useRef, useTransition } from "react";
import { addTask } from "@/actions/tasks";

interface Props {
  status: string;
  weekStart: string;
  teamId: string;
}

export function AddTaskForm({ status, weekStart, teamId }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();

    const value = inputRef.current?.value.trim();
    if (!value) return;

    const formData = new FormData();
    formData.set("description", value);
    formData.set("status", status);
    formData.set("week_start", weekStart);
    formData.set("team_id", teamId);

    startTransition(async () => {
      await addTask(formData);
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        placeholder="Type and press Enter…"
        disabled={isPending}
        onKeyDown={handleKeyDown}
        className="w-full text-sm border border-dashed border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-200 disabled:opacity-50 transition-colors"
      />
      {isPending && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
          adding…
        </span>
      )}
    </div>
  );
}

