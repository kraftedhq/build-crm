import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteApi } from "@/services/api-service";

const useDeleteRequest = (queryKey: string, url: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await deleteApi(url);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    }
  });
};

export default useDeleteRequest;
