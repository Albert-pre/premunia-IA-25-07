"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PromoteAdminPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function promote() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/promote-admin", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setMessage("Vous êtes maintenant Admin ! Redirection...");
        setTimeout(() => router.push("/account/logout"), 2000);
      } else {
        setMessage(data.error || "Erreur");
      }
    } catch {
      setMessage("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 max-w-md w-full mx-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Promotion Admin</h1>
          <p className="text-blue-200/80 text-sm mb-6">
            Cliquez ci-dessous pour vous promouvoir en administrateur.
            Vous devrez vous reconnecter après.
          </p>
          {message && (
            <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.includes("Erreur") ? "bg-red-500/20 text-red-200" : "bg-green-500/20 text-green-200"}`}>
              {message}
            </div>
          )}
          <button
            onClick={promote}
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? "Promotion..." : "Me promouvoir en Admin"}
          </button>
          <p className="text-red-300/70 text-xs mt-4">
            IMPORTANT : Supprimez cette page et l&apos;API /api/promote-admin après utilisation !
          </p>
        </div>
      </div>
    </div>
  );
}
