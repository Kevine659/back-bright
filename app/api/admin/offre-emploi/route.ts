import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createOffreEmploiSchema, updateOffreEmploiSchema } from "./schema";

export async function GET() {
  try {
    const offres = await prisma.bright_consulting_offreemploi.findMany({
      include: { visa_pays: true },
    });
    return NextResponse.json(offres);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la récupération" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createOffreEmploiSchema.parse(body);

    const offre = await prisma.bright_consulting_offreemploi.create({ data });
    return NextResponse.json(offre);
  } catch (error) {
    return NextResponse.json({ error: "Données invalides ou erreur serveur" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, ...payload } = await req.json();
    
    if (!id) {
      return NextResponse.json({ error: "ID requis" }, { status: 400 });
    }

    const data = updateOffreEmploiSchema.parse(payload);

    const offre = await prisma.bright_consulting_offreemploi.update({
      where: { id },
      data,
    });

    return NextResponse.json(offre);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la mise à jour" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    
    if (!id) {
      return NextResponse.json({ error: "ID requis" }, { status: 400 });
    }

    await prisma.bright_consulting_offreemploi.delete({ 
      where: { id } 
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la suppression" }, { status: 400 });
  }
}