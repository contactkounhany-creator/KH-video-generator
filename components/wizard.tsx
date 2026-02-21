"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useWizardStore } from "@/store/wizard-store";

type ProjectPayload = {
  project: {
    id: string;
    language: "FR" | "AR" | null;
    idea: string | null;
    script: string | null;
    audioUrl: string | null;
    scenes: { id: string; text: string; position: number }[];
    images: { id: string; url: string; position: number }[];
    videos: { id: string; url: string; position: number }[];
  };
};

export function Wizard({ projectId, initialData }: { projectId: string; initialData: ProjectPayload["project"] }) {
  const { step, setStep, patch, ...state } = useWizardStore();
  const [loading, setLoading] = useState(false);
  const dir = state.language === "AR" ? "rtl" : "ltr";

  useEffect(() => {
    patch({
      language: initialData.language ?? undefined,
      idea: initialData.idea ?? "",
      script: initialData.script ?? undefined,
      audioUrl: initialData.audioUrl ?? undefined,
      scenes: initialData.scenes,
      images: initialData.images,
      videos: initialData.videos
    });
  }, [initialData, patch]);

  const progress = useMemo(() => (step / 6) * 100, [step]);

  const next = () => setStep(Math.min(6, step + 1));

  const call = async (url: string, method = "POST", body?: unknown) => {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) throw new Error((await response.json()).error || "Erreur API");
    return response.json();
  };

  const onGenerateScript = async () => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/wizard`, "POST", { language: state.language, idea: state.idea });
      patch({ script: data.script });
      next();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur script");
    } finally {
      setLoading(false);
    }
  };

  const onGenerateAudio = async () => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/tts`);
      patch({ audioUrl: data.audioUrl });
      toast.success("Votre Audio est prêt");
      next();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur TTS");
    } finally {
      setLoading(false);
    }
  };

  const onSplitScenes = async () => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/scenes`);
      patch({ scenes: data.scenes });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur scènes");
    } finally {
      setLoading(false);
    }
  };

  const saveScenes = async () => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/scenes`, "PUT", { scenes: state.scenes });
      patch({ scenes: data.scenes });
      next();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sauvegarde échouée");
    } finally {
      setLoading(false);
    }
  };

  const generateImages = async (pos?: number) => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/images`, "POST", pos === undefined ? {} : { regeneratePosition: pos });
      patch({ images: data.images });
      if (pos === undefined) toast.success("Images générées");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur image");
    } finally {
      setLoading(false);
    }
  };

  const generateVideos = async (pos?: number) => {
    setLoading(true);
    try {
      const data = await call(`/api/projects/${projectId}/videos`, "POST", pos === undefined ? {} : { regeneratePosition: pos });
      patch({ videos: data.videos });
      if (pos === undefined) toast.success("Vidéos générées");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur vidéo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={dir} className="space-y-6">
      <div className="h-2 w-full overflow-hidden rounded bg-slate-200"><div className="h-full bg-primary" style={{ width: `${progress}%` }} /></div>

      {step === 1 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 1: Langue</h2>
          <div className="flex gap-3">
            <button className="rounded border px-4 py-2" onClick={() => patch({ language: "FR" })}>Français</button>
            <button className="rounded border px-4 py-2" onClick={() => patch({ language: "AR" })}>Arabe</button>
          </div>
          <button disabled={!state.language} className="rounded bg-primary px-4 py-2 text-white disabled:opacity-50" onClick={next}>Suivant</button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 2: Votre idée</h2>
          <textarea value={state.idea} onChange={(e) => patch({ idea: e.target.value })} className="min-h-40 w-full rounded border p-3" />
          <button disabled={loading || !state.idea} className="rounded bg-primary px-4 py-2 text-white" onClick={onGenerateScript}>{loading ? "Chargement..." : "Suivant"}</button>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 3: TTS</h2>
          <p>{loading ? "Audio en cours" : state.audioUrl ? "Votre Audio est prêt" : "Prêt à générer"}</p>
          {state.audioUrl && <audio controls src={state.audioUrl} className="w-full" />}
          <div className="flex gap-2">
            {!state.audioUrl && <button disabled={loading} className="rounded bg-primary px-4 py-2 text-white" onClick={onGenerateAudio}>Audio en cours</button>}
            {state.audioUrl && <button className="rounded bg-primary px-4 py-2 text-white" onClick={next}>Suivant</button>}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 4: Scènes</h2>
          <div className="flex gap-2">
            <button disabled={loading} onClick={onSplitScenes} className="rounded border px-4 py-2">Découper scènes</button>
            <button disabled={loading || state.scenes.length === 0} className="rounded bg-primary px-4 py-2 text-white" onClick={saveScenes}>Suivant</button>
          </div>
          <div className="space-y-2">
            {state.scenes.map((scene, idx) => (
              <div
                key={`${scene.id ?? "new"}-${idx}`}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const from = Number(e.dataTransfer.getData("text/plain"));
                  const updated = [...state.scenes];
                  const [moved] = updated.splice(from, 1);
                  updated.splice(idx, 0, moved);
                  patch({ scenes: updated.map((s, i) => ({ ...s, position: i })) });
                }}
                className="rounded border p-3"
              >
                <textarea
                  value={scene.text}
                  onChange={(e) => {
                    const updated = [...state.scenes];
                    updated[idx] = { ...scene, text: e.target.value };
                    patch({ scenes: updated });
                  }}
                  className="w-full"
                />
                <button className="text-sm text-red-600" onClick={() => patch({ scenes: state.scenes.filter((_, i) => i !== idx) })}>Supprimer</button>
              </div>
            ))}
            <button className="rounded border px-3 py-1" onClick={() => patch({ scenes: [...state.scenes, { text: "Nouvelle scène", position: state.scenes.length }] })}>Ajouter scène</button>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 5: Génération d'images</h2>
          <button onClick={() => generateImages()} className="rounded border px-4 py-2">Générer toutes</button>
          <div className="grid gap-3 sm:grid-cols-2">
            {state.images.map((image) => (
              <div key={image.id} className="rounded border p-2">
                <img src={image.url} alt={`scene-${image.position}`} className="h-40 w-full rounded object-cover" />
                <button onClick={() => generateImages(image.position)} className="mt-2 rounded border px-3 py-1">Regenerate</button>
              </div>
            ))}
          </div>
          <button disabled={state.images.length === 0} onClick={next} className="rounded bg-primary px-4 py-2 text-white">Suivant</button>
        </section>
      )}

      {step === 6 && (
        <section className="space-y-4 rounded bg-white p-4 shadow">
          <h2 className="font-semibold">Étape 6: Génération de vidéos</h2>
          <button onClick={() => generateVideos()} className="rounded border px-4 py-2">Générer toutes</button>
          <div className="grid gap-3">
            {state.videos.map((video) => (
              <div key={video.id} className="rounded border p-2">
                <video src={video.url} controls className="w-full" />
                <button onClick={() => generateVideos(video.position)} className="mt-2 rounded border px-3 py-1">Regenerate</button>
              </div>
            ))}
          </div>
          <a href="/dashboard" className="inline-block rounded bg-primary px-4 py-2 text-white">Suivant</a>
        </section>
      )}
    </div>
  );
}
