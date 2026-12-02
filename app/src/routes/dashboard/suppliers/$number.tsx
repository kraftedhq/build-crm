import { createFileRoute } from "@tanstack/react-router";
import { SupplierDetailsRoute } from "@/features/suppliers/supplier-details";

export const Route = createFileRoute("/dashboard/suppliers/$number")({ component: SupplierDetailsRoute });
