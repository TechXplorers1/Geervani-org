import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getBlogPosts } from "@/lib/rtdb";
import { BlogPost } from "@shared/schema";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { Clock, Calendar, ArrowRight, Loader2 } from "lucide-react";
import { format, isValid } from "date-fns";

function formatPublishedDate(value: unknown): string | null {
  if (!value) return null;
  const date =
    value instanceof Date ? value : new Date(value as string | number);
  return isValid(date) ? format(date, "MMMM dd, yyyy") : null;
}

function parseArticleSections(content: string, category: string) {
  const splitByDouble = content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const rawParagraphs =
    splitByDouble.length > 1
      ? splitByDouble
      : content
          .split(/\n/)
          .map((p) => p.trim())
          .filter(Boolean);

  if (rawParagraphs.length >= 2) {
    const last = rawParagraphs[rawParagraphs.length - 1].replace(
      /^conclusion\s*:\s*/i,
      ""
    );
    return {
      bodyParagraphs: rawParagraphs.slice(0, -1),
      conclusion: last,
    };
  }

  return {
    bodyParagraphs: rawParagraphs,
    conclusion: `Through our ${category.toLowerCase()} initiatives, RootSpring Foundation continues working closely with local communities to create lasting, sustainable impact.`,
  };
}

export default function Blog() {
  // Fetch from DB
  const { data: blogPosts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: getBlogPosts,
  });

  const categories = [
    "All",
    "Education",
    "Youth",
    "Health",
    "Empowerment",
    "Gender",
    "Development",
  ];

  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [scrollPositionBeforeOpen, setScrollPositionBeforeOpen] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Filter posts based on active category
  const filteredPosts =
    activeCategory === "All"
      ? blogPosts
      : blogPosts.filter((post) => post.category === activeCategory);

  const handleOpenPost = (post: BlogPost) => {
    if (typeof window !== "undefined") {
      setScrollPositionBeforeOpen(window.scrollY);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setSelectedPost(post);
  };

  const handleClosePost = () => {
    setSelectedPost(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: scrollPositionBeforeOpen, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Header />

      <main className="pt-[52px] md:pt-[60px]">
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 bg-gradient-to-br from-[#EFF6FF] to-[#FFFFFF] flex flex-col justify-center items-center text-center">
          <div className="container mx-auto px-4 flex flex-col justify-center items-center text-center">
            <motion.div
              className="max-w-4xl mx-auto flex flex-col justify-center items-center text-center gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <h1 className="font-heading font-bold text-4xl md:text-5xl lg:text-6xl">
                Our Stories & Insights
              </h1>
              <p className="font-sans text-lg md:text-xl text-muted-foreground">
                Impact stories, updates, and insights from our field work
              </p>
            </motion.div>
          </div>
        </section>

        {/* Blog List Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 max-w-7xl">
            {/* Categories Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <Badge
                    key={category}
                    variant={isActive ? "default" : "outline"}
                    className={`px-4 py-2 cursor-pointer font-sans transition-all ${isActive
                      ? "bg-[#081D42] text-[#FFFFFF] hover:bg-[#1769AA]"
                      : "text-[#52647D] border-[#3B82C4]/30 hover:bg-[#EFF6FF] hover:text-[#1769AA]"
                      }`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </Badge>
                );
              })}
            </div>

            {/* Blog Cards Grid */}
            {filteredPosts.length === 0 ? (
              <p className="text-center text-muted-foreground">
                No articles found for this category yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
                {filteredPosts.map((post, index) => {
                  const formattedDate = formatPublishedDate(post.publishedAt);
                  return (
                  <motion.div
                    key={post.id}
                    className="h-full"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: index * 0.05 }}
                  >
                    <Card className="h-full hover-elevate active-elevate-2 overflow-hidden flex flex-col">
                      {/* Image */}
                      <div className="relative h-40 md:h-48 overflow-hidden shrink-0">
                        <motion.img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover object-center"
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.3 }}
                        />
                        <Badge className="absolute top-3 left-3">
                          {post.category}
                        </Badge>
                      </div>

                      <CardContent className="p-6 flex-1">
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                          {formattedDate && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formattedDate}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{post.readTime} min read</span>
                          </div>
                        </div>
                        <h3 className="font-heading text-xl font-semibold mb-2">
                          {post.title}
                        </h3>
                        <p className="text-muted-foreground">{post.excerpt}</p>
                      </CardContent>

                      <CardFooter className="p-6 pt-0">
                        <Button
                          variant="ghost"
                          className="group font-sans font-medium p-0 h-auto hover:bg-transparent"
                          onClick={() => handleOpenPost(post)}
                        >
                          Read Article
                          <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Article Popup */}
      <Dialog
        open={!!selectedPost}
        onOpenChange={(open) => {
          if (!open) handleClosePost();
        }}
      >
        <DialogContent className="max-w-3xl w-[95vw] p-0 overflow-hidden bg-[#FFFFFF]">
          {selectedPost && (() => {
            const { bodyParagraphs, conclusion } = parseArticleSections(
              selectedPost.content || "",
              selectedPost.category || "community"
            );
            const popupDate = formatPublishedDate(selectedPost.publishedAt);

            return (
              <div className="flex flex-col max-h-[90vh]">
                <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
                  {/* Top Header (Left) + Date & Time (Right) */}
                  <DialogHeader className="border-b border-[#3B82C4]/20 pb-5 pr-8 text-left space-y-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="space-y-2.5">
                        <Badge className="bg-[#EFF6FF] text-[#1769AA] hover:bg-[#EFF6FF] border border-[#3B82C4]/30 font-sans">
                          {selectedPost.category}
                        </Badge>
                        <DialogTitle className="text-2xl md:text-3xl font-heading font-bold leading-tight text-[#081D42]">
                          {selectedPost.title}
                        </DialogTitle>
                      </div>

                      <div className="shrink-0 flex flex-row sm:flex-col sm:items-end gap-4 sm:gap-1.5 text-sm text-[#52647D] sm:pt-1">
                        {popupDate && (
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <Calendar className="h-4 w-4 text-[#1769AA]" />
                            <span>{popupDate}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <Clock className="h-4 w-4 text-[#1769AA]" />
                          <span>{selectedPost.readTime} min read</span>
                        </div>
                      </div>
                    </div>
                  </DialogHeader>

                  {/* Down Image */}
                  <div className="relative h-52 sm:h-64 md:h-72 w-full overflow-hidden rounded-xl border border-[#3B82C4]/20">
                    <img
                      src={selectedPost.image}
                      alt={selectedPost.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  {/* Down Sub Heading */}
                  {selectedPost.excerpt && (
                    <h3 className="font-heading text-lg md:text-xl font-semibold text-[#081D42] leading-snug">
                      {selectedPost.excerpt}
                    </h3>
                  )}

                  {/* Body */}
                  {bodyParagraphs.length > 0 && (
                    <div className="space-y-4 text-[#52647D] leading-relaxed font-sans text-base">
                      {bodyParagraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  )}

                  {/* Conclusion */}
                  {conclusion && (
                    <div className="rounded-xl border border-[#3B82C4]/25 bg-[#EFF6FF]/65 p-5 space-y-1.5">
                      <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#1769AA]">
                        Conclusion
                      </p>
                      <p className="font-sans text-sm sm:text-base leading-relaxed text-[#081D42]/90">
                        {conclusion}
                      </p>
                    </div>
                  )}

                  {/* Back button */}
                  <div className="pt-2 flex justify-end">
                    <Button
                      variant="outline"
                      className="font-sans border-[#3B82C4]/30 text-[#081D42] hover:bg-[#EFF6FF] hover:text-[#1769AA]"
                      onClick={handleClosePost}
                    >
                      ← Back to Articles
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
