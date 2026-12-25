import {
  Body, Button, Container, Head, Html, Preview, Section, Text,
} from "@react-email/components";
import * as React from "react";

interface WelcomeEmailProps {
  name: string;
  tenantName: string;
  loginUrl: string;
}

export function WelcomeEmail({ name, tenantName, loginUrl }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to {tenantName}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <Container style={{ backgroundColor: "#fff", padding: "40px", borderRadius: "8px", maxWidth: "560px", margin: "40px auto" }}>
          <Text style={{ fontSize: "24px", fontWeight: "bold" }}>Welcome, {name}!</Text>
          <Text style={{ color: "#555" }}>
            Your account on <strong>{tenantName}</strong> is ready. Click below to sign in.
          </Text>
          <Section style={{ textAlign: "center", margin: "32px 0" }}>
            <Button
              href={loginUrl}
              style={{ backgroundColor: "#3b82f6", color: "#fff", padding: "12px 24px", borderRadius: "6px", textDecoration: "none" }}
            >
              Get Started
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

