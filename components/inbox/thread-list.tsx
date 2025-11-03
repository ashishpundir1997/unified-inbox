"use client";

import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, truncate } from "@/lib/utils";
import { MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

// Types inferred from API responses
interface ThreadWithRelations {
  id: string;
  contact: {
    id: string;
    displayName: string;
    identifiers: Array<{ type: string; value: string; label?: string | null }>;
  };
  messages: Array<{
    id: string;
    body: string;
    channelType: string;
    channel: { id: string; type: string; name: string };
  }>;
  lastMessageAt: string;
  isUnread: boolean;
  _count: { messages: number };
}

interface ThreadListProps {
  filters?: {
    channel?: string;
    isUnread?: boolean;
    search?: string;
  };
  onThreadSelect?: (threadId: string) => void;
  selectedThreadId?: string | null;
}

/**
 * ThreadList component
 * Displays a list of conversation threads with filters and search
 */
export function ThreadList({ filters, onThreadSelect, selectedThreadId }: ThreadListProps) {
  const { data: threads, isLoading, error } = useQuery<ThreadWithRelations[]>({
    queryKey: ["threads", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.channel) params.append("channel", filters.channel);
      if (filters?.isUnread !== undefined) params.append("isUnread", String(filters.isUnread));
      if (filters?.search) params.append("search", filters.search);
      params.append("teamId", "default-team"); // TODO: Get from auth

      const res = await fetch(`/api/threads?${params}`);
      if (!res.ok) throw new Error("Failed to fetch threads");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-[150px]" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Error loading threads</h3>
        <p className="text-sm text-muted-foreground">Please try again later</p>
      </div>
    );
  }

  if (!threads || threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No threads found</h3>
        <p className="text-sm text-muted-foreground">
          {filters?.search || filters?.channel || filters?.isUnread
            ? "Try adjusting your filters"
            : "Start a conversation to see it here"}
        </p>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getChannelColor = (channelType: string) => {
    const colors: Record<string, string> = {
      SMS: "bg-blue-500",
      WHATSAPP: "bg-green-500",
      EMAIL: "bg-purple-500",
      TWITTER: "bg-sky-500",
      FACEBOOK: "bg-blue-600",
    };
    return colors[channelType] || "bg-gray-500";
  };

  return (
    <div className="divide-y">
      {threads.map((thread, index) => {
        const lastMessage = thread.messages[0];
        const primaryPhone = thread.contact.identifiers.find((id) => id.type === "PHONE");

        return (
          <div
            key={thread.id}
            onClick={() => onThreadSelect?.(thread.id)}
            className={cn(
              "p-4 hover:bg-accent/50 transition-colors cursor-pointer border-b last:border-b-0",
              thread.isUnread && "bg-accent/30 border-l-4 border-l-primary",
              selectedThreadId === thread.id && "bg-primary/10 border-l-4 border-l-primary"
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(thread.contact.displayName)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{thread.contact.displayName}</h3>
                    {thread.isUnread && (
                      <Badge variant="default" className="h-4 px-1.5 text-[10px]">
                        New
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatRelativeTime(thread.lastMessageAt)}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {lastMessage && (
                    <Badge
                      variant="secondary"
                      className={cn("text-[10px] px-1.5 py-0", getChannelColor(lastMessage.channelType))}
                    >
                      {lastMessage.channelType}
                    </Badge>
                  )}
                  {primaryPhone && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <span>{primaryPhone.value}</span>
                    </div>
                  )}
                </div>

                {lastMessage && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {truncate(lastMessage.body, 120)}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {thread._count.messages} {thread._count.messages === 1 ? "message" : "messages"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}