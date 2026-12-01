
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/ui/header";
import { Folder } from "@/components/ui/folder";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Page() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = async () => {
    try {
      const token = sessionStorage.getItem("userToken");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Failed to get projects");

      setProjects(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const addProject = async () => {
    if (!name.trim() || adding) return;

    try {
      setAdding(true);
      const token = sessionStorage.getItem("userToken");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: name.trim() }),
        }
      );

      if (!res.ok) throw new Error("Failed to create project");

      setName("");
      setShowCreate(false);
      await fetchProjects();
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const deleteProject = async () => {
    if (!projectToDelete || deleting) return;

    try {
      setDeleting(true);

      const token = sessionStorage.getItem("userToken");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to delete project");
      }

      toast.success("Project deleted successfully");

      setProjectToDelete(null);
      await fetchProjects();

    } catch (err) {
      console.error(err);
      toast.error("Failed to delete project");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-7xl px-6 pb-10 pt-16 sm:px-8 sm:pt-20 lg:px-12">

        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">
              WORKSPACE
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              All Projects
            </h1>

            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Organize and manage your feature flag projects
            </p>
          </div>

        </div>

        <section>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

            <div
              className={`flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-5 transition-all duration-200 ${
                showCreate
                  ? "border-primary/50 shadow-sm"
                  : "hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
              }`}
            >
              {showCreate ? (
                <div className="flex w-full flex-col gap-4">
                  <div>
                    <h3 className="font-semibold">Create folder</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Give your new project a name
                    </p>
                  </div>

                  <Input
                    autoFocus
                    placeholder="Folder name..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addProject();

                      if (e.key === "Escape") {
                        setShowCreate(false);
                        setName("");
                      }
                    }}
                  />

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={addProject}
                      disabled={!name.trim() || adding}
                    >
                      {adding ? "Creating..." : "Create"}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowCreate(false);
                        setName("");
                      }}
                      disabled={adding}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className="flex min-h-[190px] w-full flex-col items-center justify-center gap-4 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform duration-200 hover:scale-105">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="34"
                      height="34"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 10v8" />
                      <path d="M8 14h8" />
                      <path d="M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2Z" />
                    </svg>
                  </div>

                  <div className="text-center">
                    <p className="text-sm font-semibold">
                      Create Folder
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add a new project
                    </p>
                  </div>
                </button>
              )}
            </div>

            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[250px] animate-pulse rounded-2xl border bg-muted/40"
                />
              ))}

            {!loading &&
              projects.map((project) => {
                const flagCount = project.flags?.length ?? 0;

                return (
                  <div
                    key={project.id}
                    className="group relative flex flex-col items-center justify-center rounded-2xl border bg-card px-4 py-7 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                  >

                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete project"
                      aria-label={`Delete ${project.name}`}
                      className="absolute right-2 top-2 h-8 w-8 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100"
                      onClick={() => setProjectToDelete(project)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>


                    <Link
                      href={`/projects/${project.id}-${project.key}`}
                      className="flex w-full flex-col items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Folder
                        label={project.name}
                        color="#ffc24a"
                        size={1.5}
                        items={[
                          <span key="count" className="text-sm font-medium">
                            {flagCount} {flagCount === 1 ? "Flag" : "Flags"}
                          </span>,
                        ]}
                      />


                      <h3 className="mt-5 w-full truncate text-center text-sm font-semibold tracking-tight">
                        {project.name}
                      </h3>
                    </Link>
                  </div>
                );
              })}
          </div>

          {!loading && projects.length === 0 && (
            <div className="mt-8 text-center text-sm text-muted-foreground">
              Create your first folder to get started.
            </div>
          )}
        </section>
      </main>

      <AlertDialog
        open={!!projectToDelete}
        onOpenChange={(open) => {
          if (!open && !deleting) setProjectToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this project and its associated flags.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                deleteProject();
              }}
              disabled={deleting}
              className="bg-ember-deep text-white hover:bg-ember"
            >
              {deleting ? "Deleting..." : "Delete project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
