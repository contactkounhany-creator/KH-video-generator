"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function NewProjectButton() {
  const router = useRouter();

  const createProject = async () => {
    try {
      const res = await fetch("/api/projects", { method: "POST" });
      if (!res.ok) throw new Error("Impossible de créer le projet");
      const data = await res.json();
      toast.success("Projet créé");
      router.push(`/projects/${data.project.id}/wizard`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur");
    }
  };

  return (
    <button onClick={createProject} className="rounded-lg bg-primary px-4 py-2 font-semibold text-white">
      Nouveau Projet
    </button>
  );
}
