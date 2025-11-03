"use client";

import { InboxView } from "@/components/inbox/inbox-view";
import { MessageView } from "@/components/inbox/message-view";
import { useState } from "react";

/**
 * Home page - Unified Inbox
 * Main entry point for the application
 */
export default function Home() {
  // In a real app, this would come from state management or URL params
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Thread List */}
      <div className="w-96 border-r bg-background flex-shrink-0">
        <InboxView
          onThreadSelect={setSelectedThreadId}
          selectedThreadId={selectedThreadId}
        />
      </div>

      {/* Main Content - Message View */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedThreadId ? (
          <MessageView threadId={selectedThreadId} />
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 bg-muted/30">
            <div className="text-center space-y-4 max-w-md">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mx-auto mb-4">
                <svg
                  className="h-8 w-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold">Select a conversation</h2>
              <p className="text-sm text-muted-foreground">
                Choose a thread from the sidebar to view messages and start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}