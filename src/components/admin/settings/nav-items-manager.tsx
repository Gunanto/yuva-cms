"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Input, Label, Card, CardContent, Select, Switch } from "@/components/ui";
import { Plus, GripVertical, Pencil, Trash2, X, ExternalLink, Link as LinkIcon, Layers } from "lucide-react";
import { NavItemType } from "@/lib/validations";

interface Page {
  id: string;
  title: string;
  slug: string;
}

interface NavItem {
  id: string;
  title: string;
  href: string | null;
  type: NavItemType;
  order: number;
  isProtected: boolean;
  openInNewTab: boolean;
  pageId: string | null;
  page: Page | null;
}

interface NavItemsManagerProps {
  initialItems: NavItem[];
  services: Page[]; // Keep prop name for compatibility
}

function SortableNavItem({
  item,
  onEdit,
  onDelete,
}: {
  item: NavItem;
  onEdit: (item: NavItem) => void;
  onDelete: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getTypeIcon = () => {
    switch (item.type) {
      case "EXTERNAL":
        return <ExternalLink className="h-4 w-4 text-blue-500" />;
      case "PAGE":
        return <Layers className="h-4 w-4 text-purple-500" />;
      default:
        return <LinkIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTypeLabel = () => {
    switch (item.type) {
      case "EXTERNAL":
        return "Tautan Eksternal";
      case "PAGE":
        return "Halaman";
      default:
        return "Tautan Internal";
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3"
    >
      <button
        className="cursor-grab touch-none text-gray-400 hover:text-gray-600"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <div className="flex flex-1 items-center gap-3">
        {getTypeIcon()}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{item.title}</span>
            {item.isProtected && (
              <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                Terlindungi
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{getTypeLabel()}</span>
            {item.href && <span>• {item.href}</span>}
            {item.page && <span>• /{item.page.slug}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(item)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        {!item.isProtected && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(item.id)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function NavItemsManager({ initialItems, services: pages }: NavItemsManagerProps) {
  const [items, setItems] = useState<NavItem[]>(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<NavItem | null>(null);
  const [loading, setLoading] = useState(false);

  // Form state
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<NavItemType>("INTERNAL");
  const [formHref, setFormHref] = useState("");
  const [formPageId, setFormPageId] = useState("");
  const [formOpenInNewTab, setFormOpenInNewTab] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const resetForm = () => {
    setFormTitle("");
    setFormType("INTERNAL");
    setFormHref("");
    setFormPageId("");
    setFormOpenInNewTab(false);
    setEditingItem(null);
    setShowForm(false);
  };

  const openEditForm = (item: NavItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormType(item.type);
    setFormHref(item.href || "");
    setFormPageId(item.pageId || "");
    setFormOpenInNewTab(item.openInNewTab);
    setShowForm(true);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);

      // Update orders in database
      try {
        await fetch("/api/nav-items/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: newItems.map((item, index) => ({
              id: item.id,
              order: index,
            })),
          }),
        });
      } catch (error) {
        console.error("Error reordering:", error);
        setItems(items); // Revert on error
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        title: formTitle,
        type: formType,
        href: formType === "PAGE" ? null : formHref || null,
        pageId: formType === "PAGE" ? formPageId : null,
        openInNewTab: formType === "EXTERNAL" ? formOpenInNewTab : false,
      };

      if (editingItem) {
        const response = await fetch(`/api/nav-items/${editingItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Failed to update");
        const updated = await response.json();
        setItems(items.map((item) => (item.id === editingItem.id ? updated : item)));
      } else {
        const response = await fetch("/api/nav-items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Failed to create");
        const created = await response.json();
        setItems([...items, created]);
      }

      resetForm();
    } catch (error) {
      console.error("Error saving nav item:", error);
      alert("Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus item menu ini?")) return;

    try {
      const response = await fetch(`/api/nav-items/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete");
      }
      setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Error deleting:", error);
      alert(error instanceof Error ? error.message : "Gagal menghapus");
    }
  };

  // Filter out pages that are already linked to a nav item
  const availablePages = pages.filter(
    (page) =>
      !items.some(
        (item) => item.pageId === page.id && item.id !== editingItem?.id
      )
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Seret item untuk mengurutkan menu navigasi
        </p>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Item
        </Button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                {editingItem ? "Ubah Item Menu" : "Item Menu Baru"}
              </h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Judul menu"
                  required
                />
              </div>

              <div>
                <Label htmlFor="type">Jenis</Label>
                <Select
                  id="type"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as NavItemType)}
                  disabled={editingItem?.isProtected}
                >
                  <option value="INTERNAL">Tautan Internal (/nama-halaman)</option>
                  <option value="EXTERNAL">Tautan Eksternal (https://...)</option>
                  <option value="PAGE">Halaman (Menu Dropdown)</option>
                </Select>
              </div>

              {formType === "PAGE" ? (
                <div>
                  <Label htmlFor="pageId">Pilih Halaman</Label>
                  <Select
                    id="pageId"
                    value={formPageId}
                    onChange={(e) => setFormPageId(e.target.value)}
                    required
                  >
                    <option value="">Pilih halaman...</option>
                    {availablePages.map((page) => (
                      <option key={page.id} value={page.id}>
                        {page.title}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : (
                <div>
                  <Label htmlFor="href">
                    {formType === "EXTERNAL" ? "URL" : "Jalur"}
                  </Label>
                  <Input
                    id="href"
                    value={formHref}
                    onChange={(e) => setFormHref(e.target.value)}
                    placeholder={
                      formType === "EXTERNAL"
                        ? "https://contoh.com"
                        : "/nama-halaman"
                    }
                    required
                  />
                </div>
              )}

              {formType === "EXTERNAL" && (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={formOpenInNewTab}
                    onChange={(e) => setFormOpenInNewTab(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">Buka di tab baru</span>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Batal
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Menyimpan..." : editingItem ? "Perbarui" : "Tambah"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Sortable List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {items.map((item) => (
              <SortableNavItem
                key={item.id}
                item={item}
                onEdit={openEditForm}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {items.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-500">Belum ada item menu</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Item Pertama
          </Button>
        </div>
      )}
    </div>
  );
}
