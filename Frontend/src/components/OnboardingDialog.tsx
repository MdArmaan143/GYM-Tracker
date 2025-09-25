import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function OnboardingDialog() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [startWeightKg, setStartWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [targetNotes, setTargetNotes] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user || user?.profile?.baselineCompleted) return null;

  const onSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        name,
        profile: {
          baselineCompleted: true,
          startDate: new Date().toISOString(),
          startWeightKg: startWeightKg ? Number(startWeightKg) : undefined,
          heightCm: heightCm ? Number(heightCm) : undefined,
          targetNotes
        }
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4">
      <div className="mt-10 w-full max-w-md rounded-lg bg-card border border-border p-4 space-y-3">
        <h2 className="text-xl font-semibold">Welcome! Let’s set your baseline</h2>
        <div className="space-y-2">
          <label className="text-sm">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm">Start Weight (kg)</label>
            <Input type="number" value={startWeightKg} onChange={(e) => setStartWeightKg(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm">Height (cm)</label>
            <Input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm">Targets / Notes</label>
          <Input value={targetNotes} onChange={(e) => setTargetNotes(e.target.value)} placeholder="e.g., Lose 5kg in 12 weeks" />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save & Continue"}</Button>
        </div>
      </div>
    </div>
  );
}


