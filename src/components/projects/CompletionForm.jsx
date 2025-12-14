import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { CheckCircle, XCircle, Clock, Package } from "lucide-react";

export default function CompletionForm({ open, onClose, onSubmit, project, type = "succeeded" }) {
  const [actualTime, setActualTime] = useState("");
  const [actualMaterials, setActualMaterials] = useState([]);

  useEffect(() => {
    if (project && open) {
      setActualTime(project.print_time_hours?.toString() || "");
      setActualMaterials(
        (project.materials || []).map((m) => ({
          material_id: m.material_id,
          material_name: m.material_name,
          usage_grams: m.usage_grams || 0,
        }))
      );
    }
  }, [project, open]);

  const handleMaterialChange = (index, value) => {
    setActualMaterials((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], usage_grams: parseFloat(value) || 0 };
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      actual_print_time_hours: parseFloat(actualTime) || project.print_time_hours,
      actual_materials: actualMaterials,
    });
  };

  const isSucceeded = type === "succeeded";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isSucceeded ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600" />
            )}
            Mark as {isSucceeded ? "Succeeded" : "Failed"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="actualTime" className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              Actual Print Time (hours)
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="actualTime"
                type="number"
                step="0.1"
                value={actualTime}
                onChange={(e) => setActualTime(e.target.value)}
                placeholder={`${project?.print_time_hours || 0}`}
                className="w-24"
              />
              <span className="text-sm text-gray-500">h</span>
              <span className="text-xs text-gray-400 ml-2">
                (Est: {project?.print_time_hours || 0}h)
              </span>
            </div>
          </div>

          {actualMaterials.length > 0 && (
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Package className="h-4 w-4 text-gray-500" />
                Actual Materials Used
              </Label>
              {actualMaterials.map((mat, index) => (
                <div key={mat.material_id} className="p-2 bg-gray-50 rounded-lg space-y-1">
                  <p className="text-sm text-gray-600 break-words">
                    {mat.material_name}
                  </p>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={mat.usage_grams}
                      onChange={(e) => handleMaterialChange(index, e.target.value)}
                      className="w-24"
                    />
                    <span className="text-sm text-gray-500">g</span>
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-500">
                Adjust if actual usage differs from estimate
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className={isSucceeded ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
            >
              Confirm {isSucceeded ? "Success" : "Failure"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}