import {
  Body, Button, Container, Head, Html, Preview, Text,
} from "@react-email/components";
import * as React from "react";

interface TrialExpiryEmailProps {
  name: string;
  tenantName: string;
  daysLeft: number;
  upgradeUrl: string;
}

export function TrialExpiryEmail({ name, tenantName, daysLeft, upgradeUrl }: TrialExpiryEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`Your ${tenantName} trial expires in ${daysLeft} days`}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <Container style={{ backgroundColor: "#fff", padding: "40px", borderRadius: "8px", maxWidth: "560px", margin: "40px auto" }}>
          <Text style={{ fontSize: "20px", fontWeight: "bold" }}>Trial ending soon</Text>
          <Text style={{ color: "#555" }}>
            Hi {name}, your free trial on <strong>{tenantName}</strong> expires in{" "}
            <strong>{daysLeft} {daysLeft === 1 ? "day" : "days"}</strong>.
          </Text>
          <Text style={{ color: "#555" }}>
            Upgrade now to keep all your data and continue without interruption.
          </Text>
          <Button
            href={upgradeUrl}
            style={{ backgroundColor: "#f59e0b", color: "#fff", padding: "12px 24px", borderRadius: "6px", textDecoration: "none", display: "inline-block" }}
          >
            Upgrade Now
          </Button>
        </Container>
      </Body>
    </Html>
  );
}

