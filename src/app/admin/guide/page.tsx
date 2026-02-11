export default function GuidePage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Guide d&apos;utilisation</h1>
      <p className="text-slate-500 mb-8">Documentation complète du CRM Premunia</p>

      <div className="space-y-6">
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">1. Configuration initiale</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p><strong>Créer votre compte admin :</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Inscrivez-vous sur <code>/account/signup</code></li>
              <li>Allez sur <code>/promote-admin</code> et cliquez sur &quot;Me promouvoir en Admin&quot;</li>
              <li>Reconnectez-vous</li>
              <li className="text-red-600">Supprimez les fichiers <code>/api/promote-admin</code> et <code>/promote-admin</code> !</li>
            </ol>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">2. Configuration SMTP</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p>Allez dans <strong>Automatisation</strong> &rarr; <strong>Configuration SMTP</strong></p>
            <p><strong>Gmail :</strong> smtp.gmail.com, port 587, utilisez un mot de passe d&apos;application</p>
            <p><strong>Outlook :</strong> smtp.office365.com, port 587</p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">3. Gestion des Leads</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p>Les leads arrivent via le formulaire public sur la page d&apos;accueil.</p>
            <p>Vous pouvez les <strong>filtrer</strong> par statut, <strong>rechercher</strong>, modifier leur statut et ajouter des notes.</p>
            <p>Statuts disponibles : Nouveau &rarr; Contacté &rarr; Qualifié &rarr; Converti / Perdu</p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">4. Automatisation Email</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p>Un workflow par défaut envoie un email de bienvenue à chaque nouveau lead.</p>
            <p>Les <strong>templates</strong> supportent des variables dynamiques : <code>{"{{first_name}}"}</code>, <code>{"{{last_name}}"}</code>, <code>{"{{email}}"}</code>, <code>{"{{company}}"}</code></p>
            <p>Consultez les <strong>logs</strong> pour suivre les emails envoyés.</p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">5. Gestion des Utilisateurs</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p><strong>Admin :</strong> Accès complet à toutes les fonctionnalités</p>
            <p><strong>Utilisateur :</strong> Accès en consultation</p>
            <p>Vous pouvez promouvoir/rétrograder et supprimer des comptes.</p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">6. API Publique</h2>
          <div className="prose prose-sm text-slate-600 space-y-2">
            <p><code>POST /api/leads</code> - Créer un lead (formulaire public)</p>
            <p>Corps requis : <code>first_name</code>, <code>last_name</code>, <code>email</code></p>
            <p>Optionnels : <code>phone</code>, <code>company</code>, <code>source</code></p>
          </div>
        </section>
      </div>
    </div>
  );
}
