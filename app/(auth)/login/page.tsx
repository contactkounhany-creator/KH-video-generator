"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    try {
      if (mode === "register") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        if (!response.ok) throw new Error((await response.json()).error || "Inscription impossible");
        toast.success("Inscription réussie, connectez-vous.");
        setMode("login");
        return;
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) throw new Error("Identifiants invalides");
      toast.success("Connexion réussie");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur inattendue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">{mode === "login" ? "Login" : "Register"}</h1>
        <input className="w-full rounded border p-3" type="email" name="email" placeholder="Email" required />
        <input className="w-full rounded border p-3" type="password" name="password" placeholder="Mot de passe" required />
        <button disabled={loading} className="w-full rounded bg-primary p-3 font-semibold text-white">
          {loading ? "Chargement..." : mode === "login" ? "Se connecter" : "Créer un compte"}
        </button>
        <button type="button" className="text-sm text-primary" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Créer un nouveau compte" : "Déjà inscrit ? Login"}
        </button>
      </form>
    </main>
  );
}
