import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "@/components/hooks/useAccount";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Mail, Calendar, Printer, Layers, Users, Shield, Pencil, Check, X, Coins } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { toast } from "sonner";

const getAccountLevel = (printerCount) => {
  if (printerCount >= 5) return { level: "Farm", color: "bg-gray-300 text-gray-800" };
  if (printerCount >= 2) return { level: "Profi", color: "bg-yellow-400 text-yellow-900" };
  return { level: "Hobby", color: "bg-green-500 text-white" };
};

export default function Account() {
  const { user, account, accountId, userRole, currency, currencySymbol, isLoading, shouldCreateAccount, createAccount } = useAccount();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const queryClient = useQueryClient();

  const isOwner = userRole === "owner";

  useEffect(() => {
    if (shouldCreateAccount) {
      createAccount();
    }
  }, [shouldCreateAccount, createAccount]);

  useEffect(() => {
    if (account?.name) {
      setEditName(account.name);
    }
  }, [account?.name]);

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

  const { data: accountUsers = [] } = useQuery({
    queryKey: ["accountUsers", accountId],
    queryFn: () => base44.entities.AccountUser.filter({ account_id: accountId }),
    enabled: !!accountId,
  });

  const updateAccountMutation = useMutation({
    mutationFn: (data) => base44.entities.Account.update(accountId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account"] });
      setIsEditing(false);
      toast.success("Account updated");
    },
  });

  const handleSave = () => {
    if (!editName.trim()) return;
    updateAccountMutation.mutate({ name: editName.trim() });
  };

  const handleCancel = () => {
    setEditName(account?.name || "");
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="h-48 bg-gray-200 animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Account</h1>
          <p className="text-gray-500 mt-1">Your account information</p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Profile</CardTitle>
            <Badge className={`${getAccountLevel(printers.length).color} text-sm px-3 py-1`}>
              {getAccountLevel(printers.length).level}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-indigo-100 rounded-full">
                <User className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-500">Account Name</p>
                {isEditing ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="max-w-xs"
                    />
                    <Button size="icon" variant="ghost" onClick={handleSave}>
                      <Check className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={handleCancel}>
                      <X className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-lg">{account?.name || "Not set"}</p>
                    {isOwner && (
                      <Button size="icon" variant="ghost" onClick={() => setIsEditing(true)}>
                        <Pencil className="h-4 w-4 text-gray-400" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-cyan-100 rounded-full">
                <Users className="h-6 w-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="font-semibold text-lg">{accountUsers.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-amber-100 rounded-full">
                <Shield className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Your Role</p>
                <p className="font-semibold text-lg capitalize">{userRole || "Unknown"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-blue-100 rounded-full">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Your Email</p>
                <p className="font-semibold text-lg">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-green-100 rounded-full">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Registration Date</p>
                <p className="font-semibold text-lg">
                  {user?.created_date ? format(new Date(user.created_date), "MMMM d, yyyy") : "Unknown"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-orange-100 rounded-full">
                <Printer className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Printers Registered</p>
                <p className="font-semibold text-lg">{printers.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-purple-100 rounded-full">
                <Layers className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Materials Registered</p>
                <p className="font-semibold text-lg">{materials.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="p-3 bg-emerald-100 rounded-full">
                <Coins className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-500">Display Currency</p>
                {isOwner ? (
                  <Select
                    value={currency}
                    onValueChange={(value) => updateAccountMutation.mutate({ currency: value })}
                  >
                    <SelectTrigger className="w-32 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="font-semibold text-lg">{currency} ({currencySymbol})</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}