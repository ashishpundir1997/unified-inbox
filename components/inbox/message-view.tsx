"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { MessageComposer } from "@/components/composer/message-composer";
import { formatRelativeTime } from "@/lib/utils";
import { ContactProfile } from "@/components/contacts/contact-profile";
import { User, MoreVertical, Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// Message type inferred from API response
interface Message {
  id: string;
  threadId: string;
  channelId: string;
  channelType: string;
  direction: string;
  status: string;
  body: string;
  metadata?: { mediaUrls?: string[] };
  createdAt: string;
  channel: { id: string; type: string; name: string };
}

interface MessageViewProps {
  threadId: string;
}

interface MessageWithChannel extends Message {
  channel: {
    id: string;
    type: string;
    name: string;
  };
}

/**
 * MessageView component
 * Displays messages in a thread with composer
 */
export function MessageView({ threadId }: MessageViewProps) {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);

  const { data: messages, isLoading } = useQuery<MessageWithChannel[]>({
    queryKey: ["messages", threadId],
    queryFn: async () => {
      const res = await fetch(`/api/messages/${threadId}`);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
  });

  const { data: thread } = useQuery({
    queryKey: ["thread", threadId],
    queryFn: async () => {
      const res = await fetch(`/api/threads?threadId=${threadId}`);
      if (!res.ok) throw new Error("Failed to fetch thread");
      const threads = await res.json();
      return threads[0];
    },
  });

  const { data: scheduled } = useQuery({
    queryKey: ["scheduled-messages", threadId],
    queryFn: async () => {
      const res = await fetch(`/api/scheduled-messages?threadId=${threadId}`);
      if (!res.ok) throw new Error("Failed to fetch scheduled messages");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8 space-y-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2 text-center">
          <Skeleton className="h-4 w-[200px] mx-auto" />
          <Skeleton className="h-3 w-[150px] mx-auto" />
        </div>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 p-8 text-center flex flex-col items-center justify-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
          <p className="text-sm text-muted-foreground mb-6">Start the conversation by sending a message</p>
        </div>
        {messages && messages.length > 0 && (
          <MessageComposer
            threadId={threadId}
            channelId={messages[0].channelId || ""}
          />
        )}
      </div>
    );
  }

  const contactId = thread?.contactId;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "READ":
        return <CheckCheck className="h-3 w-3" />;
      case "DELIVERED":
        return <CheckCheck className="h-3 w-3" />;
      case "SENT":
        return <Check className="h-3 w-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-muted/30">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {scheduled && scheduled.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-medium text-muted-foreground mb-2">Scheduled</div>
            {scheduled.map((s: any) => (
              <div key={s.id} className="flex items-start gap-3">
                <Card className="bg-muted/40 border-dashed border-2">
                  <div className="p-3 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="text-[10px]">SCHEDULED</Badge>
                      <span>Will send at {new Date(s.scheduledAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{s.body}</p>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
        {messages.map((message, index) => {
          const isOutbound = message.direction === "OUTBOUND";
          const showAvatar = index === 0 || messages[index - 1].direction !== message.direction;
          const showDateSeparator =
            index === 0 ||
            new Date(message.createdAt).toDateString() !==
              new Date(messages[index - 1].createdAt).toDateString();

          return (
            <div key={message.id} className="space-y-2">
              {showDateSeparator && (
                <div className="flex items-center gap-2 my-4">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground px-2">
                    {new Date(message.createdAt).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <Separator className="flex-1" />
                </div>
              )}

              <div
                className={cn(
                  "flex gap-3 group",
                  isOutbound ? "justify-end" : "justify-start"
                )}
              >
                {!isOutbound && showAvatar && (
                  <Avatar className="h-8 w-8 border-2 border-background shadow-sm">
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                      {getInitials("Contact")}
                    </AvatarFallback>
                  </Avatar>
                )}

                <div className={cn("flex flex-col gap-1 max-w-[75%]", isOutbound && "items-end")}>
                  <div className="flex items-center gap-2 px-1">
                    {isOutbound && (
                      <>
                        {getStatusIcon(message.status)}
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(message.createdAt)}
                        </span>
                      </>
                    )}
                    {!isOutbound && (
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(message.createdAt)}
                      </span>
                    )}
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      {message.channelType}
                    </Badge>
                  </div>

                  <Card
                    className={cn(
                      "shadow-sm",
                      isOutbound
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border"
                    )}
                  >
                    <div className="p-3 space-y-2">
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.body}</p>
                      {message.metadata?.mediaUrls && message.metadata.mediaUrls.length > 0 && (
                        <div className="space-y-2 mt-2">
                          {message.metadata.mediaUrls.map((url: string, idx: number) => (
                            <div key={idx} className="rounded-lg overflow-hidden">
                              <img
                                src={url}
                                alt={`Attachment ${idx + 1}`}
                                className="max-w-full h-auto rounded-lg"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      {message.status === "SCHEDULED" && (
                        <Badge variant="secondary" className="mt-2 text-[10px]">
                          Scheduled
                        </Badge>
                      )}
                    </div>
                  </Card>
                </div>

                {isOutbound && showAvatar && (
                  <Avatar className="h-8 w-8 border-2 border-background shadow-sm">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getInitials("You")}
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Composer */}
      {messages && messages.length > 0 && (
        <MessageComposer
          threadId={threadId}
          channelId={messages[0].channelId || ""}
        />
      )}

      {/* Contact Profile Modal */}
      {contactId && (
        <ContactProfile
          contactId={contactId}
          open={selectedContactId === contactId}
          onOpenChange={(open) => setSelectedContactId(open ? contactId : null)}
        />
      )}
    </div>
  );
}