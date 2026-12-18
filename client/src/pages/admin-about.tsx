
import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    insertStaffSchema,
    type InsertStaff,
    type Staff,
} from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { getStaff, createTeamMember, updateTeamMember, deleteTeamMember } from "@/lib/rtdb";
import { DEFAULT_TEAM_MEMBERS } from "@/lib/teamDefaults";
import AdminLayout from "@/components/AdminLayout";
import AdminDetailsDialog from "@/components/AdminDetailsDialog";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, AlertTriangle, RotateCcw, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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

const TEAM_SEEDED_STORAGE_KEY = "rsf_team_seeded_v1";

export default function AdminAbout() {
    const { toast } = useToast();
    const hasAutoSyncedRef = useRef(false);
    const [isSyncingDefaults, setIsSyncingDefaults] = useState(false);

    // Reuse the Team Tab logic directly here as main content

    const { data: staff, isLoading: isStaffLoading } = useQuery<Staff[]>({
        queryKey: ["staff"],
        queryFn: getStaff,
    });

    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
    const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);
    const [deletingStaff, setDeletingStaff] = useState<Staff | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const syncDefaultMembers = async (showToast = true) => {
        setIsSyncingDefaults(true);
        try {
            for (const member of DEFAULT_TEAM_MEMBERS) {
                const { id: _ignoredId, ...payload } = member;
                await createTeamMember(payload);
            }
            localStorage.setItem(TEAM_SEEDED_STORAGE_KEY, "1");
            await queryClient.invalidateQueries({ queryKey: ["staff"] });
            if (showToast) {
                toast({
                    title: "Team Synced",
                    description: "Loaded the 4 About page team members into Admin.",
                });
            }
        } catch (error: any) {
            toast({
                title: "Error syncing team",
                description: error?.message || "Failed to save default team members.",
                variant: "destructive",
            });
        } finally {
            setIsSyncingDefaults(false);
        }
    };

    useEffect(() => {
        if (isStaffLoading || !staff) return;
        if (staff.length > 0) {
            localStorage.setItem(TEAM_SEEDED_STORAGE_KEY, "1");
            return;
        }
        if (hasAutoSyncedRef.current) return;
        if (localStorage.getItem(TEAM_SEEDED_STORAGE_KEY) === "1") return;

        hasAutoSyncedRef.current = true;
        void syncDefaultMembers(false);
    }, [isStaffLoading, staff]);

    const form = useForm<InsertStaff>({
        resolver: zodResolver(insertStaffSchema),
        defaultValues: { name: "", role: "", bio: "", image: "", email: "", linkedin: "", instagram: "" },
    });

    const createMutation = useMutation({
        mutationFn: async (data: InsertStaff) => createTeamMember(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["staff"] });
            toast({ title: "Success", description: "Team member added" });
            setIsDialogOpen(false);
            form.reset();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add team member.",
                variant: "destructive",
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async (data: Staff) => updateTeamMember(data.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["staff"] });
            toast({ title: "Success", description: "Team member updated" });
            setIsDialogOpen(false);
            setEditingStaff(null);
            form.reset();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to update team member.",
                variant: "destructive",
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => deleteTeamMember(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["staff"] });
            toast({ title: "Success", description: "Team member deleted" });
            setDeletingStaff(null);
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to delete team member.",
                variant: "destructive",
            });
        },
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => form.setValue("image", reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const onSubmit = (data: InsertStaff) => {
        const formattedData = {
            ...data,
            email: data.email || null,
            linkedin: data.linkedin || null,
            instagram: data.instagram || null
        };

        if (editingStaff) {
            updateMutation.mutate({ ...formattedData, id: editingStaff.id } as Staff);
        } else {
            createMutation.mutate(formattedData);
        }
    };

    const onInvalid = (errors: any) => {
        console.error("Form errors:", errors);
        const errorMessages = Object.values(errors)
            .map((e: any) => e.message)
            .join(", ");
        toast({
            title: "Validation Error",
            description: errorMessages || "Please check the form fields.",
            variant: "destructive",
        });
    };

    const handleEdit = (s: Staff) => {
        setEditingStaff(s);
        form.reset({
            name: s.name,
            role: s.role,
            bio: s.bio,
            image: s.image,
            email: s.email || "",
            linkedin: s.linkedin || "",
            instagram: s.instagram || ""
        });
        setIsDialogOpen(true);
    };

    const handleNew = () => {
        setEditingStaff(null);
        form.reset({ name: "", role: "", bio: "", image: "", email: "", linkedin: "", instagram: "" });
        setIsDialogOpen(true);
    };

    if (isStaffLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Team Members</h1>
                <p className="text-muted-foreground">Manage your team profiles on the About page.</p>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Team Members</CardTitle>
                        <CardDescription>Manage your team profiles.</CardDescription>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button onClick={handleNew}><Plus className="mr-2 h-4 w-4" /> Add Member</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[600px] max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>{editingStaff ? "Edit Member" : "Add New Member"}</DialogTitle>
                            </DialogHeader>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField control={form.control} name="name" render={({ field }) => (
                                            <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="role" render={({ field }) => (
                                            <FormItem><FormLabel>Role</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>
                                    <FormField control={form.control} name="bio" render={({ field }) => (
                                        <FormItem><FormLabel>Bio</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />

                                    <div className="grid grid-cols-3 gap-4">
                                        <FormField control={form.control} name="email" render={({ field }) => (
                                            <FormItem><FormLabel>Email (Optional)</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="linkedin" render={({ field }) => (
                                            <FormItem><FormLabel>LinkedIn (Optional)</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="instagram" render={({ field }) => (
                                            <FormItem><FormLabel>Instagram (Optional)</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>

                                    <FormField control={form.control} name="image" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Image</FormLabel>
                                            <FormControl>
                                                <div className="space-y-2">
                                                    <Input type="file" accept="image/*" onChange={handleImageChange} />
                                                    {field.value && <img src={field.value} alt="Preview" className="w-20 h-20 object-cover rounded-md mt-2" />}
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                                        {editingStaff ? "Update Member" : "Add Member"}
                                    </Button>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Image</TableHead><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {isSyncingDefaults ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8">
                                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Syncing team members from About page...
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : !staff || staff.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 space-y-3">
                                        <p className="text-sm text-muted-foreground">
                                            No team members saved in database yet.
                                        </p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => void syncDefaultMembers(true)}
                                        >
                                            <RotateCcw className="mr-2 h-4 w-4" />
                                            Load About Page Team (4)
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                staff.map(s => (
                                    <TableRow key={s.id}>
                                        <TableCell><img src={s.image} alt={s.name} className="w-10 h-10 rounded-full object-cover object-top" /></TableCell>
                                        <TableCell className="font-medium">{s.name}</TableCell>
                                        <TableCell>{s.role}</TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="icon" onClick={() => setViewingStaff(s)} aria-label={`View ${s.name}`} title="View details"><Eye className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(s)} aria-label={`Edit ${s.name}`}><Pencil className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeletingStaff(s)} aria-label={`Delete ${s.name}`}><Trash2 className="h-4 w-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AlertDialog
                open={!!deletingStaff}
                onOpenChange={(open) => {
                    if (!open && !deleteMutation.isPending) {
                        setDeletingStaff(null);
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
                                    Delete Team Member
                                </AlertDialogTitle>
                                <AlertDialogDescription className="text-sm text-[#52647D] leading-relaxed">
                                    Are you sure you want to remove{" "}
                                    <span className="font-semibold text-[#081D42]">
                                        {deletingStaff?.name}
                                    </span>{" "}
                                    from the team? This action cannot be undone.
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
                                if (deletingStaff) {
                                    deleteMutation.mutate(deletingStaff.id);
                                }
                            }}
                        >
                            {deleteMutation.isPending && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Delete Member
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AdminDetailsDialog
                open={!!viewingStaff}
                onOpenChange={(open) => !open && setViewingStaff(null)}
                title={viewingStaff?.name || "Team Member Details"}
                subtitle={viewingStaff?.role}
                image={viewingStaff?.image}
                imageAlt={viewingStaff?.name}
                fields={[
                    { label: "Email", value: viewingStaff?.email },
                    {
                        label: "LinkedIn",
                        value: viewingStaff?.linkedin ? (
                            <a href={viewingStaff.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#1769AA] hover:underline">
                                {viewingStaff.linkedin}
                            </a>
                        ) : undefined,
                    },
                    {
                        label: "Instagram",
                        value: viewingStaff?.instagram ? (
                            <a href={viewingStaff.instagram} target="_blank" rel="noopener noreferrer" className="text-[#1769AA] hover:underline">
                                {viewingStaff.instagram}
                            </a>
                        ) : undefined,
                    },
                    { label: "Bio", value: viewingStaff?.bio, fullWidth: true },
                ]}
            />
        </AdminLayout>
    );
}
