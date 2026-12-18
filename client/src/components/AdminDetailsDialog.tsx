import { type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type DetailField = {
  label: string;
  value?: ReactNode;
  fullWidth?: boolean;
};

type AdminDetailsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  fields: DetailField[];
};

export default function AdminDetailsDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  image,
  imageAlt,
  fields,
}: AdminDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl">
        <DialogHeader className="pr-6">
          <DialogTitle className="font-heading text-xl font-bold text-[#081D42]">
            {title}
          </DialogTitle>
          {subtitle && (
            <p className="font-heading text-sm font-medium text-[#1769AA]">
              {subtitle}
            </p>
          )}
        </DialogHeader>

        <div className="space-y-5 pt-1">
          {image && image.trim() && (
            <div className="w-full max-h-64 overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EFF6FF]">
              <img
                src={image}
                alt={imageAlt || title}
                className="w-full max-h-64 object-cover object-center"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((field) => (
              <div
                key={field.label}
                className={`rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 ${
                  field.fullWidth ? "sm:col-span-2" : ""
                }`}
              >
                <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#1769AA] mb-1">
                  {field.label}
                </p>
                <div className="text-sm text-[#081D42] whitespace-pre-wrap break-words leading-relaxed">
                  {field.value !== undefined &&
                  field.value !== null &&
                  field.value !== ""
                    ? field.value
                    : "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
