"use client";

import { useState } from "react";
import Link from "next/link";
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
import { Button } from "@/components/ui";
import { useSession } from "next-auth/react";
import { isHanyaLihat } from "@/lib/hanya-lihat";
import { GripVertical, Edit, Eye, EyeOff } from "lucide-react";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

interface FAQListManagerProps {
  initialFaqs: FAQ[];
}

function SortableFAQItem({ faq }: { faq: FAQ }) {
  const { data: session } = useSession();
  const hanyaLihat = isHanyaLihat(session?.user?.role);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: faq.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-gray-200 bg-white shadow-sm p-4"
    >
      <div className="flex items-center gap-4">
        {!hanyaLihat && (
          <button
            className="cursor-grab touch-none text-gray-400 hover:text-gray-600"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-5 w-5" />
          </button>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-gray-900 line-clamp-1">{faq.question}</h2>
            {faq.published ? (
              <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                <Eye className="h-3 w-3" />
                Terbit
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                <EyeOff className="h-3 w-3" />
                Draf
              </span>
            )}
          </div>
        </div>
        {!hanyaLihat && (
          <Link href={`/admin/faqs/${faq.id}`}>
            <Button variant="outline" size="sm">
              <Edit className="mr-1 h-4 w-4" />
              Ubah
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export function FAQListManager({ initialFaqs }: FAQListManagerProps) {
  const [faqs, setFaqs] = useState<FAQ[]>(initialFaqs);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = faqs.findIndex((faq) => faq.id === active.id);
      const newIndex = faqs.findIndex((faq) => faq.id === over.id);

      const newFaqs = arrayMove(faqs, oldIndex, newIndex);
      setFaqs(newFaqs);

      // Update orders in database
      try {
        await fetch("/api/faqs/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: newFaqs.map((faq, index) => ({
              id: faq.id,
              order: index,
            })),
          }),
        });
      } catch (error) {
        console.error("Error reordering:", error);
        setFaqs(initialFaqs); // Revert on error
      }
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Seret item untuk mengurutkan
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={faqs.map((faq) => faq.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {faqs.map((faq) => (
              <SortableFAQItem key={faq.id} faq={faq} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
