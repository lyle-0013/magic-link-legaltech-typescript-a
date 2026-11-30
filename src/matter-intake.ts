import { InfraiClient } from "./infrai_client.ts";
import { z } from "zod";

const MatterIntake = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  matterReference: z.string().min(1),
  signedDocumentUrl: z.string().url(),
  deadline: z.string().min(1)
});
type MatterIntake = z.infer<typeof MatterIntake>;

type User = { user_id: string };
type Session = { session_id: string };
type Message = { message_id: string };

function requireValue(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

export async function openMatter(input: MatterIntake) {
  const request = MatterIntake.parse(input);
  const infrai = new InfraiClient(requireValue("INFRAI_API_KEY"));
  const user = await infrai.post<User>("/auth/user/create", {
    email: request.email,
    name: request.name,
    mode: "default_vendor",
    metadata: { matter_reference: request.matterReference },
    idempotency_key: `matter-${request.matterReference}`
  });
  const session = await infrai.post<Session>("/auth/session/create", {
    user_id: user.user_id,
    method: "magic_link",
    require_mfa: false
  });
  const signIn = await infrai.post<Message>("/email/send", {
    to: request.email,
    subject: `Access matter ${request.matterReference}`,
    body: `Sign in with session ${session.session_id} to review your matter.`
  });
  const delivery = await infrai.post<Message>("/email/send", {
    to: request.email,
    subject: `Signed document for ${request.matterReference}`,
    body: `Your signed document is ready: ${request.signedDocumentUrl}`
  });
  const followUp = await infrai.post<Message>("/email/send", {
    to: request.email,
    subject: `Deadline follow-up for ${request.matterReference}`,
    body: `Please confirm the next step before ${request.deadline}.`
  });
  return { matterReference: request.matterReference, signInMessageId: signIn.message_id, deliveryMessageId: delivery.message_id, followUpMessageId: followUp.message_id };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = await openMatter({
    email: requireValue("MATTER_EMAIL"),
    name: process.env.MATTER_NAME ?? "Checkout contact",
    matterReference: process.env.MATTER_REFERENCE ?? "checkout-001",
    signedDocumentUrl: process.env.SIGNED_DOCUMENT_URL ?? "https://example.test/signed/checkout-001",
    deadline: process.env.MATTER_DEADLINE ?? "2026-11-15"
  });
  console.log(JSON.stringify(result, null, 2));
}
