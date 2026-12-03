import { createFileRoute } from "@tanstack/react-router";
import { SupplierEditRoute } from "@/features/suppliers/supplier-form";

export const Route = createFileRoute("/dashboard/suppliers/edit/$id")({ component: SupplierEditRoute });
