import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  insertProgramSchema,
  programStatusValues,
  publicationStatusValues,
  type InsertProgram,
  type Program,
} from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
} from "@/lib/rtdb";
import { normalizeProgram, toStringArray } from "@/lib/programUtils";
import AdminLayout from "@/components/AdminLayout";
import AdminDetailsDialog from "@/components/AdminDetailsDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, X, Eye } from "lucide-react";

const EMPTY_PROGRAM_DEFAULTS: InsertProgram = {
  title: "",
  category: "",
  description: "",
  fullDescription: "",
  image: "",
  galleryImages: [],
  objectives: [],
  focusAreas: [],
  duration: "",
  location: "",
  beneficiaries: "",
  partners: "",
  outcomes: "",
  programStatus: "Active",
  publicationStatus: "Published",
  featuredOnHome: true,
};

export default function AdminPrograms() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [viewingProgram, setViewingProgram] = useState<Program | null>(null);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [objectivesText, setObjectivesText] = useState("");
  const [focusAreasText, setFocusAreasText] = useState("");

  const { data: programs, isLoading } = useQuery<Program[]>({
    queryKey: ["programs"],
    queryFn: getPrograms,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertProgram) => {
      return await createProgram(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast({ title: "Success", description: "Program created successfully" });
      setIsDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (program: Program) => {
      return await updateProgram(program.id, program);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast({ title: "Success", description: "Program updated successfully" });
      setIsDialogOpen(false);
      setEditingProgram(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const quickToggleMutation = useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Program>;
    }) => {
      return await updateProgram(id, patch);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number | string) => {
      await deleteProgram(String(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast({ title: "Success", description: "Program deleted successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const form = useForm<InsertProgram>({
    resolver: zodResolver(insertProgramSchema),
    defaultValues: EMPTY_PROGRAM_DEFAULTS,
  });

  const handleCoverImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      form.setValue("image", reader.result as string, { shouldValidate: true });
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const current = form.getValues("galleryImages") || [];
        form.setValue("galleryImages", [...current, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    const current = form.getValues("galleryImages") || [];
    if (!current.includes(trimmed)) {
      form.setValue("galleryImages", [...current, trimmed]);
    }
    setGalleryUrlInput("");
  };

  const handleRemoveGalleryImage = (index: number) => {
    const current = form.getValues("galleryImages") || [];
    form.setValue(
      "galleryImages",
      current.filter((_, idx) => idx !== index)
    );
  };

  const onSubmit = (data: InsertProgram) => {
    const payload: InsertProgram = {
      ...data,
      objectives: objectivesText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      focusAreas: focusAreasText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      galleryImages: toStringArray(data.galleryImages),
    };

    if (editingProgram) {
      const updatedProgram: Program = {
        ...editingProgram,
        ...payload,
      };
      updateMutation.mutate(updatedProgram);
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (rawProgram: Program) => {
    const program = normalizeProgram(rawProgram);
    setEditingProgram(program);
    const objectives = toStringArray(program.objectives);
    const focusAreas = toStringArray(program.focusAreas);
    setObjectivesText(objectives.join("\n"));
    setFocusAreasText(focusAreas.join(", "));
    setGalleryUrlInput("");

    form.reset({
      title: program.title,
      category: program.category,
      description: program.description,
      fullDescription: program.fullDescription || "",
      image: program.image,
      galleryImages: toStringArray(program.galleryImages),
      objectives,
      focusAreas,
      duration: program.duration || "",
      location: program.location || "",
      beneficiaries: program.beneficiaries || "",
      partners: program.partners || "",
      outcomes: program.outcomes || "",
      programStatus:
        (program.programStatus as InsertProgram["programStatus"]) || "Active",
      publicationStatus:
        (program.publicationStatus as InsertProgram["publicationStatus"]) ||
        "Published",
      featuredOnHome: program.featuredOnHome ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingProgram(null);
    setObjectivesText("");
    setFocusAreasText("");
    setGalleryUrlInput("");
    form.reset(EMPTY_PROGRAM_DEFAULTS);
    setIsDialogOpen(true);
  };

  const galleryImages = form.watch("galleryImages") || [];

  return (
    <AdminLayout>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Programs Management</h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, publish, and feature programs across the Home and Our
            Programs pages.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNew} data-testid="button-add-program">
              <Plus className="mr-2 h-4 w-4" /> Add Program
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[860px] max-h-[88vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProgram ? "Edit Program" : "Add New Program"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                {/* Title & Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program Title *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Animal Care & Welfare"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program Category *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Animal Welfare, Education, Health"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Short & Full Descriptions */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Description *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Concise summary shown on Home and Our Programs cards..."
                          className="h-20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fullDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Detailed program overview shown on the dedicated Program Details page..."
                          className="h-28"
                          value={field.value || ""}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Cover Image */}
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program Cover Image *</FormLabel>
                      <FormControl>
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <Input
                              placeholder="Image URL (e.g. /images/program_animal_care_welfare.jpg)"
                              value={field.value || ""}
                              onChange={field.onChange}
                            />
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={handleCoverImageFileChange}
                            />
                          </div>
                          {field.value && (
                            <img
                              src={field.value}
                              alt="Program cover preview"
                              className="w-full h-48 object-cover rounded-lg border"
                            />
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Additional Gallery Images */}
                <div className="space-y-2.5">
                  <FormLabel>Additional Gallery Images</FormLabel>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add gallery image URL..."
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddGalleryUrl}
                      >
                        Add
                      </Button>
                    </div>
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryFilesChange}
                    />
                  </div>
                  {galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      {galleryImages.map((imgUrl, index) => (
                        <div
                          key={`${index}-${imgUrl.slice(0, 24)}`}
                          className="relative group rounded-lg overflow-hidden border aspect-video bg-muted"
                        >
                          <img
                            src={imgUrl}
                            alt={`Gallery ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(index)}
                            aria-label="Remove gallery image"
                            className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Objectives & Key Focus Areas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <FormLabel>Program Objectives (one per line)</FormLabel>
                    <Textarea
                      placeholder="Enter each objective on a new line..."
                      className="h-28"
                      value={objectivesText}
                      onChange={(e) => setObjectivesText(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <FormLabel>
                      Key Focus Areas (comma or newline separated)
                    </FormLabel>
                    <Textarea
                      placeholder="e.g. Vaccination & Health Camps, Rescue & First Aid, Community Awareness"
                      className="h-28"
                      value={focusAreasText}
                      onChange={(e) => setFocusAreasText(e.target.value)}
                    />
                  </div>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Ongoing, 6 Months"
                            value={field.value || ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Anantapur & Rural Districts"
                            value={field.value || ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="beneficiaries"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Beneficiaries</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Community Animals & Families"
                            value={field.value || ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="partners"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Partners</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Local Veterinary Clinics, Volunteers"
                            value={field.value || ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="outcomes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Key Outcomes</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Healthier stray populations, safer community coexistence"
                          value={field.value || ""}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Statuses & Featured Toggle */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start rounded-xl border bg-muted/40 p-4">
                  <FormField
                    control={form.control}
                    name="programStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program Status</FormLabel>
                        <Select
                          value={field.value || "Active"}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {programStatusValues.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="publicationStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Publication Status</FormLabel>
                        <Select
                          value={field.value || "Published"}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select visibility" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {publicationStatusValues.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="featuredOnHome"
                    render={({ field }) => (
                      <FormItem className="flex flex-col justify-between space-y-2 pt-1">
                        <FormLabel>Featured on Home Page</FormLabel>
                        <div className="flex items-center gap-3 pt-1">
                          <FormControl>
                            <Switch
                              checked={Boolean(field.value)}
                              onCheckedChange={field.onChange}
                              aria-label="Featured on Home Page"
                            />
                          </FormControl>
                          <span className="text-sm font-medium">
                            {field.value ? "Yes" : "No"}
                          </span>
                        </div>
                        <FormDescription className="text-xs">
                          Must also be Published to appear on Home.
                        </FormDescription>
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {editingProgram ? "Update Program" : "Create Program"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Program Status</TableHead>
              <TableHead>Publication</TableHead>
              <TableHead>Featured on Home</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : programs?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  No programs found. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              programs?.map((raw) => {
                const program = normalizeProgram(raw);
                const isPublished = program.publicationStatus === "Published";
                return (
                  <TableRow key={program.id}>
                    <TableCell className="font-medium">
                      {program.title}
                    </TableCell>
                    <TableCell>{program.category}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{program.programStatus}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={isPublished ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() =>
                          quickToggleMutation.mutate({
                            id: program.id,
                            patch: {
                              publicationStatus: isPublished
                                ? "Unpublished"
                                : "Published",
                            },
                          })
                        }
                        title="Click to toggle Published / Unpublished"
                      >
                        {program.publicationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={Boolean(program.featuredOnHome)}
                          onCheckedChange={(checked) =>
                            quickToggleMutation.mutate({
                              id: program.id,
                              patch: { featuredOnHome: checked },
                            })
                          }
                          aria-label={`Toggle featured on home for ${program.title}`}
                        />
                        <span className="text-xs text-muted-foreground">
                          {program.featuredOnHome ? "Yes" : "No"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setViewingProgram(program)}
                          aria-label={`View ${program.title}`}
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(program)}
                          aria-label={`Edit ${program.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          aria-label={`Delete ${program.title}`}
                          onClick={() => {
                            if (
                              confirm(
                                "Are you sure you want to delete this program?"
                              )
                            ) {
                              deleteMutation.mutate(program.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <AdminDetailsDialog
        open={!!viewingProgram}
        onOpenChange={(open) => !open && setViewingProgram(null)}
        title={viewingProgram?.title || "Program Details"}
        subtitle={viewingProgram?.category}
        image={viewingProgram?.image}
        imageAlt={viewingProgram?.title}
        fields={[
          { label: "Program Status", value: viewingProgram?.programStatus },
          { label: "Publication Status", value: viewingProgram?.publicationStatus },
          {
            label: "Featured on Home",
            value: viewingProgram?.featuredOnHome ? "Yes" : "No",
          },
          { label: "Duration", value: viewingProgram?.duration },
          { label: "Location", value: viewingProgram?.location },
          { label: "Beneficiaries", value: viewingProgram?.beneficiaries },
          { label: "Partners", value: viewingProgram?.partners, fullWidth: true },
          {
            label: "Short Description",
            value: viewingProgram?.description,
            fullWidth: true,
          },
          {
            label: "Full Description",
            value: viewingProgram?.fullDescription,
            fullWidth: true,
          },
          {
            label: "Objectives",
            value: toStringArray(viewingProgram?.objectives).join("\n• ")
              ? `• ${toStringArray(viewingProgram?.objectives).join("\n• ")}`
              : undefined,
            fullWidth: true,
          },
          {
            label: "Focus Areas",
            value: toStringArray(viewingProgram?.focusAreas).join(", "),
            fullWidth: true,
          },
          { label: "Outcomes", value: viewingProgram?.outcomes, fullWidth: true },
        ]}
      />
    </AdminLayout>
  );
}
