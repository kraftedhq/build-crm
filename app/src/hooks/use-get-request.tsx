import { useQuery } from "@tanstack/react-query";
import { getApi } from "@/services/api-service";

const useGetRequest = <TData = unknown,>(initialUrl: string, queryKey: string, queryOptions?: any) => {
  const { data, isLoading, isPlaceholderData, isError } = useQuery({
    queryKey: [queryKey, queryOptions],
    enabled: queryOptions?.enabled ?? true,
    staleTime: Infinity,
    queryFn: async () => {
      const { data } = await getApi<{ data: TData; total?: number | null }>(initialUrl);

      return {
        data: data.data,
        total: data.total ?? null
      };
    }
  });

  return { data, isLoading, isError, isPlaceholderData };
};

export default useGetRequest;
