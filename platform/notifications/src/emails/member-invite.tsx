import {
  Body, Button, Container, Head, Html, Preview, Text,
} from "@react-email/components";
import * as React from "react";

interface MemberInviteEmailProps {
  inviterName: string;
  tenantName: string;
  inviteUrl: string;
}

export function MemberInviteEmail({ inviterName, tenantName, inviteUrl }: MemberInviteEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{inviterName} invited you to {tenantName}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <Container style={{ backgroundColor: "#fff", padding: "40px", borderRadius: "8px", maxWidth: "560px", margin: "40px auto" }}>
          <Text style={{ fontSize: "20px", fontWeight: "bold" }}>You're invited!</Text>
          <Text style={{ color: "#555" }}>
            <strong>{inviterName}</strong> has invited you to join <strong>{tenantName}</strong>.
          </Text>
          <Button
            href={inviteUrl}
            style={{ backgroundColor: "#3b82f6", color: "#fff", padding: "12px 24px", borderRadius: "6px", textDecoration: "none", display: "inline-block" }}
          >
            Accept Invitation
          </Button>
          <Text style={{ color: "#888", fontSize: "12px", marginTop: "24px" }}>
            This invitation expires in 7 days.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

