"use client";

import { use, useCallback, useEffect, useState } from "react";
import { Header } from "@/components/ui/header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { toast } from "sonner";

export default function FlagPage({ params }) {
  const { slug } = use(params);

  const dashIndex = slug.indexOf("-");
  const projectID = dashIndex === -1 ? slug : slug.slice(0, dashIndex);
  const projectKey = dashIndex === -1 ? "" : slug.slice(dashIndex + 1);

  const [flags, setFlags] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const API = `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectID}/flags`;


  const fetchFlags = useCallback(async () => {
    try {
      const token = sessionStorage.getItem("userToken");
      const res = await fetch(`${API}/`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        cache: "no-store",
      });

      if (!res.ok) throw new Error(`Failed to fetch flags (${res.status})`);

      const data = await res.json();
      const flagList = Array.isArray(data)
        ? data
        : data.flags ?? data.data ?? [];

      setFlags(flagList);
    } catch (error) {
      console.error("Fetch flags error:", error);
      toast.error("Failed to load flags");
      setFlags([]);
    } finally {
      setLoading(false);
    }
  }, [API]);

  useEffect(() => {
    fetchFlags();
  }, [fetchFlags]);

  const addFlag = async () => {
    if (!name.trim() || adding) return;

    try {
      setAdding(true);
      const token = sessionStorage.getItem("userToken");
      const res = await fetch(`${API}/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (!res.ok) throw new Error(`Failed to create flag (${res.status})`);

      setName("");
      toast.success("Flag created successfully");
      await fetchFlags();
    } catch (error) {
      console.error("Create flag error:", error);
      toast.error("Failed to create flag");
    } finally {
      setAdding(false);
    }
  };

  const toggleFlag = async (flag, checked) => {
    if (processingId !== null) return;

    try {
      setProcessingId(flag.id);
      const token = sessionStorage.getItem("userToken");
      const res = await fetch(`${API}/${flag.id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        body: JSON.stringify({ value: checked }),
      });

      if (!res.ok) throw new Error(`Failed to update flag (${res.status})`);

      setFlags((prev) =>
        prev.map((item) =>
          String(item.id) === String(flag.id)
            ? { ...item, value: checked }
            : item
        )
      );

      toast.success(`${flag.name} ${checked ? "enabled" : "disabled"}`);
    } catch (error) {
      console.error("Toggle flag error:", error);
      toast.error("Failed to update flag");
    } finally {
      setProcessingId(null);
    }
  };

  const copyFlagURL = async (flag) => {
    const url = `https://SERVER_PUBLIC_URL/${encodeURIComponent(projectKey)}/${encodeURIComponent(flag.key)}`;

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Flag URL copied!", { description: url });
    } catch (error) {
      console.error("Copy URL error:", error);
      toast.error("Failed to copy URL");
    }
  };

  const deleteFlag = async () => {
    if (!deleteTarget || processingId !== null) return;

    try {
      setProcessingId(deleteTarget.id);
      const token = sessionStorage.getItem("userToken");
      const res = await fetch(`${API}/${deleteTarget.id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
      });

      if (!res.ok) throw new Error(`Failed to delete flag (${res.status})`);

      setFlags((prev) =>
        prev.filter((flag) => String(flag.id) !== String(deleteTarget.id))
      );

      toast.success("Flag deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      console.error("Delete flag error:", error);
      toast.error("Failed to delete flag");
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (value) =>
    value ? new Date(value).toLocaleString() : "—";

  return (<>

  <Header />

        <main className="mx-auto w-full max-w-7xl space-y-8 px-6 pb-10 pt-16 sm:px-8 sm:pt-20 lg:px-12">

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Flags</h1>
        <p className="mt-1 text-muted-foreground">
          Manage all feature flags
        </p>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="New flag name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addFlag();
          }}
        />

        <Button onClick={addFlag} disabled={!name.trim() || adding}>
          {adding ? "Adding..." : "Add flag"}
        </Button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-muted-foreground">
          Loading flags...
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Key</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {flags.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No flags yet. Create your first one above.
                  </TableCell>
                </TableRow>
              ) : (
                flags.map((flag) => (
                  <TableRow key={flag.id}>
                    <TableCell className="font-medium">{flag.name}</TableCell>

                    <TableCell>
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                        {flag.key}
                      </code>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={!!flag.value}
                          disabled={processingId !== null}
                          onCheckedChange={(checked) =>
                            toggleFlag(flag, checked)
                          }
                        />
                        <Badge variant={flag.value ? "default" : "secondary"}>
                          {flag.value ? "On" : "Off"}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatDate(flag.updatedAt)}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyFlagURL(flag)}
                        >
                          Copy URL
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={processingId !== null}
                          onClick={() => setDeleteTarget(flag)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && processingId === null) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete feature flag?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={processingId !== null}>
              Cancel
            </AlertDialogCancel>

            <Button
              variant="destructive"
              onClick={deleteFlag}
              disabled={processingId !== null}
            >
              {processingId !== null ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main></>
  );
}
