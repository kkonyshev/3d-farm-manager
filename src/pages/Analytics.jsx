import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useAccount } from "@/components/hooks/useAccount";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Zap, Banknote, Printer, Clock, CheckCircle, XCircle } from "lucide-react";

export default function Analytics() {
  const { accountId, currencySymbol, isLoading: accountLoading, shouldCreateAccount, createAccount } = useAccount();

  useEffect(() => {
    if (shouldCreateAccount) {
      createAccount();
    }
  }, [shouldCreateAccount, createAccount]);

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects", accountId],
    queryFn: () => base44.entities.PrintJob.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  // Filter only completed projects (succeeded or failed)
  const completedProjects = projects.filter(
    (p) => p.status === "succeeded" || p.status === "failed"
  );

  const succeededProjects = projects.filter((p) => p.status === "succeeded");
  const failedProjects = projects.filter((p) => p.status === "failed");

  // Calculate totals
  const totalMaterialsUsed = completedProjects.reduce((sum, p) => {
    const projectMaterials = p.materials?.reduce((m, mat) => m + (mat.usage_grams || 0), 0) || 0;
    return sum + projectMaterials;
  }, 0);

  // Materials breakdown by type
  const materialsByType = {};
  completedProjects.forEach((p) => {
    p.materials?.forEach((mat) => {
      const name = mat.material_name || "Unknown";
      if (!materialsByType[name]) {
        materialsByType[name] = 0;
      }
      materialsByType[name] += mat.usage_grams || 0;
    });
  });

  // Depreciation breakdown by printer
  const depreciationByPrinter = {};
  completedProjects.forEach((p) => {
    const name = p.printer_name || "Unknown";
    if (!depreciationByPrinter[name]) {
      depreciationByPrinter[name] = 0;
    }
    depreciationByPrinter[name] += p.depreciation_cost || 0;
  });

  // Material cost breakdown by type
  const materialCostByType = {};
  completedProjects.forEach((p) => {
    // Use stored breakdown if available
    if (p.material_costs_breakdown?.length > 0) {
      p.material_costs_breakdown.forEach((mat) => {
        const name = mat.name || "Unknown";
        if (!materialCostByType[name]) {
          materialCostByType[name] = 0;
        }
        materialCostByType[name] += mat.cost || 0;
      });
    } else if (p.materials?.length > 0 && p.material_cost > 0) {
      // Fallback: distribute total material cost proportionally by usage
      const totalUsage = p.materials.reduce((sum, m) => sum + (m.usage_grams || 0), 0);
      if (totalUsage > 0) {
        p.materials.forEach((mat) => {
          const name = mat.material_name || "Unknown";
          const proportion = (mat.usage_grams || 0) / totalUsage;
          const cost = p.material_cost * proportion;
          if (!materialCostByType[name]) {
            materialCostByType[name] = 0;
          }
          materialCostByType[name] += cost;
        });
      }
    }
  });

  const totalPrintHours = completedProjects.reduce(
    (sum, p) => sum + (p.print_time_hours || 0),
    0
  );

  const totalElectricityCost = completedProjects.reduce(
    (sum, p) => sum + (p.electricity_cost || 0),
    0
  );

  const totalElectricityPrint = completedProjects.reduce(
    (sum, p) => sum + (p.electricity_cost_print || 0),
    0
  );

  const totalElectricityHeating = completedProjects.reduce(
    (sum, p) => sum + (p.electricity_cost_heating || 0),
    0
  );

  const totalDepreciationCost = completedProjects.reduce(
    (sum, p) => sum + (p.depreciation_cost || 0),
    0
  );

  const totalMaterialCost = completedProjects.reduce(
    (sum, p) => sum + (p.material_cost || 0),
    0
  );

  const totalCost = completedProjects.reduce(
    (sum, p) => sum + (p.total_cost || 0),
    0
  );

  const succeededTotalCost = succeededProjects.reduce(
    (sum, p) => sum + (p.total_cost || 0),
    0
  );

  const failedTotalCost = failedProjects.reduce(
    (sum, p) => sum + (p.total_cost || 0),
    0
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">
            Summary of {completedProjects.length} completed projects
          </p>
        </div>

        {/* Project Status Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Printer className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Completed</p>
                  <p className="text-2xl font-bold">{completedProjects.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Succeeded</p>
                  <p className="text-2xl font-bold">{succeededProjects.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-lg">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Failed</p>
                  <p className="text-2xl font-bold">{failedProjects.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-indigo-600" />
                Materials Used
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalMaterialsUsed.toFixed(0)}g</p>
              <p className="text-sm text-gray-500 mt-1 mb-3">
                {(totalMaterialsUsed / 1000).toFixed(2)} kg total
              </p>
              {Object.keys(materialsByType).length > 0 && (
                <div className="border-t pt-3 space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase">By Material</p>
                  {Object.entries(materialsByType)
                    .sort((a, b) => b[1] - a[1])
                    .map(([name, grams]) => (
                      <div key={name} className="flex justify-between text-sm">
                        <span className="text-gray-600 truncate max-w-[180px]">{name}</span>
                        <span className="font-medium">{grams.toFixed(0)}g</span>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Total Print Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalPrintHours}h</p>
              <p className="text-sm text-gray-500 mt-1">
                {(totalPrintHours / 24).toFixed(1)} days of printing
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Cost Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-green-600" />
              Cost Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Depreciation */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Depreciation</p>
                <p className="text-2xl font-bold">{currencySymbol}{totalDepreciationCost.toFixed(2)}</p>
                {Object.keys(depreciationByPrinter).length > 0 && (
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    {Object.entries(depreciationByPrinter)
                      .sort((a, b) => b[1] - a[1])
                      .map(([name, cost]) => (
                        <div key={name} className="flex justify-between">
                          <span className="truncate max-w-[100px]">{name.split(" (")[0]}</span>
                          <span>{currencySymbol}{cost.toFixed(2)}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Electricity */}
              <div className="p-4 bg-amber-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Electricity</p>
                <p className="text-2xl font-bold">{currencySymbol}{totalElectricityCost.toFixed(2)}</p>
                <div className="mt-2 text-xs text-gray-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Print/Bed:</span>
                    <span>{currencySymbol}{totalElectricityPrint.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Chamber Heat:</span>
                    <span>{currencySymbol}{totalElectricityHeating.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Materials */}
              <div className="p-4 bg-indigo-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Materials</p>
                <p className="text-2xl font-bold">{currencySymbol}{totalMaterialCost.toFixed(2)}</p>
                {Object.keys(materialCostByType).length > 0 && (
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    {Object.entries(materialCostByType)
                      .sort((a, b) => b[1] - a[1])
                      .map(([name, cost]) => (
                        <div key={name} className="flex justify-between">
                          <span className="truncate max-w-[100px]">{name}</span>
                          <span>{currencySymbol}{cost.toFixed(2)}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="p-4 bg-green-100 rounded-lg">
                <p className="text-sm text-green-700 mb-1 font-medium">Total Cost</p>
                <p className="text-2xl font-bold text-green-800">{currencySymbol}{totalCost.toFixed(2)}</p>
                <div className="mt-2 text-xs text-gray-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Succeeded:</span>
                    <span className="text-green-700">{currencySymbol}{succeededTotalCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Failed:</span>
                    <span className="text-red-600">{currencySymbol}{failedTotalCost.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average per Project */}
        {completedProjects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Average per Project</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Avg. Materials</p>
                  <p className="font-semibold">{(totalMaterialsUsed / completedProjects.length).toFixed(0)}g</p>
                </div>
                <div>
                  <p className="text-gray-500">Avg. Print Time</p>
                  <p className="font-semibold">{(totalPrintHours / completedProjects.length).toFixed(1)}h</p>
                </div>
                <div>
                  <p className="text-gray-500">Avg. Cost</p>
                  <p className="font-semibold">{currencySymbol}{(totalCost / completedProjects.length).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Success Rate</p>
                  <p className="font-semibold">
                    {((succeededProjects.length / completedProjects.length) * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}