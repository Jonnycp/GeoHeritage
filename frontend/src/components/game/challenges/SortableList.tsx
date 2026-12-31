import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Icon } from "@iconify/react";
import type { ReactNode } from "react";

export interface SortableItem {
  id: string;
  label: string;
  extra?: ReactNode;
}

function Row({
  item,
  index,
  disabled,
  tone,
}: {
  item: SortableItem;
  index: number;
  disabled: boolean;
  tone: "idle" | "correct" | "wrong";
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled,
  });
  const toneClass =
    tone === "correct"
      ? "border-[#2d7a4f] bg-[#e6f6ee]"
      : tone === "wrong"
        ? "border-[#e5484d] bg-[#feeceb]"
        : "border-transparent bg-white";

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex touch-none items-center gap-3 rounded-[22px] border-2 px-4 py-3 shadow-soft ${toneClass} ${
        isDragging ? "z-10 scale-[1.02] shadow-lg" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#e2f5f2] font-title font-bold text-secondary-darker">
        {index + 1}
      </span>
      {item.extra}
      <span className="flex-1 font-bold leading-snug">{item.label}</span>
      {!disabled && <Icon icon="lucide:grip-vertical" className="h-5 w-5 text-text-darker" />}
    </li>
  );
}

/** Lista riordinabile con trascinamento (dito, mouse o tastiera). */
export default function SortableList({
  items,
  onChange,
  disabled = false,
  tone = "idle",
}: {
  items: SortableItem[];
  onChange: (items: SortableItem[]) => void;
  disabled?: boolean;
  tone?: "idle" | "correct" | "wrong";
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.id === e.active.id);
    const to = items.findIndex((i) => i.id === e.over!.id);
    onChange(arrayMove(items, from, to));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col gap-2.5">
          {items.map((item, i) => (
            <Row key={item.id} item={item} index={i} disabled={disabled} tone={tone} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
