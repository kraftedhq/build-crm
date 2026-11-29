import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postApi, toApiError } from "@/services/api-service";

interface PostRequestProps {
  url: string;
  queryKey: any;
}

const usePostRequest = ({ url, queryKey }: PostRequestProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: any) => {
      try {
        const response = await postApi(url, body);
        return response.data;
      } catch (error) {
        throw toApiError(error);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (error) => {
      console.error(error);
    }
  });
};

export default usePostRequest;
