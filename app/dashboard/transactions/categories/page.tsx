"use client";

import React from "react"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Loader2, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";
import type { TransactionCategory } from "@/lib/types";

const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", color: "#ef4444" },
  { name: "Transportation", color: "#f97316" },
  { name: "Shopping", color: "#eab308" },
  { name: "Entertainment", color: "#22c55e" },
  { name: "Bills & Utilities", color: "#3b82f6" },
  { name: "Healthcare", color: "#8b5cf6" },
  { name: "Salary", color: "#10b981" },
  { name: "Investment", color: "#6366f1" },
];

export default function CategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<TransactionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [newCategory, setNewCategory] = useState({ name: "", color: "#3b82f6" });

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login");
      return;
    }

    const { data } = await supabase
      .from("transaction_categories")
      .select("*")
      .eq("user_id", user.id)
      .order("name", { ascending: true });

    setCategories(data || []);
    setLoading(false);
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    setAdding(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      const { error: insertError } = await supabase
        .from("transaction_categories")
        .insert({
          user_id: user.id,
          name: newCategory.name.trim(),
          color: newCategory.color,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setError("A category with this name already exists");
        } else {
          setError("Failed to add category");
        }
      } else {
        setNewCategory({ name: "", color: "#3b82f6" });
        fetchCategories();
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const supabase = createClient();
    
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    await supabase
      .from("transaction_categories")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    setCategories(categories.filter((c) => c.id !== id));
    setDeleting(null);
  };

  const handleAddDefaults = async () => {
    setAdding(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login");
      return;
    }

    const existingNames = categories.map((c) => c.name.toLowerCase());
    const toAdd = DEFAULT_CATEGORIES.filter(
      (d) => !existingNames.includes(d.name.toLowerCase())
    );

    if (toAdd.length > 0) {
      await supabase.from("transaction_categories").insert(
        toAdd.map((cat) => ({
          user_id: user.id,
          name: cat.name,
          color: cat.color,
        }))
      );
      fetchCategories();
    }

    setAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/transactions">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Transaction Categories
          </h1>
          <p className="text-muted-foreground">
            Organize your transactions with custom categories
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Category */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Category</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Category Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Groceries"
                  value={newCategory.name}
                  onChange={(e) =>
                    setNewCategory({ ...newCategory, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="color"
                    type="color"
                    value={newCategory.color}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, color: e.target.value })
                    }
                    className="h-10 w-20 cursor-pointer p-1"
                  />
                  <span className="text-sm text-muted-foreground">
                    {newCategory.color}
                  </span>
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={adding || !newCategory.name.trim()}>
                {adding ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Add Category
              </Button>
            </form>

            <div className="mt-6 border-t pt-6">
              <p className="mb-3 text-sm text-muted-foreground">
                Or add commonly used categories:
              </p>
              <Button
                variant="outline"
                onClick={handleAddDefaults}
                disabled={adding}
              >
                {adding ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Add Default Categories
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Category List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Categories</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : categories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Tag className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  No categories yet
                </p>
                <p className="text-xs text-muted-foreground">
                  Add categories to organize your transactions
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between rounded-lg bg-muted/50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: category.color || "#3b82f6" }}
                      />
                      <span className="font-medium text-foreground">
                        {category.name}
                      </span>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete category?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will delete the category &quot;{category.name}&quot;.
                            Transactions using this category will become
                            uncategorized.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(category.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deleting === category.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Delete"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
