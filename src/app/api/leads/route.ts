import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { first_name, last_name, email, phone, company, source } = body;

    if (!first_name || !last_name || !email) {
      return NextResponse.json({ error: "Prénom, nom et email sont requis" }, { status: 400 });
    }

    const { data: lead, error } = await supabase
      .from("leads")
      .insert({ first_name, last_name, email, phone: phone || null, company: company || null, source: source || "website" })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Trigger workflows
    triggerWorkflows(lead).catch(console.error);

    return NextResponse.json(lead, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

async function triggerWorkflows(lead: Record<string, string>) {
  const { data: workflows } = await supabase
    .from("workflows")
    .select("*, template:email_templates(*)")
    .eq("trigger_event", "new_lead")
    .eq("is_active", true);

  if (!workflows?.length) return;

  const { data: smtp } = await supabase.from("smtp_settings").select("*").eq("is_active", true).single();
  if (!smtp) return;

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.username, pass: smtp.password },
  });

  for (const workflow of workflows) {
    if (!workflow.template) continue;

    const delay = (workflow.delay_minutes || 0) * 60 * 1000;
    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    let subject = workflow.template.subject;
    let html = workflow.template.html_body;

    for (const [key, value] of Object.entries(lead)) {
      subject = subject.replace(new RegExp(`{{${key}}}`, "g"), value || "");
      html = html.replace(new RegExp(`{{${key}}}`, "g"), value || "");
    }

    try {
      await transporter.sendMail({
        from: `"${smtp.from_name}" <${smtp.from_email}>`,
        to: lead.email,
        subject,
        html,
      });

      await supabase.from("email_logs").insert({
        lead_id: lead.id,
        template_id: workflow.template.id,
        workflow_id: workflow.id,
        to_email: lead.email,
        subject,
        status: "sent",
        sent_at: new Date().toISOString(),
      });
    } catch (err) {
      await supabase.from("email_logs").insert({
        lead_id: lead.id,
        template_id: workflow.template.id,
        workflow_id: workflow.id,
        to_email: lead.email,
        subject,
        status: "failed",
        error_message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }
}
