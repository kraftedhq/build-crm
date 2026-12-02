import { createFileRoute } from "@tanstack/react-router";
import { SupplierForm } from "@/features/suppliers/supplier-form";

export const Route = createFileRoute("/dashboard/suppliers/create")({ component: SupplierForm });
