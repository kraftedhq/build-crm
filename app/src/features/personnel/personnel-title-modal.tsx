import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGetRequest from "@/hooks/use-get-request";
import usePostRequest from "@/hooks/use-post-request";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { PersonnelTitle } from "@/types";

const personnelTitleSchema = z.object({
  name: z.string().trim().min(1, "Personnel title is required.").max(255, "Use 255 characters or fewer.")
});

interface PersonnelTitleModalProps {
  id?: string;
  value?: string;
  onValueChange: (value: string) => void;
}

export function PersonnelTitleModal({ id = "job-title", value = "", onValueChange }: PersonnelTitleModalProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading, isError } = useGetRequest<PersonnelTitle[]>("personnel-titles", "personnel-title-options", {
    queryKey: "personnel_titles"
  });
  const titles = data?.data ?? [];
  const createTitle = usePostRequest({ url: "personnel-titles", queryKey: "personnel_titles" });
  const form = useForm<z.input<typeof personnelTitleSchema>, unknown, z.output<typeof personnelTitleSchema>>({
    resolver: zodResolver(personnelTitleSchema),
    defaultValues: { name: "" }
  });

  function handleDialogOpenChange(open: boolean) {
    setDialogOpen(open);
    if (!open) form.reset();
  }

  async function submitTitle(payload: z.output<typeof personnelTitleSchema>) {
    try {
      await createTitle.mutateAsync(payload);
      onValueChange(payload.name);
      form.reset();
      setDialogOpen(false);
      notifySuccess("Personnel title created");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Personnel title could not be saved");
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>Job title</Label>
        <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
          <DialogTrigger asChild>
            <Button type="button" variant="link" className="h-auto gap-1 p-0 text-xs">
              <Plus aria-hidden="true" />
              Add title
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add personnel title</DialogTitle>
              <DialogDescription>Create a title to make it available in personnel records.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form noValidate onSubmit={form.handleSubmit(submitTitle)} className="space-y-4">
                <FormField<z.input<typeof personnelTitleSchema>, "name", z.output<typeof personnelTitleSchema>>
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          id={`${id}-new-title`}
                          placeholder="Enter personnel title"
                          maxLength={255}
                          autoFocus
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => handleDialogOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createTitle.isPending}>
                    {createTitle.isPending ? "Saving..." : "Save title"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      <Select value={value || ""} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select job title" />
        </SelectTrigger>
        <SelectContent>
          {value && !titles.some((title) => title.name === value) && <SelectItem value={value}>{value}</SelectItem>}
          {titles.map((title) => (
            <SelectItem key={title.id} value={title.name}>
              {title.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isLoading && <p className="text-muted-foreground text-xs">Loading job titles...</p>}
      {isError && <p className="text-destructive text-xs">Could not load job titles.</p>}
    </div>
  );
}
