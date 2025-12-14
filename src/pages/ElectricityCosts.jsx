import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "@/components/hooks/useAccount";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Plus, Zap, TrendingUp, Calendar } from "lucide-react";
import { toast } from "sonner";
import { format, parseISO, isAfter, isBefore, isEqual } from "date-fns";
import ElectricityPriceForm from "@/components/electricity/ElectricityPriceForm";
import ElectricityPriceChart from "@/components/electricity/ElectricityPriceChart";
import ElectricityPriceHistory from "@/components/electricity/ElectricityPriceHistory";

export default function ElectricityCosts() {
  const [showForm, setShowForm] = useState(false);
  const [deletingPrice, setDeletingPrice] = useState(null);

  const queryClient = useQueryClient();

  const { accountId, currencySymbol, isLoading: accountLoading, shouldCreateAccount, createAccount } = useAccount();

  useEffect(() => {
    if (shouldCreateAccount) {
      createAccount();
    }
  }, [shouldCreateAccount, createAccount]);

  const { data: prices = [], isLoading } = useQuery({
    queryKey: ["electricity-prices", accountId],
    queryFn: () => base44.entities.ElectricityPrice.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ElectricityPrice.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["electricity-prices"] });
      setShowForm(false);
      toast.success("Electricity price added");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ElectricityPrice.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["electricity-prices"] });
      setDeletingPrice(null);
      toast.success("Price entry deleted");
    },
  });

  // Get current price (most recent effective date that is not in the future)
  const getCurrentPrice = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const validPrices = prices.filter((p) => {
      const effectiveDate = parseISO(p.effective_date);
      return isBefore(effectiveDate, today) || isEqual(effectiveDate, today);
    });

    if (validPrices.length === 0) return null;

    return validPrices.reduce((latest, price) => {
      const latestDate = parseISO(latest.effective_date);
      const priceDate = parseISO(price.effective_date);
      return isAfter(priceDate, latestDate) ? price : latest;
    });
  };

  const currentPrice = getCurrentPrice();

  // Calculate stats
  const getStats = () => {
    if (prices.length === 0) return { avg: 0, min: 0, max: 0 };
    const values = prices.map((p) => p.price_per_kwh);
    return {
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
    };
  };

  const stats = getStats();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Electricity Costs</h1>
            <p className="text-gray-500 mt-1">
              Manage electricity pricing for cost calculations
            </p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Price
          </Button>
        </div>

        {/* Current Price Card */}
        <Card className="mb-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Current Electricity Price</p>
                {currentPrice ? (
                  <>
                    <p className="text-4xl font-bold">
                      {currencySymbol}{currentPrice.price_per_kwh?.toFixed(4)}
                      <span className="text-lg font-normal text-blue-200">/kWh</span>
                    </p>
                    <p className="text-blue-200 text-sm mt-2 flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Effective since {format(parseISO(currentPrice.effective_date), "MMM d, yyyy")}
                    </p>
                  </>
                ) : (
                  <p className="text-2xl font-semibold">No price set</p>
                )}
              </div>
              <div className="p-4 bg-white/20 rounded-full">
                <Zap className="h-10 w-10" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        {prices.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Price</p>
                  <p className="font-semibold">{currencySymbol}{stats.avg.toFixed(4)}/kWh</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Zap className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Lowest Price</p>
                  <p className="font-semibold">{currencySymbol}{stats.min.toFixed(4)}/kWh</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-lg">
                  <Zap className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Highest Price</p>
                  <p className="font-semibold">{currencySymbol}{stats.max.toFixed(4)}/kWh</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Price History Chart */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Price History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-64 bg-gray-100 animate-pulse rounded-lg" />
            ) : (
              <ElectricityPriceChart prices={prices} currencySymbol={currencySymbol} />
            )}
          </CardContent>
        </Card>

        {/* Price History Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Price Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-48 bg-gray-100 animate-pulse rounded-lg" />
            ) : (
              <ElectricityPriceHistory
                prices={prices}
                currentPrice={currentPrice}
                currencySymbol={currencySymbol}
                onDelete={setDeletingPrice}
              />
            )}
          </CardContent>
        </Card>

        {/* Form Dialog */}
        <ElectricityPriceForm
          open={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={(data) => createMutation.mutate({ ...data, account_id: accountId })}
          currencySymbol={currencySymbol}
        />

        {/* Delete Confirmation */}
        <AlertDialog
          open={!!deletingPrice}
          onOpenChange={() => setDeletingPrice(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Price Entry</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this price entry from{" "}
                {deletingPrice &&
                  format(parseISO(deletingPrice.effective_date), "MMM d, yyyy")}
                ? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate(deletingPrice.id)}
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