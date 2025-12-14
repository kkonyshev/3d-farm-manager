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
import { Plus, Search, FolderOpen, ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import ProjectForm from "@/components/projects/ProjectForm";
import ProjectCard from "@/components/projects/ProjectCard";
import CompletionForm from "@/components/projects/CompletionForm";

const calculateProjectCosts = (project, printer, materials, stockItems, currentElectricityPrice) => {
  // Depreciation cost: (purchase_price / lifespan_hours) * print_time
  const depreciationCost = printer?.purchase_price && printer?.estimated_lifespan_hours
    ? (printer.purchase_price / printer.estimated_lifespan_hours) * project.print_time_hours
    : 0;

  // Electricity cost breakdown
  // electricity (print) = price/kWh * hours * ((print watts + bed watts) / 1000)
  // electricity (heating) = price/kWh * hours * (chamber watts / 1000) if heating required
  const pricePerKwh = currentElectricityPrice?.price_per_kwh || 0;
  const printPower = (printer?.power_consumption_print || 0) + (printer?.power_consumption_heating_bed || 0);
  const chamberPower = project.requires_heating ? (printer?.power_consumption_heating_chamber || 0) : 0;
  
  const printElectricityCost = pricePerKwh * project.print_time_hours * (printPower / 1000);
  const heatingElectricityCost = pricePerKwh * project.print_time_hours * (chamberPower / 1000);
  const electricityCost = printElectricityCost + heatingElectricityCost;

  // Material cost with waste margin and stock check
  let materialCost = 0;
  const materialCostsBreakdown = [];
  const materialShortages = [];
  if (project.materials?.length > 0) {
    project.materials.forEach((mat) => {
      const material = materials.find((m) => m.id === mat.material_id);
      const wasteMargin = (material?.waste_margin_percent ?? 10) / 100;
      const usageWithWaste = mat.usage_grams * (1 + wasteMargin);
      
      // Find stock for this material to get price per gram
      const stockForMaterial = stockItems.filter((s) => s.material_id === mat.material_id);
      const availableStock = stockItems
        .filter((s) => s.material_id === mat.material_id && s.status !== "empty")
        .reduce((sum, s) => sum + s.remaining_grams, 0);

      // Check for shortage
      if (availableStock < usageWithWaste) {
        materialShortages.push({
          name: mat.material_name,
          estimated: Math.round(mat.usage_grams * 10) / 10,
          required: Math.round(usageWithWaste * 10) / 10,
          available: Math.round(availableStock * 10) / 10,
        });
      }

      if (stockForMaterial.length > 0) {
        // Use average price per gram from all stock
        const totalWeight = stockForMaterial.reduce((sum, s) => sum + s.weight_grams, 0);
        const totalPrice = stockForMaterial.reduce((sum, s) => sum + s.purchase_price, 0);
        const avgPricePerGram = totalWeight > 0 ? totalPrice / totalWeight : 0;
        const matCost = usageWithWaste * avgPricePerGram;
        materialCost += matCost;
        materialCostsBreakdown.push({
          name: mat.material_name,
          cost: Math.round(matCost * 100) / 100,
        });
      }
    });
  }

  const totalCost = depreciationCost + electricityCost + materialCost;

  return {
    depreciation_cost: Math.round(depreciationCost * 100) / 100,
    electricity_cost: Math.round(electricityCost * 100) / 100,
    electricity_cost_print: Math.round(printElectricityCost * 100) / 100,
    electricity_cost_heating: Math.round(heatingElectricityCost * 100) / 100,
    material_cost: Math.round(materialCost * 100) / 100,
    material_costs_breakdown: materialCostsBreakdown,
    material_shortages: materialShortages,
    total_cost: Math.round(totalCost * 100) / 100,
  };
};

export default function Projects() {
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [copyingProject, setCopyingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [completingProject, setCompletingProject] = useState(null);
  const [completionType, setCompletionType] = useState("succeeded");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("status");

  const queryClient = useQueryClient();

  const { account, accountId, currencySymbol, isLoading: accountLoading, shouldCreateAccount, createAccount } = useAccount();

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

  const { data: printers = [] } = useQuery({
    queryKey: ["printers", accountId],
    queryFn: () => base44.entities.Printer.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: materials = [] } = useQuery({
    queryKey: ["materials", accountId],
    queryFn: () => base44.entities.Material.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: stockItems = [] } = useQuery({
    queryKey: ["stock", accountId],
    queryFn: () => base44.entities.MaterialStock.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const { data: electricityPrices = [] } = useQuery({
    queryKey: ["electricity", accountId],
    queryFn: () => base44.entities.ElectricityPrice.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  // Get current electricity price
  const currentElectricityPrice = electricityPrices
    .filter((p) => new Date(p.effective_date) <= new Date())
    .sort((a, b) => new Date(b.effective_date) - new Date(a.effective_date))[0];

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PrintJob.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setShowForm(false);
      toast.success("Project created successfully");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PrintJob.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setShowForm(false);
      setEditingProject(null);
      toast.success("Project updated successfully");
    },
  });

  const handleDeleteProject = async (project) => {
    // If project is in execute status, release reserved materials and reset printer
    if (project.status === "execute") {
      const printer = printers.find((p) => p.id === project.printer_id);
      if (printer) {
        await base44.entities.Printer.update(printer.id, { ...printer, status: "idle" });
      }

      // Restore reserved materials back to stock
      for (const mat of project.materials || []) {
        for (const stockRes of mat.reserved_from_stock || []) {
          const stock = stockItems.find((s) => s.id === stockRes.stock_id);
          if (stock) {
            const newRemaining = stock.remaining_grams + stockRes.amount_grams;
            await base44.entities.MaterialStock.update(stock.id, {
              ...stock,
              remaining_grams: newRemaining,
              status: newRemaining > 0 ? "in_stock" : "empty",
            });
          }
        }
      }
    }

    await base44.entities.PrintJob.delete(project.id);
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["printers"] });
    queryClient.invalidateQueries({ queryKey: ["stock"] });
    setDeletingProject(null);
    toast.success("Project deleted successfully");
  };

  const handleMoveToEstimation = (project) => {
    const printer = printers.find((p) => p.id === project.printer_id);
    const costs = calculateProjectCosts(project, printer, materials, stockItems, currentElectricityPrice);
    
    updateMutation.mutate({
      id: project.id,
      data: {
        ...project,
        status: "estimation",
        ...costs,
      },
    });
  };

  const handleMoveToExecute = async (project) => {
    const printer = printers.find((p) => p.id === project.printer_id);
    
    // Check printer is idle
    if (printer?.status !== "idle") {
      toast.error(`Printer "${printer?.alias}" is not idle (current: ${printer?.status})`);
      return;
    }

    // Check material availability
    const materialShortages = [];
    const reservations = [];

    for (const mat of project.materials || []) {
      const material = materials.find((m) => m.id === mat.material_id);
      const wasteMargin = (material?.waste_margin_percent ?? 10) / 100;
      const requiredAmount = mat.usage_grams * (1 + wasteMargin);

      // Get available stock for this material
      const availableStock = stockItems
        .filter((s) => s.material_id === mat.material_id && s.status !== "empty")
        .sort((a, b) => b.remaining_grams - a.remaining_grams);

      const totalAvailable = availableStock.reduce((sum, s) => sum + s.remaining_grams, 0);

      if (totalAvailable < requiredAmount) {
        materialShortages.push({
          name: mat.material_name,
          required: requiredAmount.toFixed(1),
          available: totalAvailable.toFixed(1),
        });
      } else {
        // Plan reservations from stock
        let remaining = requiredAmount;
        const stockReservations = [];
        
        for (const stock of availableStock) {
          if (remaining <= 0) break;
          const take = Math.min(remaining, stock.remaining_grams);
          stockReservations.push({ stock_id: stock.id, amount_grams: take });
          remaining -= take;
        }
        
        reservations.push({
          material_id: mat.material_id,
          material_name: mat.material_name,
          usage_grams: mat.usage_grams,
          reserved_from_stock: stockReservations,
        });
      }
    }

    if (materialShortages.length > 0) {
      const shortageMsg = materialShortages
        .map((s) => `${s.name}: need ${s.required}g, have ${s.available}g`)
        .join("\n");
      toast.error(`Insufficient materials:\n${shortageMsg}`);
      return;
    }

    // Update printer to printing status
    await base44.entities.Printer.update(printer.id, { ...printer, status: "printing" });

    // Reserve materials from stock
    for (const res of reservations) {
      for (const stockRes of res.reserved_from_stock) {
        const stock = stockItems.find((s) => s.id === stockRes.stock_id);
        if (stock) {
          const newRemaining = stock.remaining_grams - stockRes.amount_grams;
          await base44.entities.MaterialStock.update(stock.id, {
            ...stock,
            remaining_grams: newRemaining,
            status: newRemaining < 1 ? "empty" : "in_use",
          });
        }
      }
    }

    // Update project
    updateMutation.mutate({
      id: project.id,
      data: {
        ...project,
        status: "execute",
        materials: reservations,
      },
    });

    queryClient.invalidateQueries({ queryKey: ["printers"] });
    queryClient.invalidateQueries({ queryKey: ["stock"] });
  };

  const handleOpenCompletion = (project, type) => {
    setCompletingProject(project);
    setCompletionType(type);
  };

  const handleCompleteProject = async (actualData) => {
    const project = completingProject;
    const printer = printers.find((p) => p.id === project.printer_id);

    // Set printer back to idle
    if (printer) {
      await base44.entities.Printer.update(printer.id, { ...printer, status: "idle" });
    }

    // Release reserved materials (set stock status back to in_stock if not empty)
    for (const mat of project.materials || []) {
      for (const stockRes of mat.reserved_from_stock || []) {
        const stock = stockItems.find((s) => s.id === stockRes.stock_id);
        if (stock && stock.status !== "empty") {
          await base44.entities.MaterialStock.update(stock.id, {
            ...stock,
            status: stock.remaining_grams >= 1 ? "in_stock" : "empty",
          });
        }
      }
    }

    // Update project status with actual data
    updateMutation.mutate({
      id: project.id,
      data: {
        ...project,
        status: completionType,
        actual_print_time_hours: actualData.actual_print_time_hours,
        actual_materials: actualData.actual_materials,
      },
    });

    setCompletingProject(null);
    queryClient.invalidateQueries({ queryKey: ["printers"] });
    queryClient.invalidateQueries({ queryKey: ["stock"] });
    toast.success(`Project marked as ${completionType}`);
  };

  const handleSubmit = (data) => {
    const dataWithAccount = { ...data, account_id: accountId };
    if (copyingProject) {
      createMutation.mutate(dataWithAccount);
    } else if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data: dataWithAccount });
    } else {
      createMutation.mutate(dataWithAccount);
    }
  };

  const handleEdit = (project) => {
    setCopyingProject(null);
    setEditingProject(project);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProject(null);
    setCopyingProject(null);
  };

  const handleCopy = (project) => {
    setEditingProject(null);
    setCopyingProject({
      ...project,
      name: `${project.name} (Copy)`,
    });
    setShowForm(true);
  };

  // Enrich projects with calculated costs for display (for projects in estimation+ status)
  const enrichedProjects = projects.map((project) => {
    if (project.status !== "draft" && !project.material_costs_breakdown) {
      const printer = printers.find((p) => p.id === project.printer_id);
      const costs = calculateProjectCosts(project, printer, materials, stockItems, currentElectricityPrice);
      return { ...project, ...costs };
    }
    // For estimation status, always recalculate shortages
    if (project.status === "estimation") {
      const printer = printers.find((p) => p.id === project.printer_id);
      const costs = calculateProjectCosts(project, printer, materials, stockItems, currentElectricityPrice);
      return { ...project, material_costs_breakdown: costs.material_costs_breakdown, material_shortages: costs.material_shortages };
    }
    return project;
  });

  const statusOrder = { execute: 0, estimation: 1, draft: 2, succeeded: 3, failed: 4 };

  const filteredProjects = enrichedProjects
    .filter((project) =>
      project.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.printer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "status") {
        return (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99);
      }
      return 0; // default order
    });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">3D Projects</h1>
            <p className="text-gray-500 mt-1">{projects.length} projects</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Project
          </Button>
        </div>

        {/* Search & Sort */}
                  <div className="flex gap-4 mb-6 flex-wrap">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-40">
                        <ArrowUpDown className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="created">Default</SelectItem>
                        <SelectItem value="status">By Status</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

        {/* Projects Grid */}
        {isLoading || accountLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FolderOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No projects found
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery
                ? "Try adjusting your search"
                : "Get started by creating a new project"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowForm(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => {
              const printer = printers.find((p) => p.id === project.printer_id);
              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  printerStatus={printer?.status}
                  currencySymbol={currencySymbol}
                  onEdit={handleEdit}
                  onDelete={setDeletingProject}
                  onMoveToEstimation={handleMoveToEstimation}
                  onMoveToDraft={(project) => updateMutation.mutate({ id: project.id, data: { ...project, status: "draft" } })}
                  onMoveToExecute={handleMoveToExecute}
                  onMoveToSucceeded={(p) => handleOpenCompletion(p, "succeeded")}
                  onMoveToFailed={(p) => handleOpenCompletion(p, "failed")}
                  onCopy={handleCopy}
                />
              );
            })}
          </div>
        )}

        {/* Form Dialog */}
        <ProjectForm
          open={showForm}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          project={editingProject || copyingProject}
          printers={printers}
          materials={materials}
          isCopy={!!copyingProject}
        />

        {/* Completion Form */}
        <CompletionForm
          open={!!completingProject}
          onClose={() => setCompletingProject(null)}
          onSubmit={handleCompleteProject}
          project={completingProject}
          type={completionType}
        />

        {/* Delete Confirmation */}
        <AlertDialog
          open={!!deletingProject}
          onOpenChange={() => setDeletingProject(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Project</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deletingProject?.name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDeleteProject(deletingProject)}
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