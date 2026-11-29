import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patchApi } from "@/services/api-service";

interface PatchRequestProps {
  url: string;
  queryKey: string;
}

const usePatchRequest = <TVariables = void,>({ url, queryKey }: PatchRequestProps) => {
  const queryClient = useQueryClient();

  return useMutation<any, Error, TVariables>({
    mutationFn: (body: TVariables) => {
      return patchApi(url, body);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    }
  });
};

export default usePatchRequest;
