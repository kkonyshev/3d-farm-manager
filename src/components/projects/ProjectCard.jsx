import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Pencil, Trash2, Printer, Clock, Flame, Package, Calculator, Banknote, Play, CheckCircle, XCircle, Copy, AlertTriangle, Ban } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const statusColors = {
  draft: "bg-gray-100 text-gray-800",
  estimation: "bg-purple-100 text-purple-800",
  execute: "bg-blue-100 text-blue-800",
  succeeded: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

export default function ProjectCard({ project, onEdit, onDelete, onMoveToEstimation, onMoveToDraft, onMoveToExecute, onMoveToSucceeded, onMoveToFailed, onCopy, printerStatus, currencySymbol = "$" }) {
  const totalMaterialUsage = project.materials?.reduce(
    (sum, m) => sum + (m.usage_grams || 0),
    0
  ) || 0;

  const actualTotalUsage = project.actual_materials?.reduce(
    (sum, m) => sum + (m.usage_grams || 0),
    0
  ) || 0;

  const isCompleted = project.status === "succeeded" || project.status === "failed";
  const hasActuals = isCompleted && (project.actual_print_time_hours || project.actual_materials?.length > 0);

  // Check execution blockers
  const executionBlockers = [];
  if (project.status === "estimation") {
    if (printerStatus && printerStatus !== "idle") {
      executionBlockers.push(`Printer is ${printerStatus}`);
    }
    if (project.material_shortages?.length > 0) {
      executionBlockers.push("Insufficient materials");
    }
  }
  const canExecute = executionBlockers.length === 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-lg">{project.name}</h3>
            <Badge className={statusColors[project.status] || statusColors.draft}>
              {project.status}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {project.status === "draft" && (
                <DropdownMenuItem onClick={() => onMoveToEstimation(project)}>
                  <Calculator className="h-4 w-4 mr-2" />
                  Move to Estimation
                </DropdownMenuItem>
              )}
              {project.status === "estimation" && (
                <>
                  <DropdownMenuItem onClick={() => onMoveToDraft(project)}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Move to Draft
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => canExecute && onMoveToExecute(project)}
                    disabled={!canExecute}
                    className={!canExecute ? "opacity-50 cursor-not-allowed" : ""}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Move to Execute
                  </DropdownMenuItem>
                </>
              )}
              {project.status === "execute" && (
                <>
                  <DropdownMenuItem onClick={() => onMoveToSucceeded(project)}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Succeeded
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onMoveToFailed(project)}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Mark as Failed
                  </DropdownMenuItem>
                </>
              )}
              {project.status === "draft" && (
                <DropdownMenuItem onClick={() => onEdit(project)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onCopy(project)}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Project
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(project)}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Printer */}
        <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
          <Printer className="h-4 w-4" />
          <span>{project.printer_name || "No printer selected"}</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className={`flex items-center gap-2 p-2 rounded-lg ${hasActuals && project.actual_print_time_hours !== project.print_time_hours ? "bg-amber-50" : "bg-gray-50"}`}>
            <Clock className={`h-4 w-4 ${hasActuals && project.actual_print_time_hours !== project.print_time_hours ? "text-amber-500" : "text-blue-500"}`} />
            <div>
              <p className="text-xs text-gray-500">{hasActuals ? "Est. / Actual" : "Print Time"}</p>
              <p className="font-semibold text-sm">
                {hasActuals ? (
                  <span className={project.actual_print_time_hours !== project.print_time_hours ? "text-amber-700" : ""}>
                    {project.print_time_hours}h / {project.actual_print_time_hours}h
                    {project.actual_print_time_hours !== project.print_time_hours && (
                      <span className="text-xs ml-1">
                        ({project.actual_print_time_hours > project.print_time_hours ? "+" : ""}{((project.actual_print_time_hours - project.print_time_hours) / project.print_time_hours * 100).toFixed(0)}%)
                      </span>
                    )}
                  </span>
                ) : (
                  <>{project.print_time_hours}h</>
                )}
              </p>
            </div>
          </div>
          <div className={`flex items-center gap-2 p-2 rounded-lg ${hasActuals && actualTotalUsage !== totalMaterialUsage ? "bg-amber-50" : "bg-gray-50"}`}>
                          <Package className={`h-4 w-4 ${hasActuals && actualTotalUsage !== totalMaterialUsage ? "text-amber-500" : "text-indigo-500"}`} />
                          <div>
                            <p className="text-xs text-gray-500">{hasActuals ? "Est. / Actual" : "Materials"}</p>
                            <p className="font-semibold text-sm">
                              {hasActuals ? (
                                <span className={actualTotalUsage !== totalMaterialUsage ? "text-amber-700" : ""}>
                                  {totalMaterialUsage}g / {actualTotalUsage}g
                                  {actualTotalUsage !== totalMaterialUsage && (
                                    <span className="text-xs ml-1">
                                      ({actualTotalUsage > totalMaterialUsage ? "+" : ""}{((actualTotalUsage - totalMaterialUsage) / totalMaterialUsage * 100).toFixed(0)}%)
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <>{totalMaterialUsage}g</>
                              )}
                            </p>
                          </div>
                        </div>
        </div>

        {/* Materials List */}
                  {project.materials?.length > 0 && (
                    <div className="space-y-1 mb-3">
                      {project.materials.map((mat, idx) => {
                        const actualMat = hasActuals ? project.actual_materials?.find(a => a.material_id === mat.material_id) : null;
                        const actualUsage = actualMat?.usage_grams;
                        const hasDiff = hasActuals && actualUsage !== undefined && actualUsage !== mat.usage_grams;
                        return (
                          <div key={idx} className={`flex justify-between text-xs ${hasDiff ? "text-amber-700" : "text-gray-600"}`}>
                            <span className="truncate">{mat.material_name}</span>
                            <span className="font-medium">
                              {hasActuals && actualUsage !== undefined ? (
                                <>
                                  {mat.usage_grams}g → {actualUsage}g
                                  {hasDiff && (
                                    <span className="ml-1">
                                      ({actualUsage > mat.usage_grams ? "+" : ""}{((actualUsage - mat.usage_grams) / mat.usage_grams * 100).toFixed(0)}%)
                                    </span>
                                  )}
                                </>
                              ) : (
                                <>{mat.usage_grams}g</>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

        {/* Heating Badge */}
        {project.requires_heating && (
          <div className="flex items-center gap-2 text-orange-600 mb-3">
            <Flame className="h-4 w-4" />
            <span className="text-sm">Chamber Heating Required</span>
          </div>
        )}

        {/* Execution Blockers Warning */}
        {project.status === "estimation" && executionBlockers.length > 0 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-2 mb-3">
            <div className="flex items-center gap-2">
              <Ban className="h-4 w-4 text-red-600" />
              <span className="text-sm font-semibold text-red-800">Cannot Execute</span>
            </div>
            <div className="space-y-1 text-xs text-red-700">
              {executionBlockers.map((blocker, idx) => (
                <div key={idx}>• {blocker}</div>
              ))}
            </div>
            {project.material_shortages?.length > 0 && (
              <div className="space-y-1 text-xs pt-1 border-t border-red-200">
                {project.material_shortages.map((shortage, idx) => (
                  <div key={idx} className="flex justify-between text-red-700">
                    <span className="truncate max-w-[120px]">{shortage.name}</span>
                    <span>{shortage.estimated}g +waste = {shortage.required}g / have {shortage.available}g</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Cost Breakdown (shown after estimation) */}
        {project.status !== "draft" && project.total_cost !== undefined && (() => {
          // Calculate actual costs if actuals differ from estimates
          const timeRatio = hasActuals && project.print_time_hours > 0 
            ? project.actual_print_time_hours / project.print_time_hours 
            : 1;
          const materialRatio = hasActuals && totalMaterialUsage > 0 
            ? actualTotalUsage / totalMaterialUsage 
            : 1;
          
          const actualDepreciation = (project.depreciation_cost || 0) * timeRatio;
          const actualElectricity = (project.electricity_cost || 0) * timeRatio;
          const actualMaterialCost = (project.material_cost || 0) * materialRatio;
          const actualTotal = actualDepreciation + actualElectricity + actualMaterialCost;
          
          const hasCostDiff = hasActuals && (timeRatio !== 1 || materialRatio !== 1);
          
          return (
          <div className={`p-3 rounded-lg space-y-2 mb-3 ${hasCostDiff ? "bg-amber-50" : "bg-green-50"}`}>
            <div className="flex items-center gap-2 mb-2">
              <Banknote className={`h-4 w-4 ${hasCostDiff ? "text-amber-600" : "text-green-600"}`} />
              <span className={`text-sm font-semibold ${hasCostDiff ? "text-amber-800" : "text-green-800"}`}>
                Cost Breakdown {hasCostDiff && "(Est. → Actual)"}
              </span>
            </div>
            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Depreciation:</span>
                                <span className={`font-medium ${hasCostDiff && timeRatio !== 1 ? "text-amber-700" : ""}`}>
                                  {hasCostDiff && timeRatio !== 1 
                                    ? <>{currencySymbol}{project.depreciation_cost?.toFixed(2)} → {currencySymbol}{actualDepreciation.toFixed(2)}</>
                                    : <>{currencySymbol}{project.depreciation_cost?.toFixed(2)}</>
                                  }
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Electricity (print):</span>
                                <span className={`font-medium ${hasCostDiff && timeRatio !== 1 ? "text-amber-700" : ""}`}>
                                  {hasCostDiff && timeRatio !== 1 
                                    ? <>{currencySymbol}{project.electricity_cost_print?.toFixed(2)} → {currencySymbol}{((project.electricity_cost_print || 0) * timeRatio).toFixed(2)}</>
                                    : <>{currencySymbol}{project.electricity_cost_print?.toFixed(2)}</>
                                  }
                                </span>
                              </div>
                              {(project.electricity_cost_heating || 0) > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Electricity (heating):</span>
                                  <span className={`font-medium ${hasCostDiff && timeRatio !== 1 ? "text-amber-700" : ""}`}>
                                    {hasCostDiff && timeRatio !== 1 
                                      ? <>{currencySymbol}{project.electricity_cost_heating?.toFixed(2)} → {currencySymbol}{((project.electricity_cost_heating || 0) * timeRatio).toFixed(2)}</>
                                      : <>{currencySymbol}{project.electricity_cost_heating?.toFixed(2)}</>
                                    }
                                  </span>
                                </div>
                              )}
                              {((project.electricity_cost_heating || 0) > 0) && (
                                <div className="flex justify-between text-gray-500 italic">
                                  <span>Electricity subtotal:</span>
                                  <span className={hasCostDiff && timeRatio !== 1 ? "text-amber-600" : ""}>
                                    {hasCostDiff && timeRatio !== 1 
                                      ? <>{currencySymbol}{project.electricity_cost?.toFixed(2)} → {currencySymbol}{actualElectricity.toFixed(2)}</>
                                      : <>{currencySymbol}{project.electricity_cost?.toFixed(2)}</>
                                    }
                                  </span>
                                </div>
                              )}
                              {project.material_costs_breakdown?.length > 0 ? (
                                project.material_costs_breakdown.map((mat, idx) => {
                                  const matRatio = hasCostDiff && materialRatio !== 1 ? materialRatio : 1;
                                  return (
                                    <div key={idx} className="flex justify-between">
                                      <span className="text-gray-600 truncate max-w-[120px]">{mat.name}:</span>
                                      <span className={`font-medium ${hasCostDiff && materialRatio !== 1 ? "text-amber-700" : ""}`}>
                                        {hasCostDiff && materialRatio !== 1 
                                          ? <>{currencySymbol}{mat.cost?.toFixed(2)} → {currencySymbol}{(mat.cost * matRatio).toFixed(2)}</>
                                          : <>{currencySymbol}{mat.cost?.toFixed(2)}</>
                                        }
                                      </span>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Materials:</span>
                                  <span className={`font-medium ${hasCostDiff && materialRatio !== 1 ? "text-amber-700" : ""}`}>
                                    {hasCostDiff && materialRatio !== 1 
                                      ? <>{currencySymbol}{project.material_cost?.toFixed(2)} → {currencySymbol}{actualMaterialCost.toFixed(2)}</>
                                      : <>{currencySymbol}{project.material_cost?.toFixed(2)}</>
                                    }
                                  </span>
                                </div>
                              )}
                              {project.material_costs_breakdown?.length > 1 && (
                                <div className="flex justify-between text-gray-500 italic">
                                  <span>Materials subtotal:</span>
                                  <span className={hasCostDiff && materialRatio !== 1 ? "text-amber-600" : ""}>
                                    {hasCostDiff && materialRatio !== 1 
                                      ? <>{currencySymbol}{project.material_cost?.toFixed(2)} → {currencySymbol}{actualMaterialCost.toFixed(2)}</>
                                      : <>{currencySymbol}{project.material_cost?.toFixed(2)}</>
                                    }
                                  </span>
                                </div>
                              )}
              <div className={`flex justify-between font-semibold pt-1 border-t ${hasCostDiff ? "text-amber-700 border-amber-200" : "text-green-700 border-green-200"}`}>
                <span>Total:</span>
                <span>
                  {hasCostDiff 
                    ? <>{currencySymbol}{project.total_cost?.toFixed(2)} → {currencySymbol}{actualTotal.toFixed(2)}</>
                    : <>{currencySymbol}{project.total_cost?.toFixed(2)}</>
                  }
                </span>
              </div>
            </div>
          </div>
        );
        })()}

        {project.notes && (
          <p className="text-sm text-gray-500 truncate">{project.notes}</p>
        )}
      </CardContent>
    </Card>
  );
}