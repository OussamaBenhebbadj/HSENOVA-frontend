"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import Modal from "@/src/components/ui/Modal";
import Button from "@/src/components/ui/Button";

interface Props {
  link: string | null;
  email: string;
  onClose: () => void;
}

/**
 * Affiché quand le serveur n'a pas pu envoyer l'e-mail (SMTP non configuré) :
 * l'administrateur copie le lien et le transmet lui-même.
 */
export default function InviteLinkModal({ link, email, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  return (
    <Modal
      open={Boolean(link)}
      title="Share the invitation link"
      onClose={() => {
        setCopied(false);
        onClose();
      }}
      footer={
        <Button icon={<Copy size={16} />} onClick={copy}>
          {copied ? "Copied!" : "Copy link"}
        </Button>
      }
    >
      <p className="text-grey">
        No email service is configured on the server, so no email was sent to{" "}
        <span className="text-white">{email}</span>. Send them this link:
      </p>
      <p className="mt-3 break-all rounded-lg border border-[#56616A] bg-[#09131D] p-3 text-xs text-white">{link}</p>
    </Modal>
  );
}
