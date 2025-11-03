"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { formatPhoneNumber } from "@/lib/utils";
import { Phone, Mail, MessageSquare, Plus, Edit } from "lucide-react";

// Contact types - inferred from API response
interface ContactIdentifier {
  id: string;
  type: string;
  value: string;
  label?: string | null;
}

interface Contact {
  id: string;
  displayName: string;
  identifiers?: ContactIdentifier[];
  threads?: Array<{ id: string; lastMessageAt: string }>;
  notes?: Array<{ id: string; content: string; createdAt: string; user?: { name?: string | null } }>;
}

interface ContactProfileProps {
  contactId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * ContactProfile component
 * Modal displaying contact information, message history, and notes
 */
export function ContactProfile({ contactId, open, onOpenChange }: ContactProfileProps) {
  const { data: contact, isLoading } = useQuery({
    queryKey: ["contact", contactId],
    queryFn: async () => {
      const res = await fetch(`/api/contacts/${contactId}`);
      if (!res.ok) throw new Error("Failed to fetch contact");
      return res.json();
    },
    enabled: open && !!contactId,
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getIdentifierIcon = (type: string) => {
    switch (type) {
      case "PHONE":
        return <Phone className="h-4 w-4" />;
      case "EMAIL":
        return <Mail className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : contact ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border-2 border-background shadow-lg">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {getInitials(contact.displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <DialogTitle className="text-2xl">{contact.displayName}</DialogTitle>
                  <DialogDescription className="mt-1">
                    Contact profile and communication history
                  </DialogDescription>
                </div>
                <Button variant="outline" size="icon">
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {contact.identifiers && contact.identifiers.length > 0 ? (
                    contact.identifiers.map((identifier: ContactIdentifier) => (
                      <div
                        key={identifier.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                            {getIdentifierIcon(identifier.type)}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{identifier.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {identifier.type === "PHONE"
                                ? formatPhoneNumber(identifier.value)
                                : identifier.value}
                              {identifier.label && ` • ${identifier.label}`}
                            </p>
                          </div>
                        </div>
                        {identifier.type === "PHONE" && (
                          <Badge variant="secondary">Primary</Badge>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No contact information available
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Message History */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Message History</CardTitle>
                      <CardDescription className="mt-1">
                        {contact.threads?.length || 0} conversation thread
                        {(contact.threads?.length || 0) !== 1 ? "s" : ""}
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <MessageSquare className="h-4 w-4" />
                      View All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {contact.threads && contact.threads.length > 0 ? (
                    <div className="space-y-2">
                      {contact.threads.map((thread: any) => (
                        <div
                          key={thread.id}
                          className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                        >
                          <p className="text-sm font-medium mb-1">Thread {thread.id.slice(0, 8)}</p>
                          <p className="text-xs text-muted-foreground">
                            Last message: {new Date(thread.lastMessageAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No message history yet
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Notes Section */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Notes</CardTitle>
                      <CardDescription className="mt-1">
                        Collaborative notes for this contact
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Note
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {contact.notes && contact.notes.length > 0 ? (
                    <div className="space-y-3">
                      {contact.notes.map((note: any) => (
                        <div key={note.id} className="p-4 rounded-lg border bg-card space-y-2">
                          <p className="text-sm leading-relaxed">{note.content}</p>
                          <Separator />
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              {note.user?.name || "Unknown"} • {new Date(note.createdAt).toLocaleString()}
                            </p>
                            <Button variant="ghost" size="sm" className="h-7">
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground mb-4">No notes yet</p>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add your first note
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Contact not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}