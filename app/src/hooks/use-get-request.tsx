import { useQuery } from "@tanstack/react-query";
import { getApi } from "@/services/api-service";

interface GetResponse<TData> {
  data?: TData;
  total?: number | null;
  meta?: { paging?: { total?: number } };
  [key: string]: unknown;
}

const useGetRequest = <TData = unknown,>(initialUrl: string, queryKey: string, queryOptions?: any) => {
  const { data, isLoading, isPlaceholderData, isError } = useQuery({
    queryKey: [queryKey, queryOptions],
    enabled: queryOptions?.enabled ?? true,
    staleTime: Infinity,
    queryFn: async () => {
      const { data: response } = await getApi<GetResponse<TData>>(initialUrl);
      const responseKey = queryOptions?.responseKey ?? "data";

      return {
        data: response[responseKey] as TData | undefined,
        total: response.total ?? response.meta?.paging?.total ?? null
      };
    }
  });

  return { data, isLoading, isError, isPlaceholderData };
};

export default useGetRequest;
