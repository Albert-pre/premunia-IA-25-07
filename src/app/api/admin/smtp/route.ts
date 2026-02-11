import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data, error } = await supabase.from("smtp_settings").select("*").order("created_at", { ascending: false }).limit(1).single();
    if (error && error.code !== "PGRST116") return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data || null);
  } catch {
    return NextResponse.json(null);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, host, port, username, password, from_email, from_name, secure } = body;

    if (!host || !port || !username || !password || !from_email) {
      return NextResponse.json({ error: "Tous les champs requis" }, { status: 400 });
    }

    if (id) {
      const { data, error } = await supabase
        .from("smtp_settings")
        .update({ host, port, username, password, from_email, from_name: from_name || "Premunia CRM", secure: secure || false, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json(data);
    }

    // Deactivate existing
    await supabase.from("smtp_settings").update({ is_active: false }).eq("is_active", true);

    const { data, error } = await supabase
      .from("smtp_settings")
      .insert({ host, port, username, password, from_email, from_name: from_name || "Premunia CRM", secure: secure || false })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
