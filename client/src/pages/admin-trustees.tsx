import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import AdminDetailsDialog from "@/components/AdminDetailsDialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import {
  getTrustees,
  createTrustee,
  updateTrustee,
  deleteTrustee,
} from "@/lib/rtdb";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrusteeSchema, Trustee, InsertTrustee } from "@shared/schema";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

const BOARD_CATEGORIES = ["Advisory Board", "Board of Trustees"] as const;
const PRESET_DESIGNATIONS = [
  "Chairperson",
  "Managing Trustee",
  "Board Trustee",
  "Treasurer & Finance Trustee",
  "Secretary",
  "Policy & Governance Advisor",
  "Education & Youth Advisor",
  "Public Health & Nutrition Advisor",
  "Women Empowerment & Livelihoods Advisor",
  "Rural Development Advisor",
  "Legal & Compliance Advisor",
  "CSR & Partnerships Advisor",
] as const;
type BoardFilter = "all" | "Advisory Board" | "Board of Trustees";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function AdminTrustees() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTrustee, setEditingTrustee] = useState<Trustee | null>(null);
  const [viewingTrustee, setViewingTrustee] = useState<Trustee | null>(null);
  const [deletingTrustee, setDeletingTrustee] = useState<Trustee | null>(null);
  const [boardFilter, setBoardFilter] = useState<BoardFilter>("all");
  const [isReordering, setIsReordering] = useState(false);
  const [isOtherDesignation, setIsOtherDesignation] = useState(false);

  const { data: trustees = [], isLoading } = useQuery<Trustee[]>({
    queryKey: ["trustees"],
    queryFn: getTrustees,
  });

  const filteredTrustees = useMemo(() => {
    if (boardFilter === "all") return trustees;
    return trustees.filter((t) => t.category === boardFilter);
  }, [trustees, boardFilter]);

  const form = useForm<InsertTrustee>({
    resolver: zodResolver(insertTrusteeSchema),
    defaultValues: {
      name: "",
      role: "",
      category: "Advisory Board",
      bio: "",
      shortIntro: "",
      experience: "",
      image: "",
      linkedin: "",
      publicationStatus: "Published",
      displayOrder: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertTrustee) => {
      const nextOrder =
        trustees.length > 0
          ? Math.max(...trustees.map((t) => t.displayOrder ?? 0)) + 1
          : 0;
      return createTrustee({ ...data, displayOrder: nextOrder });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trustees"] });
      toast({ title: "Success", description: "Board member added successfully." });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add board member.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<InsertTrustee>;
    }) => {
      return updateTrustee(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trustees"] });
      toast({ title: "Success", description: "Board member updated successfully." });
      setIsDialogOpen(false);
      setEditingTrustee(null);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update board member.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteTrustee(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trustees"] });
      toast({ title: "Deleted", description: "Board member removed." });
      setDeletingTrustee(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete board member.",
        variant: "destructive",
      });
    },
  });

  const togglePublishStatus = async (member: Trustee) => {
    const nextStatus =
      (member.publicationStatus ?? "Published") === "Published"
        ? "Unpublished"
        : "Published";
    try {
      await updateTrustee(member.id, { publicationStatus: nextStatus });
      queryClient.invalidateQueries({ queryKey: ["trustees"] });
      toast({
        title: nextStatus === "Published" ? "Published" : "Unpublished",
        description: `${member.name} is now ${nextStatus.toLowerCase()}.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Could not update status.",
        variant: "destructive",
      });
    }
  };

  const handleMove = async (indexInFiltered: number, direction: "up" | "down") => {
    const targetIndex =
      direction === "up" ? indexInFiltered - 1 : indexInFiltered + 1;
    if (targetIndex < 0 || targetIndex >= filteredTrustees.length) return;

    const currentItem = filteredTrustees[indexInFiltered];
    const swapItem = filteredTrustees[targetIndex];
    const currentOrder = currentItem.displayOrder ?? indexInFiltered;
    const swapOrder = swapItem.displayOrder ?? targetIndex;

    // Ensure distinct order values if both were equal
    const newCurrentOrder =
      currentOrder === swapOrder ? targetIndex : swapOrder;
    const newSwapOrder =
      currentOrder === swapOrder ? indexInFiltered : currentOrder;

    setIsReordering(true);
    try {
      await Promise.all([
        updateTrustee(currentItem.id, { displayOrder: newCurrentOrder }),
        updateTrustee(swapItem.id, { displayOrder: newSwapOrder }),
      ]);
      await queryClient.invalidateQueries({ queryKey: ["trustees"] });
    } catch (error: any) {
      toast({
        title: "Error reordering",
        description: error?.message || "Could not update member order.",
        variant: "destructive",
      });
    } finally {
      setIsReordering(false);
    }
  };

  const onSubmit = (data: InsertTrustee) => {
    if (editingTrustee) {
      updateMutation.mutate({ id: editingTrustee.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleOpenCreate = (
    defaultCategory: "Advisory Board" | "Board of Trustees" = "Advisory Board"
  ) => {
    setEditingTrustee(null);
    setIsOtherDesignation(false);
    form.reset({
      name: "",
      role: "",
      category: defaultCategory,
      bio: "",
      shortIntro: "",
      experience: "",
      image: "",
      linkedin: "",
      publicationStatus: "Published",
      displayOrder: trustees.length,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (trustee: Trustee) => {
    setEditingTrustee(trustee);
    const normalizedCategory = (trustee.category || "")
      .toLowerCase()
      .includes("advisory")
      ? "Advisory Board"
      : "Board of Trustees";
    const matchesPreset = (PRESET_DESIGNATIONS as readonly string[]).includes(
      trustee.role
    );
    setIsOtherDesignation(!matchesPreset && Boolean(trustee.role));
    form.reset({
      name: trustee.name,
      role: trustee.role,
      category: normalizedCategory,
      bio: trustee.bio,
      shortIntro: trustee.shortIntro || "",
      experience: trustee.experience || "",
      image: trustee.image || "",
      linkedin: trustee.linkedin || "",
      publicationStatus:
        trustee.publicationStatus === "Unpublished"
          ? "Unpublished"
          : "Published",
      displayOrder: trustee.displayOrder ?? 0,
    });
    setIsDialogOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => form.setValue("image", reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#081D42]">
            Advisory Board &amp; Trustees
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage verified Advisory Board members and Board of Trustees profiles displayed on the About page.
          </p>
        </div>

        <div>
          <Button
            onClick={() =>
              handleOpenCreate(
                boardFilter === "Board of Trustees"
                  ? "Board of Trustees"
                  : "Advisory Board"
              )
            }
            data-testid="button-add-trustee-member"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Trustee
          </Button>
        </div>
      </div>

      {/* Board Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(
          [
            { key: "all", label: `All (${trustees.length})` },
            {
              key: "Advisory Board",
              label: `Advisory Board (${
                trustees.filter((t) => t.category === "Advisory Board").length
              })`,
            },
            {
              key: "Board of Trustees",
              label: `Board of Trustees (${
                trustees.filter((t) => t.category === "Board of Trustees").length
              })`,
            },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            type="button"
            size="sm"
            variant={boardFilter === tab.key ? "default" : "outline"}
            onClick={() => setBoardFilter(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[70px]">Order</TableHead>
              <TableHead>Photo</TableHead>
              <TableHead>Name &amp; Designation</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                </TableCell>
              </TableRow>
            ) : filteredTrustees.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-10 text-slate-500"
                >
                  No profiles in this category yet. Click &ldquo;Add Trustee&rdquo; to create one.
                </TableCell>
              </TableRow>
            ) : (
              filteredTrustees.map((trustee, index) => {
                const isPublished =
                  (trustee.publicationStatus ?? "Published") === "Published";
                return (
                  <TableRow key={trustee.id}>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          disabled={index === 0 || isReordering}
                          onClick={() => void handleMove(index, "up")}
                          aria-label={`Move ${trustee.name} up`}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          disabled={
                            index === filteredTrustees.length - 1 ||
                            isReordering
                          }
                          onClick={() => void handleMove(index, "down")}
                          aria-label={`Move ${trustee.name} down`}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      {trustee.image ? (
                        <img
                          src={trustee.image}
                          alt={trustee.name}
                          className="h-11 w-11 rounded-full object-cover object-top border"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-[#081D42] text-white text-xs font-bold flex items-center justify-center">
                          {getInitials(trustee.name) || "RS"}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-[#081D42]">
                        {trustee.name}
                      </div>
                      <div className="text-xs text-[#1769AA] font-medium">
                        {trustee.role}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1769AA] border border-[#DCE7F5]">
                        {trustee.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={isPublished}
                          onCheckedChange={() => void togglePublishStatus(trustee)}
                          aria-label={`Toggle publish status for ${trustee.name}`}
                        />
                        <span
                          className={`text-xs font-medium ${
                            isPublished ? "text-emerald-700" : "text-slate-500"
                          }`}
                        >
                          {isPublished ? "Published" : "Unpublished"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setViewingTrustee(trustee)}
                        aria-label={`View ${trustee.name}`}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(trustee)}
                        aria-label={`Edit ${trustee.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeletingTrustee(trustee)}
                        aria-label={`Delete ${trustee.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit Modal */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingTrustee(null);
            setIsOtherDesignation(false);
            form.reset();
          }
        }}
      >
        <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTrustee ? "Edit Board Member" : "Add Board Member"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Dr. Full Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => {
                    const selectValue = isOtherDesignation
                      ? "Other"
                      : (PRESET_DESIGNATIONS as readonly string[]).includes(
                            field.value
                          )
                        ? field.value
                        : "";
                    return (
                      <FormItem>
                        <FormLabel>Professional Designation</FormLabel>
                        <Select
                          value={selectValue}
                          onValueChange={(value) => {
                            if (value === "Other") {
                              setIsOtherDesignation(true);
                              field.onChange("");
                            } else {
                              setIsOtherDesignation(false);
                              field.onChange(value);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-trustee-designation">
                              <SelectValue placeholder="Select Designation" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {PRESET_DESIGNATIONS.map((designation) => (
                              <SelectItem key={designation} value={designation}>
                                {designation}
                              </SelectItem>
                            ))}
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {isOtherDesignation && (
                          <Input
                            placeholder="Enter custom designation"
                            value={field.value}
                            onChange={field.onChange}
                            className="mt-2"
                            data-testid="input-custom-trustee-designation"
                          />
                        )}
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Board Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Board Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BOARD_CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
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
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || "Published"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Published">Published</SelectItem>
                          <SelectItem value="Unpublished">
                            Unpublished
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Photograph</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                        />
                        {field.value && (
                          <div className="flex items-center gap-3 pt-1">
                            <img
                              src={field.value}
                              alt="Profile preview"
                              className="w-16 h-16 object-cover object-top rounded-xl border"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => form.setValue("image", "")}
                              className="text-slate-600"
                            >
                              <X className="h-3.5 w-3.5 mr-1" />
                              Remove Photo
                            </Button>
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shortIntro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Introductory Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="1–2 sentence summary shown on the profile card (defaults to biography if left blank)..."
                        className="h-20"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Complete Biography</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Full biography displayed in the View Profile modal..."
                        className="h-28"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Professional Experience &amp; Expertise (Optional)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Key areas of expertise, governance roles, or domain experience..."
                        className="h-20"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn URL (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://linkedin.com/in/..."
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={
                  createMutation.isPending || updateMutation.isPending
                }
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingTrustee ? "Update Profile" : "Save Profile"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <AlertDialog
        open={!!deletingTrustee}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeletingTrustee(null);
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-[440px] rounded-2xl">
          <AlertDialogHeader>
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 border border-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 text-left">
                <AlertDialogTitle className="font-heading text-lg font-bold text-[#081D42]">
                  Delete Board Profile
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm text-[#52647D] leading-relaxed">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-[#081D42]">
                    {deletingTrustee?.name}
                  </span>
                  ? This action cannot be undone.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2 gap-2 sm:gap-2">
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deletingTrustee) {
                  deleteMutation.mutate(deletingTrustee.id);
                }
              }}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete Profile
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Details Modal */}
      <AdminDetailsDialog
        open={!!viewingTrustee}
        onOpenChange={(open) => !open && setViewingTrustee(null)}
        title={viewingTrustee?.name || "Board Member Details"}
        subtitle={viewingTrustee?.role}
        image={viewingTrustee?.image}
        imageAlt={viewingTrustee?.name}
        fields={[
          { label: "Category", value: viewingTrustee?.category },
          {
            label: "Publication Status",
            value: viewingTrustee?.publicationStatus || "Published",
          },
          { label: "Display Order", value: String(viewingTrustee?.displayOrder ?? 0) },
          {
            label: "LinkedIn",
            value: viewingTrustee?.linkedin ? (
              <a
                href={viewingTrustee.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1769AA] hover:underline"
              >
                {viewingTrustee.linkedin}
              </a>
            ) : undefined,
          },
          {
            label: "Short Introduction",
            value: viewingTrustee?.shortIntro,
            fullWidth: true,
          },
          { label: "Biography", value: viewingTrustee?.bio, fullWidth: true },
          {
            label: "Professional Experience & Expertise",
            value: viewingTrustee?.experience,
            fullWidth: true,
          },
        ]}
      />
    </AdminLayout>
  );
}
