import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDonations, type DonationRecord } from "@/lib/rtdb";
import AdminLayout from "@/components/AdminLayout";
import AdminDetailsDialog from "@/components/AdminDetailsDialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDonations() {
  const [viewingDonation, setViewingDonation] = useState<DonationRecord | null>(null);
  const { data: donations, isLoading } = useQuery<DonationRecord[]>({
    queryKey: ["donations"],
    queryFn: getDonations,
  });

  const sortedDonations = [...(donations || [])].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Donations & Payments</h1>
      </div>

      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Donor</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Program</TableHead>
              <TableHead>Payment ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[80px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : sortedDonations.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-8 text-muted-foreground"
                >
                  No donations found.
                </TableCell>
              </TableRow>
            ) : (
              sortedDonations.map((donation) => {
                const isReceived =
                  donation.status === "received" || Boolean(donation.paymentId);
                return (
                  <TableRow key={donation.id}>
                    <TableCell>
                      {donation.createdAt
                        ? new Date(donation.createdAt).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="font-medium">
                      {donation.donorName || "Anonymous"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {donation.donorEmail}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {donation.program}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {donation.paymentId || "-"}
                    </TableCell>
                    <TableCell>
                      {isReceived ? (
                        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
                          Payment Received
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50">
                          Initiated
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      ₹{Number(donation.amount || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setViewingDonation(donation)}
                        aria-label={`View donation from ${donation.donorName || "Anonymous"}`}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <AdminDetailsDialog
        open={!!viewingDonation}
        onOpenChange={(open) => !open && setViewingDonation(null)}
        title={viewingDonation?.donorName || "Anonymous Donor"}
        subtitle={`₹${Number(viewingDonation?.amount || 0).toLocaleString()}`}
        fields={[
          { label: "Donor Email", value: viewingDonation?.donorEmail },
          { label: "Program", value: viewingDonation?.program },
          {
            label: "Status",
            value:
              viewingDonation?.status === "received" ||
              Boolean(viewingDonation?.paymentId)
                ? "Payment Received"
                : "Initiated",
          },
          { label: "Payment Method", value: viewingDonation?.paymentMethod },
          { label: "Payment ID", value: viewingDonation?.paymentId },
          { label: "Order ID", value: viewingDonation?.orderId },
          {
            label: "Date",
            value: viewingDonation?.createdAt
              ? new Date(viewingDonation.createdAt).toLocaleString()
              : undefined,
            fullWidth: true,
          },
        ]}
      />
    </AdminLayout>
  );
}
