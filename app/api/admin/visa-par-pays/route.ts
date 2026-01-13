import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { visaParPaysCreateSchema, visaParPaysUpdateSchema } from "./schema";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

/**
 * Utilitaire pour transformer les BigInt en chaînes de caractères.
 * Indispensable pour éviter l'erreur de sérialisation JSON.
 */
const serializeData = (data: any) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

// --- GET : Lecture de tous les visas par pays (Public) ---
export async function GET() {
  try {
    const records = await prisma.bright_consulting_visaparpays.findMany({
      include: {
        Bright_consulting_pays: true,
        Bright_consulting_typevisa: true,
      },
      orderBy: {
        Bright_consulting_pays: { nom_pays: "asc" },
      },
    });

    return NextResponse.json(serializeData(records));
  } catch (error) {
    console.error("Erreur GET VisaParPays:", error);
    return NextResponse.json({ error: "Erreur de récupération" }, { status: 500 });
  }
}

// --- POST : Création d'un lien visa/pays (Sans permission) ---
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = visaParPaysCreateSchema.parse(body);

    const record = await prisma.bright_consulting_visaparpays.create({
      data,
    });

    return NextResponse.json(serializeData(record), { status: 201 });
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "Ce visa existe déjà pour ce pays (doublon)." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Erreur lors de la création" }, { status: 500 });
  }
}

// --- PATCH : Mise à jour d'un lien (Sans permission) ---
export async function PATCH(req: Request) {
  try {
    const { id, ...payload } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    const data = visaParPaysUpdateSchema.parse(payload);

    const record = await prisma.bright_consulting_visaparpays.update({
      where: { id: BigInt(id) }, // Conversion importante pour Windows/PostgreSQL
      data,
    });

    return NextResponse.json(serializeData(record));
  } catch (e: unknown) {
    if (e instanceof PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "La mise à jour créerait un doublon pays / visa." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Erreur de mise à jour" }, { status: 500 });
  }
}

// --- DELETE : Suppression d'un lien (Sans permission) ---
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    await prisma.bright_consulting_visaparpays.delete({
      where: { id: BigInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur DELETE:", error);
    return NextResponse.json({ error: "Erreur de suppression" }, { status: 500 });
  }
}