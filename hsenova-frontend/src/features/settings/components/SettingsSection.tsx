import type { ReactNode } from "react";
import { Save } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
  /** Affiche un bouton submit en bas de carte (la carte est placée dans un <form>) */
  withSave?: boolean;
  saving?: boolean;
  dirty?: boolean;
  saveLabel?: string;
}

/** Carte d'un groupe de réglages avec son bouton "Save changes" */
export default function SettingsSection({ title, description, children, withSave, saving, dirty, saveLabel = "Save changes" }: Props) {
  return (
    <Card tone="panel" className="p-6 lg:p-8">
      <h2 className="font-secondary text-lg font-semibold text-white">{title}</h2>
      <p className="mt-1 font-secondary text-sm text-grey">{description}</p>
      <div className="mt-6">{children}</div>
      {withSave && (
        <div className="mt-8 flex justify-end">
          <Button type="submit" loading={saving} disabled={!dirty} icon={<Save size={16} />}>
            {saveLabel}
          </Button>
        </div>
      )}
    </Card>
  );
}
