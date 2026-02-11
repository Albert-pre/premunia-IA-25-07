"use client";

import { useEffect, useState } from "react";

interface SmtpSettings {
  id?: string;
  host: string;
  port: number;
  username: string;
  password: string;
  from_email: string;
  from_name: string;
  secure: boolean;
}

interface Template {
  id: string;
  name: string;
  subject: string;
  html_body: string;
  variables: string[];
  is_active: boolean;
}

interface Workflow {
  id: string;
  name: string;
  trigger_event: string;
  template_id: string | null;
  template: { id: string; name: string } | null;
  delay_minutes: number;
  is_active: boolean;
}

interface EmailLog {
  id: string;
  to_email: string;
  subject: string;
  status: string;
  error_message: string | null;
  sent_at: string | null;
  created_at: string;
  lead: { first_name: string; last_name: string } | null;
  template: { name: string } | null;
}

type Tab = "smtp" | "templates" | "workflows" | "logs";

export default function AutomationPage() {
  const [tab, setTab] = useState<Tab>("smtp");
  const [smtp, setSmtp] = useState<SmtpSettings>({ host: "", port: 587, username: "", password: "", from_email: "", from_name: "Premunia CRM", secure: false });
  const [templates, setTemplates] = useState<Template[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/smtp").then(r => r.json()).then(data => { if (data) setSmtp(data); });
    fetch("/api/admin/templates").then(r => r.json()).then(data => { if (Array.isArray(data)) setTemplates(data); });
    fetch("/api/admin/workflows").then(r => r.json()).then(data => { if (Array.isArray(data)) setWorkflows(data); });
    fetch("/api/admin/email-logs").then(r => r.json()).then(data => { if (Array.isArray(data)) setLogs(data); });
  }, []);

  async function saveSmtp(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/admin/smtp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(smtp) });
    const data = await res.json();
    if (res.ok) { setSmtp(data); setMessage("Configuration SMTP sauvegardée !"); }
    else setMessage(data.error || "Erreur");
    setSaving(false);
  }

  async function toggleWorkflow(wf: Workflow) {
    await fetch("/api/admin/workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...wf, is_active: !wf.is_active }),
    });
    setWorkflows(workflows.map(w => w.id === wf.id ? { ...w, is_active: !w.is_active } : w));
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "smtp", label: "Configuration SMTP" },
    { key: "templates", label: "Templates" },
    { key: "workflows", label: "Workflows" },
    { key: "logs", label: "Logs emails" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Automatisation Email</h1>
      <p className="text-slate-500 mb-6">Gérez votre SMTP, templates et workflows</p>

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "smtp" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-2xl">
          {message && <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.includes("Erreur") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>{message}</div>}
          <form onSubmit={saveSmtp} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Serveur SMTP</label>
                <input value={smtp.host} onChange={e => setSmtp({ ...smtp, host: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="smtp.gmail.com" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Port</label>
                <input type="number" value={smtp.port} onChange={e => setSmtp({ ...smtp, port: parseInt(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Utilisateur</label>
                <input value={smtp.username} onChange={e => setSmtp({ ...smtp, username: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
                <input type="password" value={smtp.password} onChange={e => setSmtp({ ...smtp, password: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email expéditeur</label>
                <input type="email" value={smtp.from_email} onChange={e => setSmtp({ ...smtp, from_email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nom expéditeur</label>
                <input value={smtp.from_name} onChange={e => setSmtp({ ...smtp, from_name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="secure" checked={smtp.secure} onChange={e => setSmtp({ ...smtp, secure: e.target.checked })} className="rounded" />
              <label htmlFor="secure" className="text-sm text-slate-700">Connexion sécurisée (SSL/TLS)</label>
            </div>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium">
              {saving ? "Sauvegarde..." : "Sauvegarder"}
            </button>
          </form>
        </div>
      )}

      {tab === "templates" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Templates d&apos;email ({templates.length})</h3>
          </div>
          {templates.length === 0 ? (
            <div className="p-8 text-center text-slate-400">Aucun template</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {templates.map(t => (
                <div key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{t.name}</p>
                    <p className="text-sm text-slate-500">Sujet : {t.subject}</p>
                    <p className="text-xs text-slate-400 mt-1">Variables : {t.variables?.join(", ") || "Aucune"}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {t.is_active ? "Actif" : "Inactif"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "workflows" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Workflows ({workflows.length})</h3>
          </div>
          {workflows.length === 0 ? (
            <div className="p-8 text-center text-slate-400">Aucun workflow</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {workflows.map(wf => (
                <div key={wf.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{wf.name}</p>
                    <p className="text-sm text-slate-500">
                      Déclencheur : {wf.trigger_event === "new_lead" ? "Nouveau lead" : wf.trigger_event}
                      {wf.template && <span> | Template : {wf.template.name}</span>}
                      {wf.delay_minutes > 0 && <span> | Délai : {wf.delay_minutes} min</span>}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleWorkflow(wf)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${wf.is_active ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
                  >
                    {wf.is_active ? "Actif" : "Inactif"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "logs" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Logs d&apos;emails ({logs.length})</h3>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-slate-400">Aucun email envoyé</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left p-3 text-sm font-medium text-slate-600">Destinataire</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-600">Sujet</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-600">Template</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-600">Statut</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id} className="border-b border-slate-100">
                      <td className="p-3 text-sm">
                        <p className="text-slate-900">{log.to_email}</p>
                        {log.lead && <p className="text-slate-400 text-xs">{log.lead.first_name} {log.lead.last_name}</p>}
                      </td>
                      <td className="p-3 text-sm text-slate-600">{log.subject}</td>
                      <td className="p-3 text-sm text-slate-600">{log.template?.name || "-"}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${log.status === "sent" ? "bg-green-100 text-green-700" : log.status === "failed" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                          {log.status === "sent" ? "Envoyé" : log.status === "failed" ? "Échoué" : "En attente"}
                        </span>
                        {log.error_message && <p className="text-xs text-red-500 mt-1">{log.error_message}</p>}
                      </td>
                      <td className="p-3 text-sm text-slate-500">{new Date(log.created_at).toLocaleString("fr-FR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
