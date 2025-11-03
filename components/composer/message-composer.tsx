"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, Paperclip, Clock, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageComposerProps {
  threadId: string;
  channelId: string;
  onSent?: () => void;
}

/**
 * MessageComposer component
 * Rich text editor for composing and sending messages
 */
export function MessageComposer({ threadId, channelId, onSent }: MessageComposerProps) {
  const [body, setBody] = useState("");
  const [showSubject, setShowSubject] = useState(false);
  const [subject, setSubject] = useState("");
  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: async (data: { body: string; subject?: string; scheduledAt?: Date }) => {
      const url = data.scheduledAt ? "/api/scheduled-messages" : "/api/messages";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          channelId,
          body: data.body,
          subject: data.subject,
          scheduledAt: data.scheduledAt,
          bodyHtml: data.body, // TODO: Convert to HTML from rich text
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setBody("");
      setSubject("");
      setScheduledAt(null);
      setShowSubject(false);
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({ queryKey: ["messages", threadId] });
      onSent?.();
    },
  });

  const handleSend = () => {
    if (!body.trim()) return;
    sendMutation.mutate({
      body,
      subject: subject || undefined,
      scheduledAt: scheduledAt || undefined,
    });
  };

  return (
    <div className="border-t bg-card shadow-lg">
      <div className="p-4 space-y-4">
        {/* Subject Field */}
        {showSubject && (
          <div className="space-y-2 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="subject" className="text-sm font-medium">
                Subject
              </Label>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => {
                  setShowSubject(false);
                  setSubject("");
                }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Add a subject (optional)"
              className="h-9"
            />
          </div>
        )}

        {/* Message Body */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="message" className="text-sm font-medium">
              Message
            </Label>
            {!showSubject && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSubject(true)}
                className="h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Subject
              </Button>
            )}
          </div>
          <Textarea
            id="message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type your message..."
            className="min-h-[100px] resize-none"
            rows={4}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{body.length} characters</span>
            {scheduledAt && (
              <Badge variant="secondary" className="gap-1">
                <Clock className="h-3 w-3" />
                Scheduled for {scheduledAt.toLocaleString()}
              </Badge>
            )}
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9"
              title="Attach file"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9"
              title="Schedule message"
            >
              <Clock className="h-4 w-4" />
            </Button>
          </div>
          <Button
            onClick={handleSend}
            disabled={!body.trim() || sendMutation.isPending}
            className="gap-2 min-w-[100px]"
          >
            <Send className="h-4 w-4" />
            {sendMutation.isPending
              ? "Sending..."
              : scheduledAt
              ? "Schedule"
              : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}