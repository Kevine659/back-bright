import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PaysSchema, updatePaysSchema } from "./schema";

/**
 * Utilitaire pour transformer les BigInt en chaînes de caractères.
 * Indispensable pour éviter l'erreur de sérialisation JSON sur les IDs PostgreSQL (BigInt).
 */
const serializeData = (data: any) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

export async function GET() {
  try {
    const pays = await prisma.bright_consulting_pays.findMany({
      include: {
        // 1. On inclut la table de liaison
        Bright_consulting_visaparpays: {
          include: {
            // 2. On inclut le type de visa (ex: Travail, Étude)
            Bright_consulting_typevisa: true,
            // 3. On inclut les offres d'emploi rattachées à ce visa
            Bright_consulting_offreemploi: true 
          }
        },
        Bright_consulting_promotions: true
      },
      orderBy: { nom_pays: "asc" }
    });

    return NextResponse.json(serializeData(pays));
  } catch (error) {
    console.error("Erreur GET Pays:", error);
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}

// --- POST : Création d'un pays ---
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = PaysSchema.parse(body);

    const newPays = await prisma.bright_consulting_pays.create({ data });
    return NextResponse.json(serializeData(newPays), { status: 201 });
  } catch (error) {
    console.error("Erreur POST Pays:", error);
    return NextResponse.json(
      { error: "Données invalides ou erreur de création" },
      { status: 400 }
    );
  }
}

// --- PATCH : Modification d'un pays ---
export async function PATCH(req: Request) {
  try {
    const { id, ...payload } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    const data = updatePaysSchema.parse(payload);

    const pays = await prisma.bright_consulting_pays.update({
      where: { id: BigInt(id) },
      data,
    });

    return NextResponse.json(serializeData(pays));
  } catch (error) {
    console.error("Erreur PATCH Pays:", error);
    return NextResponse.json(
      { error: "Erreur de mise à jour" },
      { status: 400 }
    );
  }
}

// --- DELETE : Suppression d'un pays ---
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    await prisma.bright_consulting_pays.delete({
      where: { id: BigInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur DELETE Pays:", error);
    return NextResponse.json(
      { error: "Erreur de suppression" },
      { status: 400 }
    );
  }
}
