import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import AdminDetailsDialog from "@/components/AdminDetailsDialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { getEvents, createEvent, updateEvent, deleteEvent } from "@/lib/rtdb";
import type { RawEventRecord } from "@/lib/eventsMedia";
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
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, Event, InsertEvent } from "@shared/schema";
import {
    Plus,
    Pencil,
    Trash2,
    Loader2,
    Search,
    ChevronLeft,
    ChevronRight,
    X,
    Eye,
} from "lucide-react";
import { format } from "date-fns";

const ITEMS_PER_PAGE = 10;

export default function AdminEvents() {
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [viewingEvent, setViewingEvent] = useState<RawEventRecord | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [timelineFilter, setTimelineFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);

    const { data: events, isLoading } = useQuery<RawEventRecord[]>({
        queryKey: ["events"],
        queryFn: getEvents,
    });

    const categoryOptions = useMemo(() => {
        const set = new Set<string>();
        (events || []).forEach((ev) => {
            if (ev.category && ev.category.trim()) {
                set.add(ev.category.trim());
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [events]);

    const filteredEvents = useMemo(() => {
        const list = events || [];
        const query = searchQuery.trim().toLowerCase();
        const now = Date.now();

        return list.filter((ev) => {
            if (query) {
                const title = (ev.title || "").toLowerCase();
                const location = (ev.location || "").toLowerCase();
                const category = (ev.category || "").toLowerCase();
                const description = (ev.description || "").toLowerCase();
                if (
                    !title.includes(query) &&
                    !location.includes(query) &&
                    !category.includes(query) &&
                    !description.includes(query)
                ) {
                    return false;
                }
            }

            if (categoryFilter !== "all") {
                if ((ev.category || "").trim() !== categoryFilter) {
                    return false;
                }
            }

            if (timelineFilter !== "all") {
                const eventTime = new Date(ev.date).getTime();
                if (Number.isNaN(eventTime)) return false;
                if (timelineFilter === "upcoming" && eventTime < now) return false;
                if (timelineFilter === "past" && eventTime >= now) return false;
            }

            if (statusFilter !== "all") {
                const status = (ev.status || "published").toLowerCase();
                if (status !== statusFilter) return false;
            }

            return true;
        });
    }, [events, searchQuery, categoryFilter, timelineFilter, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredEvents.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const paginatedEvents = filteredEvents.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    const hasActiveFilters =
        searchQuery.trim() !== "" ||
        categoryFilter !== "all" ||
        timelineFilter !== "all" ||
        statusFilter !== "all";

    const clearFilters = () => {
        setSearchQuery("");
        setCategoryFilter("all");
        setTimelineFilter("all");
        setStatusFilter("all");
        setCurrentPage(1);
    };

    const form = useForm<InsertEvent>({
        resolver: zodResolver(insertEventSchema),
        defaultValues: {
            title: "",
            description: "",
            location: "",
            image: "",
            // date: new Date(), // this might need handling
        },
    });

    const createMutation = useMutation({
        mutationFn: async (data: InsertEvent) => {
            return createEvent(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
            toast({ title: "Success", description: "Event created successfully" });
            setIsDialogOpen(false);
            form.reset();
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
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: Partial<InsertEvent>;
        }) => {
            return updateEvent(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
            toast({ title: "Success", description: "Event updated successfully" });
            setIsDialogOpen(false);
            setEditingEvent(null);
            form.reset();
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
        mutationFn: async (id: string) => {
            await deleteEvent(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
            toast({ title: "Success", description: "Event deleted successfully" });
        },
    });

    const onSubmit = (data: InsertEvent) => {
        // Ensure date is properly formatted if needed, though Zod + Date picker usually works
        if (editingEvent) {
            updateMutation.mutate({ id: editingEvent.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (event: Event) => {
        setEditingEvent(event);
        form.reset({
            title: event.title,
            description: event.description,
            location: event.location,
            image: event.image,
            date: new Date(event.date), // Ensure it's a Date object
        });
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this event?")) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold font-heading">Manage Events</h1>
                <Dialog
                    open={isDialogOpen}
                    onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) {
                            setEditingEvent(null);
                            form.reset({
                                title: "",
                                description: "",
                                location: "",
                                image: "",
                            });
                        }
                    }}
                >
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Event
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>
                                {editingEvent ? "Edit Event" : "Create New Event"}
                            </DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Event Title</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Annual Fundraising Gala" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="date"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Date & Time</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="datetime-local"
                                                        placeholder="Select date"
                                                        value={field.value ? format(new Date(field.value), "yyyy-MM-dd'T'HH:mm") : ""}
                                                        onChange={(e) => field.onChange(new Date(e.target.value))}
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
                                                    <Input placeholder="City Hall, Anantapur" {...field} />
                                                </FormControl>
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
                                            <FormLabel>Image URL</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="/images/event_banner.jpg"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Event details..."
                                                    className="h-24"
                                                    {...field}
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
                                    {createMutation.isPending || updateMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    ) : null}
                                    {editingEvent ? "Update Event" : "Create Event"}
                                </Button>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Filters Bar */}
            <div className="bg-white rounded-md border p-4 mb-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                        placeholder="Search by title, location, or category..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="pl-9"
                        data-testid="input-filter-events-search"
                    />
                </div>

                <div className="flex flex-wrap gap-3 items-center">
                    <Select
                        value={categoryFilter}
                        onValueChange={(value) => {
                            setCategoryFilter(value);
                            setCurrentPage(1);
                        }}
                    >
                        <SelectTrigger className="w-[180px]" data-testid="select-filter-events-category">
                            <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categoryOptions.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                    {cat}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={timelineFilter}
                        onValueChange={(value) => {
                            setTimelineFilter(value);
                            setCurrentPage(1);
                        }}
                    >
                        <SelectTrigger className="w-[160px]" data-testid="select-filter-events-timeline">
                            <SelectValue placeholder="All Dates" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Dates</SelectItem>
                            <SelectItem value="upcoming">Upcoming</SelectItem>
                            <SelectItem value="past">Past</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            setCurrentPage(1);
                        }}
                    >
                        <SelectTrigger className="w-[150px]" data-testid="select-filter-events-status">
                            <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="text-slate-600 hover:text-slate-900"
                            data-testid="button-clear-events-filters"
                        >
                            <X className="h-4 w-4 mr-1" />
                            Clear
                        </Button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    <div className="flex justify-center">
                                        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : paginatedEvents.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="text-center py-8 text-slate-500"
                                >
                                    {hasActiveFilters
                                        ? "No events match the selected filters."
                                        : "No events found. Create one to get started."}
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedEvents.map((event) => {
                                const parsedDate = new Date(event.date);
                                const formattedDate = !Number.isNaN(parsedDate.getTime())
                                    ? format(parsedDate, "MMM d, yyyy h:mm a")
                                    : "—";
                                return (
                                    <TableRow key={event.id}>
                                        <TableCell>
                                            {event.image ? (
                                                <img
                                                    src={event.image}
                                                    alt={event.title || "Event"}
                                                    className="h-10 w-16 object-cover rounded"
                                                />
                                            ) : (
                                                <div className="h-10 w-16 rounded bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                                                    No img
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {event.title?.trim() || "(Untitled Event)"}
                                        </TableCell>
                                        <TableCell className="text-slate-600">
                                            {event.category?.trim() || "—"}
                                        </TableCell>
                                        <TableCell>{formattedDate}</TableCell>
                                        <TableCell>{event.location?.trim() || "—"}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setViewingEvent(event)}
                                                aria-label={`View ${event.title || "event"}`}
                                                title="View details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(event)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => handleDelete(event.id)}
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

                {/* Pagination Bar */}
                {!isLoading && filteredEvents.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t bg-slate-50/50">
                        <p className="text-sm text-slate-600">
                            Showing{" "}
                            <span className="font-medium text-slate-900">
                                {startIndex + 1}
                            </span>
                            –
                            <span className="font-medium text-slate-900">
                                {Math.min(startIndex + ITEMS_PER_PAGE, filteredEvents.length)}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-slate-900">
                                {filteredEvents.length}
                            </span>{" "}
                            events
                        </p>

                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={safePage <= 1}
                                data-testid="button-events-prev-page"
                            >
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                Previous
                            </Button>

                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                                (page) => (
                                    <Button
                                        key={page}
                                        type="button"
                                        variant={page === safePage ? "default" : "outline"}
                                        size="sm"
                                        className="min-w-[34px] px-2.5"
                                        onClick={() => setCurrentPage(page)}
                                        data-testid={`button-events-page-${page}`}
                                    >
                                        {page}
                                    </Button>
                                )
                            )}

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                                }
                                disabled={safePage >= totalPages}
                                data-testid="button-events-next-page"
                            >
                                Next
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <AdminDetailsDialog
                open={!!viewingEvent}
                onOpenChange={(open) => !open && setViewingEvent(null)}
                title={viewingEvent?.title?.trim() || "(Untitled Event)"}
                subtitle={viewingEvent?.category}
                image={viewingEvent?.image}
                imageAlt={viewingEvent?.title}
                fields={[
                    {
                        label: "Date & Time",
                        value:
                            viewingEvent?.date &&
                            !Number.isNaN(new Date(viewingEvent.date).getTime())
                                ? format(new Date(viewingEvent.date), "PPP p")
                                : "—",
                    },
                    { label: "Location", value: viewingEvent?.location },
                    { label: "Status", value: viewingEvent?.status || "published" },
                    {
                        label: "Video URL",
                        value: viewingEvent?.videoUrl ? (
                            <a
                                href={viewingEvent.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#1769AA] hover:underline"
                            >
                                {viewingEvent.videoUrl}
                            </a>
                        ) : undefined,
                    },
                    {
                        label: "Description",
                        value: viewingEvent?.description,
                        fullWidth: true,
                    },
                ]}
            />
        </AdminLayout>
    );
}
