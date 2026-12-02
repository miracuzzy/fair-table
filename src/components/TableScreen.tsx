"use client";
import { use } from "react";
import { PREVIEW_TABLES } from "@/lib/preview";
import { TableView } from "./TableView";

export function TableScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = PREVIEW_TABLES.find((x) => x.id === id) ?? PREVIEW_TABLES[0];
  const you = t.status === "settled" ? t.seats.find((s) => s.side === t.winner) : t.status === "refunded" ? t.seats[0] : undefined;
  return <TableView t={t} you={you} />;
}
