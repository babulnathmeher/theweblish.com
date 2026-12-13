"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

const idSchema = z.string().min(1).max(64);
const statusSchema = z.enum(["NEW", "REVIEWED", "APPROVED", "ARCHIVED"]);

export async function updateCustomerFeedback(formData: FormData) {
  await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  const status = statusSchema.parse(formData.get("status"));
  const internalNote = z.string().trim().max(3000).parse(formData.get("internalNote") ?? "");
  await prisma.customerFeedback.update({
    where: { id },
    data: { status, internalNote: internalNote || null, reviewedAt: status === "NEW" ? null : new Date() },
  });
  revalidatePath("/admin/feedback/");
  revalidatePath(`/admin/feedback/${id}/`);
}
