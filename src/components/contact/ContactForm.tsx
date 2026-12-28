"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SUPPORT_EMAIL = "support@bechedaw.com";

/**
 * There is no message-storing endpoint on the backend, so rather than pretend
 * a message was delivered this hands the finished message to the visitor's own
 * email client. That way the button does something real and nothing claims to
 * have been sent when it was not.
 */
export default function ContactForm() {
  const [sending, setSending] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const name = data.get("name")?.toString().trim() ?? "";
    const email = data.get("email")?.toString().trim() ?? "";
    const subject = data.get("subject")?.toString().trim() ?? "";
    const message = data.get("message")?.toString().trim() ?? "";

    if (!name || !email || !subject || !message) {
      toast.error("Please fill in every field.");
      return;
    }

    if (message.length < 20) {
      toast.error("Please give us at least 20 characters of detail.");
      return;
    }

    setSending(true);

    const body = `${message}\n\n--\n${name}\n${email}`;

    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    toast.info("Opening your email app with the message ready to send.");
    setSending(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Send us a message</CardTitle>
        <CardDescription>
          This opens your email app with the message prepared, so you can see
          exactly what gets sent.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Your Name</Label>
              <Input
                id="contact-name"
                name="name"
                placeholder="Enter your name"
                className="text-foreground"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">Your Email</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                className="text-foreground"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject">Subject</Label>
            <Input
              id="contact-subject"
              name="subject"
              placeholder="What is this about?"
              className="text-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              name="message"
              rows={6}
              placeholder="Tell us what you need help with..."
              className="text-foreground"
              required
            />
          </div>

          <Button type="submit" disabled={sending} className="w-full">
            <Send className="size-4" />
            {sending ? "Preparing..." : "Prepare Email"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
