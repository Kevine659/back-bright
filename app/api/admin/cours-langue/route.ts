import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createCoursLangueSchema, updateCoursLangueSchema } from "./schema";

export async function GET() {
  try {
    const cours = await prisma.bright_consulting_courslangue.findMany({
      include: { 
        Bright_consulting_sectionhoraire: true 
      }
    });

    // CETTE ÉTAPE EST INDISPENSABLE POUR ÉVITER L'ERREUR 500
    const data = JSON.parse(
      JSON.stringify(cours, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      )
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Erreur serveur détaillée:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = createCoursLangueSchema.parse(body);

    const cours = await prisma.bright_consulting_courslangue.create({
      data: validatedData,
    });
    return NextResponse.json(cours);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, ...payload } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    const validatedData = updateCoursLangueSchema.parse(payload);

    const cours = await prisma.bright_consulting_courslangue.update({
      where: { id: BigInt(id) },
      data: validatedData,
    });
    return NextResponse.json(cours);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID requis" }, { status: 400 });

    await prisma.bright_consulting_courslangue.delete({
      where: { id: BigInt(id) },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}