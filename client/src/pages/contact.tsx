import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { z } from "zod";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  Loader2,
} from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createContactMessage } from "@/lib/rtdb";
import { useToast } from "@/hooks/use-toast";
import { type InsertContactMessage } from "@shared/schema";

const CONTACT_DETAILS = {
  email: "enquiries@techxplorers.in",
  phoneDisplay: "+91 96182048434",
  phoneHref: "tel:+9196182048434",
  officeAddress:
    "Maruthi Nagar 3rd Cross, Near Panda Mini Mart, Anantapur, 515001, India.",
  workingHours: "Monday – Friday, 9:00 AM – 6:00 PM IST.",
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Maruthi+Nagar+3rd+Cross%2C+Near+Panda+Mini+Mart%2C+Anantapur%2C+515001%2C+India",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Maruthi+Nagar+3rd+Cross,+Near+Panda+Mini+Mart,+Anantapur,+515001,+India&t=&z=15&ie=UTF8&iwloc=&output=embed",
} as const;

const INQUIRY_TYPES = [
  "General Inquiry",
  "Volunteering",
  "Donations",
  "Partnerships",
  "Program Information",
  "Other",
] as const;

const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[+\d\s()-]{7,20}$/.test(val),
      "Please enter a valid phone number."
    ),
  inquiryType: z.enum(INQUIRY_TYPES, {
    required_error: "Please select an inquiry type.",
  }),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const FAQ_ITEMS = [
  {
    id: "volunteer",
    question: "How can I become a volunteer?",
    answer: (
      <>
        You can apply to volunteer by submitting the contact form on this page
        with <span className="font-medium text-[#081D42]">Volunteering</span>{" "}
        selected as your inquiry type, or by emailing{" "}
        <a
          href={`mailto:${CONTACT_DETAILS.email}`}
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          {CONTACT_DETAILS.email}
        </a>
        . Our team will share upcoming field opportunities and orientation
        details with you.
      </>
    ),
  },
  {
    id: "support",
    question: "How can I support RootSpring's initiatives?",
    answer: (
      <>
        You can contribute directly through our{" "}
        <Link
          href="/#get-involved-section"
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          Get Involved
        </Link>{" "}
        section on the home page, or reach out via this form under{" "}
        <span className="font-medium text-[#081D42]">Donations</span> to discuss
        supporting specific community, education, youth, or health initiatives.
      </>
    ),
  },
  {
    id: "partner",
    question: "How can I partner with RootSpring?",
    answer: (
      <>
        Organizations, institutions, and community groups interested in
        collaborating can send a message using the{" "}
        <span className="font-medium text-[#081D42]">Partnerships</span>{" "}
        inquiry type or write to{" "}
        <a
          href={`mailto:${CONTACT_DETAILS.email}`}
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          {CONTACT_DETAILS.email}
        </a>{" "}
        with an overview of your proposed collaboration.
      </>
    ),
  },
  {
    id: "programs",
    question: "How can I learn about upcoming programs?",
    answer: (
      <>
        Explore our active initiatives on the{" "}
        <Link
          href="/programs"
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          Programs
        </Link>{" "}
        and{" "}
        <Link
          href="/events"
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          Events
        </Link>{" "}
        pages, or subscribe to our newsletter in the footer for regular field
        updates. You can also select{" "}
        <span className="font-medium text-[#081D42]">Program Information</span>{" "}
        in the form above.
      </>
    ),
  },
  {
    id: "contact-team",
    question: "How can I contact your team?",
    answer: (
      <>
        You can reach us anytime using the message form above, by email at{" "}
        <a
          href={`mailto:${CONTACT_DETAILS.email}`}
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          {CONTACT_DETAILS.email}
        </a>
        , or by calling{" "}
        <a
          href={CONTACT_DETAILS.phoneHref}
          className="text-[#1769AA] hover:text-[#081D42] underline underline-offset-4 transition-colors"
        >
          {CONTACT_DETAILS.phoneDisplay}
        </a>{" "}
        during working hours ({CONTACT_DETAILS.workingHours})
      </>
    ),
  },
];

const INPUT_CLASS =
  "h-11 rounded-[10px] border border-[#3B82C4]/30 bg-[#FFFFFF] px-3.5 text-[#081D42] placeholder:text-[#52647D]/60 transition-colors duration-200 focus-visible:border-[#1769AA] focus-visible:ring-2 focus-visible:ring-[#1769AA]/15 focus-visible:ring-offset-0";

export default function Contact() {
  const prefersReducedMotion = useReducedMotion();
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      inquiryType: undefined,
      subject: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormValues) => {
      setSubmitError(null);
      const formattedMessage = data.phone
        ? `${data.message}\n\nInquiry Type: ${data.inquiryType}\nPhone: ${data.phone}`
        : `${data.message}\n\nInquiry Type: ${data.inquiryType}`;

      const payload = {
        name: data.name,
        email: data.email,
        subject: `[${data.inquiryType}] ${data.subject}`,
        message: formattedMessage,
        inquiryType: data.inquiryType,
        ...(data.phone ? { phone: data.phone } : {}),
      } as InsertContactMessage;

      return await createContactMessage(payload);
    },
    onSuccess: () => {
      setIsSuccess(true);
      setSubmitError(null);
      toast({
        title: "Message sent successfully",
        description: "We'll get back to you within 24 hours.",
      });
      form.reset({
        name: "",
        email: "",
        phone: "",
        inquiryType: undefined,
        subject: "",
        message: "",
      });
    },
    onError: (error: unknown) => {
      const errorMessage =
        error instanceof Error && error.message
          ? error.message
          : "Failed to send message. Please try again.";
      setIsSuccess(false);
      setSubmitError(errorMessage);
      toast({
        title: "Unable to send message",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormValues) => {
    setIsSuccess(false);
    contactMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#52647D] overflow-x-hidden">
      <Header />

      <main className="pt-[52px] md:pt-[60px]">
        {/* Minimalist Hero Section */}
        <section className="relative bg-gradient-to-b from-[#EFF6FF] via-[#EFF6FF]/65 to-[#FFFFFF] py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              className="max-w-3xl mx-auto text-center"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-[#1769AA] mb-4">
                CONTACT ROOTSPRING
              </p>
              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#081D42] mb-5">
                Let's Talk.
              </h1>
              <p className="font-sans text-base sm:text-lg md:text-xl leading-relaxed text-[#52647D] max-w-2xl mx-auto">
                Have a question, an idea or want to make a difference? We'd love
                to hear from you.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Main Contact Section */}
        <section className="py-12 md:py-20 bg-[#FFFFFF]">
          <div className="container mx-auto px-4 md:px-6 max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left Column – Contact Information */}
              <motion.div
                className="lg:col-span-5 space-y-8"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <div className="space-y-4">
                  <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-[#1769AA]">
                    GET IN TOUCH
                  </p>
                  <h2 className="font-heading font-bold text-3xl md:text-[34px] leading-tight tracking-tight text-[#081D42]">
                    We'd Love to Hear From You.
                  </h2>
                  <p className="font-sans text-base leading-relaxed text-[#52647D]">
                    Whether you're interested in our programs, volunteering,
                    partnerships or simply want to learn more, our team is here
                    to help.
                  </p>
                </div>

                <div className="border-t border-[#3B82C4]/20 pt-8 space-y-6">
                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#1769AA]">
                      <Mail className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#52647D]">
                        Email
                      </p>
                      <a
                        href={`mailto:${CONTACT_DETAILS.email}`}
                        className="font-sans text-base font-medium text-[#081D42] hover:text-[#1769AA] transition-colors break-all"
                      >
                        {CONTACT_DETAILS.email}
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#1769AA]">
                      <Phone className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#52647D]">
                        Phone
                      </p>
                      <a
                        href={CONTACT_DETAILS.phoneHref}
                        className="font-sans text-base font-medium text-[#081D42] hover:text-[#1769AA] transition-colors"
                      >
                        {CONTACT_DETAILS.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  {/* Office */}
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#1769AA]">
                      <MapPin className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#52647D]">
                        Office
                      </p>
                      <p className="font-sans text-base leading-relaxed text-[#081D42]">
                        {CONTACT_DETAILS.officeAddress}
                      </p>
                      <a
                        href={CONTACT_DETAILS.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#1769AA] hover:text-[#081D42] transition-colors"
                      >
                        Get Directions
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Working Hours */}
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#1769AA]">
                      <Clock className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-heading text-xs font-semibold uppercase tracking-wider text-[#52647D]">
                        Working Hours
                      </p>
                      <p className="font-sans text-base text-[#081D42]">
                        {CONTACT_DETAILS.workingHours}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Column – Contact Form */}
              <motion.div
                className="lg:col-span-7"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
              >
                <div className="rounded-2xl border border-[#3B82C4]/25 bg-[#FFFFFF] p-6 sm:p-8 md:p-10 shadow-[0_12px_40px_-16px_rgba(8,29,66,0.08)]">
                  <div className="mb-8 space-y-2">
                    <h2 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight text-[#081D42]">
                      Send Us a Message
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-[#52647D]">
                      Fill in the details below and we'll get back to you within
                      24 hours.
                    </p>
                  </div>

                  {isSuccess && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mb-6 flex items-start gap-3 rounded-[10px] border border-[#3B82C4]/35 bg-[#EFF6FF] p-4 text-sm text-[#081D42]"
                    >
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-[#1769AA] mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">
                          Your message has been sent.
                        </p>
                        <p className="text-[#52647D] mt-0.5">
                          Thank you for contacting RootSpring Foundation. Our
                          team will respond within 24 hours.
                        </p>
                      </div>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="mb-6 flex items-start gap-3 rounded-[10px] border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                    >
                      <AlertCircle
                        className="h-5 w-5 shrink-0 text-red-600 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">Message not sent</p>
                        <p className="text-red-700 mt-0.5">{submitError}</p>
                      </div>
                    </div>
                  )}

                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-5"
                      noValidate
                    >
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                              Full Name
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter your full name"
                                autoComplete="name"
                                className={INPUT_CLASS}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                                Email Address
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="you@example.com"
                                  autoComplete="email"
                                  className={INPUT_CLASS}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                                Phone Number{" "}
                                <span className="font-normal text-[#52647D]">
                                  (Optional)
                                </span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="tel"
                                  placeholder="+91 98765 43210"
                                  autoComplete="tel"
                                  className={INPUT_CLASS}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField
                          control={form.control}
                          name="inquiryType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                                Inquiry Type
                              </FormLabel>
                              <Select
                                value={field.value ?? ""}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger className="h-11 rounded-[10px] border border-[#3B82C4]/30 bg-[#FFFFFF] px-3.5 text-[#081D42] transition-colors duration-200 focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/15 focus:ring-offset-0">
                                    <SelectValue placeholder="Select inquiry type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="rounded-[10px] border-[#3B82C4]/25 bg-[#FFFFFF]">
                                  {INQUIRY_TYPES.map((type) => (
                                    <SelectItem
                                      key={type}
                                      value={type}
                                      className="cursor-pointer text-[#081D42] focus:bg-[#EFF6FF] focus:text-[#1769AA]"
                                    >
                                      {type}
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
                          name="subject"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                                Subject
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="How can we help?"
                                  className={INPUT_CLASS}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-sans text-sm font-medium text-[#081D42]">
                              Message
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Share the details of your inquiry..."
                                rows={6}
                                className="min-h-[150px] resize-y rounded-[10px] border border-[#3B82C4]/30 bg-[#FFFFFF] px-3.5 py-3 text-[#081D42] placeholder:text-[#52647D]/60 transition-colors duration-200 focus-visible:border-[#1769AA] focus-visible:ring-2 focus-visible:ring-[#1769AA]/15 focus-visible:ring-offset-0"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="pt-2">
                        <Button
                          type="submit"
                          disabled={contactMutation.isPending}
                          className="group w-full h-12 rounded-[10px] bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] font-sans text-base font-medium border border-[#081D42] hover:border-[#1769AA] transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                          {contactMutation.isPending ? (
                            <>
                              <Loader2
                                className="mr-2 h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                              Sending Message...
                            </>
                          ) : (
                            <>
                              Send Message
                              <ArrowRight
                                className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                aria-hidden="true"
                              />
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Office Location Section */}
        <section className="py-16 md:py-20 bg-[#EFF6FF]/45 border-y border-[#3B82C4]/15">
          <div className="container mx-auto px-4 md:px-6 max-w-6xl">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight text-[#081D42]">
                    Find Our Office
                  </h2>
                  <p className="font-sans text-base text-[#52647D]">
                    {CONTACT_DETAILS.officeAddress}
                  </p>
                </div>

                <a
                  href={CONTACT_DETAILS.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#1769AA] hover:text-[#081D42] transition-colors shrink-0"
                >
                  Get Directions
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#3B82C4]/25 bg-[#FFFFFF] shadow-sm">
                <iframe
                  src={CONTACT_DETAILS.mapEmbedUrl}
                  title="RootSpring Foundation Office Location"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-[320px] sm:h-[380px] border-0 block"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Frequently Asked Questions Section */}
        <section className="py-16 md:py-24 bg-[#FFFFFF]">
          <div className="container mx-auto px-4 md:px-6 max-w-3xl">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <div className="text-center mb-10 md:mb-12">
                <h2 className="font-heading font-bold text-3xl sm:text-4xl tracking-tight text-[#081D42]">
                  Frequently Asked Questions
                </h2>
              </div>

              <AccordionPrimitive.Root
                type="single"
                collapsible
                className="divide-y divide-[#3B82C4]/20 border-y border-[#3B82C4]/20"
              >
                {FAQ_ITEMS.map((item) => (
                  <AccordionPrimitive.Item key={item.id} value={item.id}>
                    <AccordionPrimitive.Header className="flex">
                      <AccordionPrimitive.Trigger className="group flex flex-1 items-center justify-between gap-4 py-5 text-left font-heading text-base sm:text-lg font-semibold text-[#081D42] hover:text-[#1769AA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]/30 rounded-sm">
                        <span>{item.question}</span>
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1769AA] transition-colors group-hover:bg-[#1769AA] group-hover:text-[#FFFFFF]"
                        >
                          <Plus className="h-4 w-4 group-data-[state=open]:hidden" />
                          <Minus className="h-4 w-4 hidden group-data-[state=open]:block" />
                        </span>
                      </AccordionPrimitive.Trigger>
                    </AccordionPrimitive.Header>
                    <AccordionPrimitive.Content className="overflow-hidden font-sans text-sm sm:text-base leading-relaxed text-[#52647D] data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                      <div className="pb-5 pr-10">{item.answer}</div>
                    </AccordionPrimitive.Content>
                  </AccordionPrimitive.Item>
                ))}
              </AccordionPrimitive.Root>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
