import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "@/components/hooks/useAccount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Printer as PrinterIcon } from "lucide-react";
import { toast } from "sonner";
import PrinterForm from "@/components/printers/PrinterForm";
import PrinterCard from "@/components/printers/PrinterCard";

export default function Printers() {
  const [showForm, setShowForm] = useState(false);
  const [editingPrinter, setEditingPrinter] = useState(null);
  const [deletingPrinter, setDeletingPrinter] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const queryClient = useQueryClient();

  const { accountId, currencySymbol, isLoading: accountLoading, shouldCreateAccount, createAccount } = useAccount();

  useEffect(() => {
    if (shouldCreateAccount) {
      createAccount();
    }
  }, [shouldCreateAccount, createAccount]);

  const { data: printers = [], isLoading } = useQuery({
    queryKey: ["printers", accountId],
    queryFn: () => base44.entities.Printer.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", accountId],
    queryFn: () => base44.entities.PrintJob.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  // Calculate total print hours per printer from succeeded/failed projects
  const getPrinterTotalHours = (printerId) => {
    return projects
      .filter((p) => p.printer_id === printerId && (p.status === "succeeded" || p.status === "failed"))
      .reduce((sum, p) => sum + (p.print_time_hours || 0), 0);
  };

  // Calculate total depreciation per printer from succeeded/failed projects
  const getPrinterTotalDepreciation = (printerId) => {
    return projects
      .filter((p) => p.printer_id === printerId && (p.status === "succeeded" || p.status === "failed"))
      .reduce((sum, p) => sum + (p.depreciation_cost || 0), 0);
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Printer.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["printers"] });
      setShowForm(false);
      toast.success("Printer added successfully");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Printer.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["printers"] });
      setShowForm(false);
      setEditingPrinter(null);
      toast.success("Printer updated successfully");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Printer.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["printers"] });
      setDeletingPrinter(null);
      toast.success("Printer deleted successfully");
    },
  });

  const handleSubmit = (data) => {
    if (editingPrinter) {
      updateMutation.mutate({ id: editingPrinter.id, data: { ...data, account_id: accountId } });
    } else {
      createMutation.mutate({ ...data, account_id: accountId });
    }
  };

  const handleEdit = (printer) => {
    setEditingPrinter(printer);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPrinter(null);
  };

  const filteredPrinters = printers.filter(
    (printer) =>
      printer.alias?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      printer.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      printer.model?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Printer Management</h1>
            <p className="text-gray-500 mt-1">
              Manage your 3D printing farm printers
            </p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Printer
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search printers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 max-w-md"
          />
        </div>

        {/* Printers Grid */}
        {isLoading || accountLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 bg-gray-200 animate-pulse rounded-lg"
              />
            ))}
          </div>
        ) : filteredPrinters.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <PrinterIcon className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No printers found
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery
                ? "Try adjusting your search"
                : "Get started by adding your first printer"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowForm(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Printer
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrinters.map((printer) => (
              <PrinterCard
                key={printer.id}
                printer={printer}
                totalPrintHours={getPrinterTotalHours(printer.id)}
                totalDepreciation={getPrinterTotalDepreciation(printer.id)}
                currencySymbol={currencySymbol}
                onEdit={handleEdit}
                onDelete={setDeletingPrinter}
              />
            ))}
          </div>
        )}

        {/* Form Dialog */}
        <PrinterForm
          open={showForm}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          printer={editingPrinter}
          currencySymbol={currencySymbol}
        />

        {/* Delete Confirmation */}
        <AlertDialog
          open={!!deletingPrinter}
          onOpenChange={() => setDeletingPrinter(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Printer</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deletingPrinter?.alias}"? This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate(deletingPrinter.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}