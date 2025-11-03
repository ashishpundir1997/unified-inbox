"use client";

import { useState } from "react";
import { ThreadList } from "./thread-list";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Filter, MessageSquare, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface InboxViewProps {
  onThreadSelect?: (threadId: string) => void;
  selectedThreadId?: string | null;
}

/**
 * InboxView component
 * Main inbox interface with search, filters, and thread list
 */
export function InboxView({ onThreadSelect, selectedThreadId }: InboxViewProps) {
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<string | undefined>();
  const [unreadFilter, setUnreadFilter] = useState<boolean | undefined>();

  const channels = ["SMS", "WHATSAPP", "EMAIL", "TWITTER", "FACEBOOK"];

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b bg-card shadow-sm">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Inbox</h1>
                <p className="text-sm text-muted-foreground">All your conversations in one place</p>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search threads, contacts, messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-10 h-10"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant={unreadFilter ? "default" : "outline"}
              size="sm"
              onClick={() => setUnreadFilter(unreadFilter ? undefined : true)}
              className="h-8"
            >
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              {unreadFilter ? "Unread" : "All"}
            </Button>
            {channelFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setChannelFilter(undefined)}
                className="h-8"
              >
                <X className="h-3.5 w-3.5 mr-1.5" />
                Clear Filter
              </Button>
            )}
          </div>

          {/* Channel Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            {channels.map((channel) => (
              <Badge
                key={channel}
                variant={channelFilter === channel ? "default" : "outline"}
                className={cn(
                  "cursor-pointer transition-all hover:scale-105",
                  channelFilter === channel && "ring-2 ring-primary ring-offset-2"
                )}
                onClick={() => setChannelFilter(channelFilter === channel ? undefined : channel)}
              >
                {channel}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto">
        <ThreadList
          filters={{
            search: search || undefined,
            channel: channelFilter,
            isUnread: unreadFilter,
          }}
          onThreadSelect={onThreadSelect}
          selectedThreadId={selectedThreadId}
        />
      </div>
    </div>
  );
}