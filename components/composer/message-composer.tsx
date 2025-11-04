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
  const [showSchedule, setShowSchedule] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [manualMediaUrl, setManualMediaUrl] = useState("");
  const queryClient = useQueryClient();

  const toLocalInputValue = (date: Date) => {
    const off = date.getTimezoneOffset();
    const local = new Date(date.getTime() - off * 60_000);
    return local.toISOString().slice(0, 16);
  };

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
          metadata: mediaUrls.length ? { mediaUrls } : undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setBody("");
      setSubject("");
      setScheduledAt(null);
      setShowSchedule(false);
      setMediaUrls([]);
      setManualMediaUrl("");
      setShowSubject(false);
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({ queryKey: ["messages", threadId] });
      queryClient.invalidateQueries({ queryKey: ["scheduled-messages", threadId] });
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

  const onFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const urls: string[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      urls.push(url);
    });
    setMediaUrls((prev) => [...prev, ...urls]);
  };

  const addManualUrl = () => {
    if (!manualMediaUrl.trim()) return;
    setMediaUrls((prev) => [...prev, manualMediaUrl.trim()]);
    setManualMediaUrl("");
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

        {/* Media attachments */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              id="file-input"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(e) => onFilesSelected(e.target.files)}
              className="hidden"
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById("file-input")?.click()}>
              <Paperclip className="h-4 w-4 mr-2" /> Attach files
            </Button>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Paste media URL"
                value={manualMediaUrl}
                onChange={(e) => setManualMediaUrl(e.target.value)}
                className="h-9 w-64"
              />
              <Button variant="secondary" size="sm" onClick={addManualUrl}>
                Add
              </Button>
            </div>
          </div>
          {mediaUrls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {mediaUrls.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img src={url} alt="attachment" className="h-16 w-16 object-cover rounded border" />
                  <button
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full h-5 w-5 flex items-center justify-center opacity-0 group-hover:opacity-100"
                    onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                    title="Remove"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9" title="Schedule message" onClick={() => setShowSchedule((s) => !s)}>
              <Clock className="h-4 w-4 mr-2" /> {showSchedule ? "Cancel" : "Schedule"}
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

        {showSchedule && (
          <div className="mt-3 p-3 rounded-md border bg-muted/30 space-y-2">
            <Label htmlFor="scheduleAt" className="text-sm">Send at</Label>
            <Input
              id="scheduleAt"
              type="datetime-local"
              value={scheduledAt ? toLocalInputValue(scheduledAt) : ""}
              onChange={(e) => setScheduledAt(e.target.value ? new Date(e.target.value) : null)}
              className="h-9 w-64"
            />
            <div className="text-xs text-muted-foreground">Message will be created as a scheduled item and delivered at the selected time.</div>
          </div>
        )}
      </div>
    </div>
  );
}