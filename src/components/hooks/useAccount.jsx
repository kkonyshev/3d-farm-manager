import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useAccount() {
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  // Get account-user links for this user
  const { data: accountUserLinks = [], isLoading: linksLoading } = useQuery({
    queryKey: ["accountUserLinks", user?.id],
    queryFn: () => base44.entities.AccountUser.filter({ user_id: user?.id }),
    enabled: !!user?.id,
  });

  // Get the first linked account (could extend to allow switching accounts)
  const firstLink = accountUserLinks[0];

  const { data: account, isLoading: accountLoading } = useQuery({
    queryKey: ["account", firstLink?.account_id],
    queryFn: () => base44.entities.Account.filter({ id: firstLink?.account_id }),
    enabled: !!firstLink?.account_id,
    select: (data) => data[0] || null,
  });

  const createAccountMutation = useMutation({
    mutationFn: async () => {
      // Create the account
      const newAccount = await base44.entities.Account.create({
        name: `${user.full_name || user.email}'s farm`,
        owner_user_id: user.id,
        owner_email: user.email,
        level: "hobby",
        currency: "EUR",
      });
      // Create the link between account and user
      await base44.entities.AccountUser.create({
        account_id: newAccount.id,
        user_id: user.id,
        role: "owner",
      });
      return newAccount;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accountUserLinks"] });
      queryClient.invalidateQueries({ queryKey: ["account"] });
    },
  });

  const isLoading = userLoading || linksLoading || (firstLink && accountLoading);
  
  // Auto-create account if user exists but no account link found
  const shouldCreateAccount = !linksLoading && !userLoading && user && accountUserLinks.length === 0;

  const currency = account?.currency || "EUR";
  const currencySymbol = currency === "EUR" ? "€" : "$";

  return {
    user,
    account,
    accountId: account?.id,
    userRole: firstLink?.role,
    currency,
    currencySymbol,
    isLoading,
    shouldCreateAccount,
    createAccount: createAccountMutation.mutate,
    isCreatingAccount: createAccountMutation.isPending,
  };
}