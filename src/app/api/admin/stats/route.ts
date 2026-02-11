import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const [
      { count: totalLeads },
      { count: newLeads },
      { count: contactedLeads },
      { count: qualifiedLeads },
      { count: convertedLeads },
      { count: lostLeads },
      { count: totalUsers },
      { count: totalEmails },
      { count: sentEmails },
      { count: failedEmails },
    ] = await Promise.all([
      supabase.from("leads").select("*", { count: "exact", head: true }),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "contacted"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "qualified"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "converted"),
      supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "lost"),
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase.from("email_logs").select("*", { count: "exact", head: true }),
      supabase.from("email_logs").select("*", { count: "exact", head: true }).eq("status", "sent"),
      supabase.from("email_logs").select("*", { count: "exact", head: true }).eq("status", "failed"),
    ]);

    const { data: recentLeads } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    return NextResponse.json({
      leads: { total: totalLeads || 0, new: newLeads || 0, contacted: contactedLeads || 0, qualified: qualifiedLeads || 0, converted: convertedLeads || 0, lost: lostLeads || 0 },
      users: totalUsers || 0,
      emails: { total: totalEmails || 0, sent: sentEmails || 0, failed: failedEmails || 0 },
      recentLeads: recentLeads || [],
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
