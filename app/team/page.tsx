"use client";

import { useActionState } from "react";
import { createTeam, joinTeam } from "@/actions/team";

export default function TeamPage() {
  const [createState, createAction, createPending] = useActionState(
    createTeam,
    null
  );
  const [joinState, joinAction, joinPending] = useActionState(joinTeam, null);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">👥</div>
        <h1 className="text-2xl font-bold text-gray-900">Get Started with a Team</h1>
        <p className="text-gray-500 text-sm mt-1">
          Create a new team or join an existing one with an invite code
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Create Team ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">Create a Team</h2>
            <p className="text-sm text-gray-500 mt-1">
              You&apos;ll become the team lead and get an invite code to share.
            </p>
          </div>

          {createState?.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
              {createState.error}
            </div>
          )}

          <form action={createAction} className="space-y-3">
            <input
              name="name"
              type="text"
              required
              placeholder="e.g. Frontend Team"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={createPending}
              className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {createPending ? "Creating…" : "Create Team →"}
            </button>
          </form>
        </div>

        {/* ── Join Team ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">Join a Team</h2>
            <p className="text-sm text-gray-500 mt-1">
              Ask your team lead for the invite code and enter it below.
            </p>
          </div>

          {joinState?.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
              {joinState.error}
            </div>
          )}

          <form action={joinAction} className="space-y-3">
            <input
              name="invite_code"
              type="text"
              required
              placeholder="e.g. AB12CD"
              maxLength={8}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 uppercase tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={joinPending}
              className="w-full bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {joinPending ? "Joining…" : "Join Team →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

