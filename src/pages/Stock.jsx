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
import { Plus, Search, Package } from "lucide-react";
import { toast } from "sonner";
import StockForm from "@/components/stock/StockForm";
import StockCard from "@/components/stock/StockCard";

export default function Stock() {
  const [showForm, setShowForm] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [deletingStock, setDeletingStock] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefill, setIsRefill] = useState(false);

  const queryClient = useQueryClient();

  const { accountId, currencySymbol, isLoading: accountLoading, shouldCreateAccount, createAccount } = useAccount();

  useEffect(() => {
    if (shouldCreateAccount) {
      createAccount();
    }
  }, [shouldCreateAccount, createAccount]);

  const { data: stockItems = [], isLoading: stockLoading } = useQuery({
    queryKey: ["stock", accountId],
    queryFn: () => base44.entities.MaterialStock.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: materials = [] } = useQuery({
    queryKey: ["materials", accountId],
    queryFn: () => base44.entities.Material.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", accountId],
    queryFn: () => base44.entities.PrintJob.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  // Build a map of stock_id -> projects that used it
  const stockUsageMap = React.useMemo(() => {
    const map = {};
    projects.forEach((project) => {
      if (project.status === "execute" || project.status === "succeeded" || project.status === "failed") {
        project.materials?.forEach((mat) => {
          mat.reserved_from_stock?.forEach((res) => {
            if (!map[res.stock_id]) {
              map[res.stock_id] = [];
            }
            map[res.stock_id].push({
              id: project.id,
              name: project.name,
              amount_grams: res.amount_grams,
            });
          });
        });
      }
    });
    return map;
  }, [projects]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MaterialStock.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      setShowForm(false);
      toast.success("Stock added successfully");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MaterialStock.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      setShowForm(false);
      setEditingStock(null);
      toast.success("Stock updated successfully");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MaterialStock.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      setDeletingStock(null);
      toast.success("Stock deleted successfully");
    },
  });

  const handleSubmit = (data) => {
    const dataWithAccount = { ...data, account_id: accountId };
    if (isRefill) {
      // Refill creates a new stock item
      createMutation.mutate(dataWithAccount);
      setIsRefill(false);
    } else if (editingStock) {
      updateMutation.mutate({ id: editingStock.id, data: dataWithAccount });
    } else {
      createMutation.mutate(dataWithAccount);
    }
  };

  const handleEdit = (stock) => {
    setEditingStock(stock);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingStock(null);
    setIsRefill(false);
  };

  const handleRefill = (stock) => {
    setEditingStock(stock);
    setIsRefill(true);
    setShowForm(true);
  };

  const filteredStock = stockItems.filter((item) =>
    item.material_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate totals
  const totalValue = stockItems.reduce((sum, item) => sum + (item.purchase_price || 0), 0);
  const totalWeight = stockItems.reduce((sum, item) => sum + (item.remaining_grams || 0), 0);
  const formattedTotalValue = `${currencySymbol}${totalValue.toFixed(2)}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Material Stock</h1>
            <p className="text-gray-500 mt-1">
              {stockItems.length} rolls • {totalWeight.toFixed(2)}g total • {formattedTotalValue} value
            </p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Stock
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search stock..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 max-w-md"
          />
        </div>

        {/* Stock Grid */}
        {stockLoading || accountLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredStock.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Package className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No stock found
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery
                ? "Try adjusting your search"
                : "Get started by adding material stock"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowForm(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Stock
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStock.map((item) => (
              <StockCard
                key={item.id}
                stock={item}
                currencySymbol={currencySymbol}
                onEdit={handleEdit}
                onDelete={setDeletingStock}
                onRefill={handleRefill}
                usedInProjects={stockUsageMap[item.id] || []}
              />
            ))}
          </div>
        )}

        {/* Form Dialog */}
        <StockForm
          open={showForm}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          stock={editingStock}
          materials={materials}
          allStock={stockItems}
          isRefill={isRefill}
          currencySymbol={currencySymbol}
        />

        {/* Delete Confirmation */}
        <AlertDialog
          open={!!deletingStock}
          onOpenChange={() => setDeletingStock(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Stock</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this stock entry for "
                {deletingStock?.material_name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate(deletingStock.id)}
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