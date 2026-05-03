"use client";

import "@xyflow/react/dist/style.css";

import { GenderBadge } from "@/components/people/gender-badge";
import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import {
  createTreeExistingRelationshipAction,
  createTreePersonAction,
  updatePersonAction,
} from "@/lib/family/actions";
import { genderOptions, normalizeGender } from "@/lib/family/gender";
import {
  getPersonTreeSubtitle,
  isPersonDeceased,
} from "@/lib/family/person-display";
import {
  getDefaultTreeSelection,
  type TreePersonAddMode,
} from "@/lib/family/tree-person-form";
import { getExistingPersonSuggestions } from "@/lib/family/tree-relationship-suggestions";
import type { Person, Relationship } from "@/lib/family/types";
import { buildCenteredGraph, buildFullGraph } from "@/lib/tree/build-graph";
import { layoutFamilyGraph } from "@/lib/tree/layout-family-graph";
import {
  buildRelationshipFlowEdges,
  type RelationshipFlowEdgeData,
} from "@/lib/tree/relationship-flow-edges";
import { cn } from "@/lib/utils";
import {
  Background,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Baby,
  Briefcase,
  CalendarDays,
  CirclePlus,
  Heart,
  MapPin,
  Pencil,
  Save,
  UsersRound,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

type RelationshipTypeOption = {
  id: string;
  code: string;
  label_vi: string;
};

type TreeViewProps = {
  canEdit?: boolean;
  people: Person[];
  relationships: Relationship[];
  relationshipTypes?: RelationshipTypeOption[];
};

type PersonNodeData = {
  label: ReactNode;
};

type TreeGraphMode = "overview" | "centered";

const hiddenHandleClassName =
  "!h-2 !w-2 !border-0 !bg-transparent !shadow-none";

function getRelationshipType(
  relationshipTypes: RelationshipTypeOption[],
  code: string,
) {
  return relationshipTypes.find((type) => type.code === code);
}

function PersonGraphNode({ data }: NodeProps<Node<PersonNodeData, "person">>) {
  return (
    <>
      <Handle
        className={hiddenHandleClassName}
        id="target-top"
        isConnectable={false}
        position={Position.Top}
        type="target"
      />
      <Handle
        className={hiddenHandleClassName}
        id="target-left"
        isConnectable={false}
        position={Position.Left}
        type="target"
      />
      <Handle
        className={hiddenHandleClassName}
        id="target-right"
        isConnectable={false}
        position={Position.Right}
        type="target"
      />
      <Handle
        className={hiddenHandleClassName}
        id="source-bottom"
        isConnectable={false}
        position={Position.Bottom}
        type="source"
      />
      <Handle
        className={hiddenHandleClassName}
        id="source-left"
        isConnectable={false}
        position={Position.Left}
        type="source"
      />
      <Handle
        className={hiddenHandleClassName}
        id="source-right"
        isConnectable={false}
        position={Position.Right}
        type="source"
      />
      {data.label}
    </>
  );
}

function RelationshipGraphEdge({
  data,
  id,
  interactionWidth,
  label,
  markerEnd,
  sourceX,
  sourceY,
  style,
  targetX,
  targetY,
}: EdgeProps<Edge<RelationshipFlowEdgeData, "relationship">>) {
  const laneOffset = data?.laneOffset ?? 0;
  const tone = data?.tone ?? "other";
  const isLineage = tone === "lineage";
  const labelX = (sourceX + targetX) / 2 + (isLineage ? laneOffset : 0);
  const labelY = (sourceY + targetY) / 2 + (isLineage ? 0 : laneOffset);
  const path = isLineage
    ? (() => {
        const middleY = (sourceY + targetY) / 2;
        return `M ${sourceX} ${sourceY} C ${sourceX + laneOffset} ${middleY} ${targetX + laneOffset} ${middleY} ${targetX} ${targetY}`;
      })()
    : (() => {
        const middleX = (sourceX + targetX) / 2;
        return `M ${sourceX} ${sourceY} C ${middleX} ${sourceY + laneOffset} ${middleX} ${targetY + laneOffset} ${targetX} ${targetY}`;
      })();

  return (
    <>
      <BaseEdge
        id={id}
        interactionWidth={interactionWidth}
        markerEnd={markerEnd}
        path={path}
        style={style}
      />
      {label ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan border-base-300 bg-base-100/95 text-base-content/70 absolute rounded-full border px-2 py-0.5 text-[11px] font-semibold shadow-sm"
            style={{
              pointerEvents: "all",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

const nodeTypes = {
  person: PersonGraphNode,
};

const edgeTypes = {
  relationship: RelationshipGraphEdge,
};

function PersonDetail({ person }: { person: Person }) {
  const details = [
    person.birth_date ? { icon: CalendarDays, label: person.birth_date } : null,
    person.hometown ? { icon: MapPin, label: person.hometown } : null,
    person.occupation ? { icon: Briefcase, label: person.occupation } : null,
  ].filter(Boolean) as Array<{
    icon: typeof CalendarDays;
    label: string;
  }>;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Hồ sơ đang chọn
        </p>
      </div>
      <div className="flex items-start gap-3">
        <div className="avatar placeholder">
          <div className="bg-primary text-primary-content flex w-14 items-center justify-center rounded-2xl shadow-sm">
            <span>{person.full_name.slice(0, 1).toUpperCase()}</span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">{person.full_name}</h2>
            <GenderBadge compact={false} gender={person.gender} />
          </div>
          {person.other_names ? (
            <p className="text-base-content/60 text-sm">{person.other_names}</p>
          ) : null}
        </div>
      </div>

      {details.length > 0 ? (
        <dl className="space-y-2">
          {details.map((detail) => {
            const Icon = detail.icon;
            return (
              <div
                className="flex items-center gap-2 text-sm"
                key={detail.label}
              >
                <Icon className="text-base-content/50" size={16} />
                <dd>{detail.label}</dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="text-base-content/60 text-sm">
          Chưa có thông tin ngày sinh, quê quán hoặc nghề nghiệp.
        </p>
      )}
    </div>
  );
}

function SelectedPersonEditForm({
  onCancel,
  person,
}: {
  onCancel: () => void;
  person: Person;
}) {
  const [isDeceased, setIsDeceased] = useState(isPersonDeceased(person));
  const action = updatePersonAction.bind(null, person.id);

  return (
    <ToastActionForm
      action={action}
      className="space-y-4"
      pendingMessage="Đang lưu hồ sơ..."
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
            Chỉnh sửa hồ sơ
          </p>
          <h3 className="text-lg font-semibold">{person.full_name}</h3>
        </div>
        <button
          className="btn btn-ghost btn-sm btn-square"
          onClick={onCancel}
          title="Huỷ chỉnh sửa"
          type="button"
        >
          <X size={16} />
        </button>
      </div>

      <fieldset className="fieldset bg-base-200/60 border-base-300 rounded-2xl border p-3">
        <legend className="fieldset-legend">Thông tin cơ bản</legend>
        <div className="grid gap-3">
          <label className="form-control">
            <span className="label-text">Họ tên</span>
            <input
              aria-label="Họ tên"
              className="input input-bordered input-sm w-full"
              defaultValue={person.full_name}
              name="full_name"
              required
            />
          </label>
          <label className="form-control">
            <span className="label-text">Tên khác</span>
            <input
              className="input input-bordered input-sm w-full"
              defaultValue={person.other_names ?? ""}
              name="other_names"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text">Giới tính</span>
              <select
                className="select select-bordered select-sm w-full"
                defaultValue={normalizeGender(person.gender)}
                name="gender"
              >
                {genderOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-control">
              <span className="label-text">Ngày sinh</span>
              <input
                className="input input-bordered input-sm w-full"
                defaultValue={person.birth_date ?? ""}
                name="birth_date"
                type="date"
              />
            </label>
          </div>
          <label className="label cursor-pointer justify-start gap-3">
            <input
              checked={isDeceased}
              className="checkbox checkbox-sm checkbox-neutral"
              onChange={(event) => setIsDeceased(event.target.checked)}
              type="checkbox"
            />
            <span className="label-text">Đã mất</span>
          </label>
          {isDeceased ? (
            <label className="form-control">
              <span className="label-text">Ngày mất</span>
              <input
                aria-label="Ngày mất"
                className="input input-bordered input-sm w-full"
                defaultValue={person.death_date ?? ""}
                name="death_date"
                required
                type="date"
              />
            </label>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="fieldset bg-base-200/60 border-base-300 rounded-2xl border p-3">
        <legend className="fieldset-legend">Thông tin thêm</legend>
        <div className="grid gap-3">
          <label className="form-control">
            <span className="label-text">Quê quán</span>
            <input
              className="input input-bordered input-sm w-full"
              defaultValue={person.hometown ?? ""}
              name="hometown"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Địa chỉ</span>
            <input
              className="input input-bordered input-sm w-full"
              defaultValue={person.address ?? ""}
              name="address"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Nghề nghiệp</span>
            <input
              className="input input-bordered input-sm w-full"
              defaultValue={person.occupation ?? ""}
              name="occupation"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Link ảnh</span>
            <input
              className="input input-bordered input-sm w-full"
              defaultValue={person.photo_url ?? ""}
              name="photo_url"
              type="url"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Tiểu sử ngắn</span>
            <textarea
              className="textarea textarea-bordered min-h-20 w-full"
              defaultValue={person.short_bio ?? ""}
              name="short_bio"
            />
          </label>
          <label className="form-control">
            <span className="label-text">Ghi chú</span>
            <textarea
              className="textarea textarea-bordered min-h-20 w-full"
              defaultValue={person.notes ?? ""}
              name="notes"
            />
          </label>
        </div>
      </fieldset>

      <div className="flex gap-2">
        <button
          className="btn btn-outline btn-sm flex-1 rounded-xl"
          onClick={onCancel}
          type="button"
        >
          Huỷ
        </button>
        <ToastSubmitButton
          className="btn btn-primary btn-sm flex-1 rounded-xl"
          pendingLabel="Đang lưu..."
        >
          <Save size={16} />
          Lưu hồ sơ
        </ToastSubmitButton>
      </div>
    </ToastActionForm>
  );
}

function TreePersonForm({
  addMode,
  people,
  relationships,
  selectedPersonId,
  relationshipTypes,
  submitLabel,
}: {
  addMode: TreePersonAddMode;
  people: Person[];
  relationships: Relationship[];
  selectedPersonId: string;
  relationshipTypes: RelationshipTypeOption[];
  submitLabel: string;
}) {
  const [entryMode, setEntryMode] = useState<"new" | "existing">("new");
  const childType = getRelationshipType(relationshipTypes, "child");
  const spouseType = getRelationshipType(relationshipTypes, "spouse");
  const siblingType = getRelationshipType(relationshipTypes, "sibling");
  const parentTypes = relationshipTypes.filter((type) =>
    ["father", "mother"].includes(type.code),
  );
  const canUseExisting = addMode !== "root" && people.length > 1;
  const relationshipCode =
    addMode === "child"
      ? (childType?.code ?? "")
      : addMode === "spouse"
        ? (spouseType?.code ?? "")
        : addMode === "sibling"
          ? (siblingType?.code ?? "")
          : "";
  const existingSuggestions = useMemo(
    () =>
      addMode === "root"
        ? []
        : getExistingPersonSuggestions({
            mode: addMode,
            selectedPersonId,
            people,
            relationships,
          }),
    [addMode, people, relationships, selectedPersonId],
  );
  const suggestedPeople = existingSuggestions.filter(
    (suggestion) => suggestion.isSuggested,
  );
  const otherPeople = existingSuggestions.filter(
    (suggestion) => !suggestion.isSuggested,
  );

  if (canUseExisting && entryMode === "existing") {
    return (
      <div
        className="space-y-3"
        key={`${addMode}-${selectedPersonId}-existing`}
      >
        <div className="tabs tabs-box">
          <button
            className="tab"
            onClick={() => setEntryMode("new")}
            type="button"
          >
            Người mới
          </button>
          <button className="tab tab-active" type="button">
            Người đã có
          </button>
        </div>
        <ToastActionForm
          action={createTreeExistingRelationshipAction}
          className="bg-base-200 grid gap-3 rounded-lg p-3"
          pendingMessage="Đang nối người đã chọn..."
        >
          <input name="mode" type="hidden" value={addMode} />
          <input
            name="selected_person_id"
            type="hidden"
            value={selectedPersonId}
          />
          {addMode === "parent" ? (
            <label className="form-control">
              <span className="label-text">Quan hệ</span>
              <select
                className="select select-bordered select-sm"
                defaultValue={parentTypes[0]?.code ?? "father"}
                name="relationship_code"
                required
              >
                {parentTypes.map((type) => (
                  <option key={type.id} value={type.code}>
                    {type.label_vi}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <input
              name="relationship_code"
              type="hidden"
              value={relationshipCode}
            />
          )}

          <label className="form-control">
            <span className="label-text">Chọn người đã có</span>
            {suggestedPeople.length > 0 ? (
              <span className="text-base-content/60 mb-1 text-xs font-medium">
                Gợi ý phù hợp
              </span>
            ) : null}
            <select
              aria-label="Chọn người đã có"
              className="select select-bordered select-sm"
              name="existing_person_id"
              required
            >
              <option value="">Chọn người trong cây</option>
              {suggestedPeople.length > 0 ? (
                <optgroup label="Gợi ý phù hợp">
                  {suggestedPeople.map((suggestion) => (
                    <option
                      key={suggestion.person.id}
                      value={suggestion.person.id}
                    >
                      {suggestion.person.full_name} - {suggestion.reason}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {otherPeople.length > 0 ? (
                <optgroup label="Tất cả người còn lại">
                  {otherPeople.map((suggestion) => (
                    <option
                      key={suggestion.person.id}
                      value={suggestion.person.id}
                    >
                      {suggestion.person.full_name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
          </label>
          {existingSuggestions.length === 0 ? (
            <p className="text-base-content/60 text-sm">
              Chưa có người phù hợp để nối quan hệ này.
            </p>
          ) : null}
          <ToastSubmitButton
            className="btn btn-primary btn-sm"
            disabled={existingSuggestions.length === 0}
            pendingLabel="Đang nối..."
            type="submit"
          >
            <CirclePlus size={16} />
            Nối người đã chọn
          </ToastSubmitButton>
        </ToastActionForm>
      </div>
    );
  }

  return (
    <div className="space-y-3" key={`${addMode}-${selectedPersonId}-new`}>
      {canUseExisting ? (
        <div className="tabs tabs-box">
          <button className="tab tab-active" type="button">
            Người mới
          </button>
          <button
            className="tab"
            onClick={() => setEntryMode("existing")}
            type="button"
          >
            Người đã có
          </button>
        </div>
      ) : null}
      <ToastActionForm
        action={createTreePersonAction}
        className="bg-base-200 grid gap-3 rounded-lg p-3"
        pendingMessage="Đang thêm người vào cây..."
      >
        <input name="mode" type="hidden" value={addMode} />
        <input
          name="selected_person_id"
          type="hidden"
          value={selectedPersonId}
        />
        {addMode === "parent" ? (
          <label className="form-control">
            <span className="label-text">Quan hệ</span>
            <select
              className="select select-bordered select-sm"
              defaultValue={parentTypes[0]?.code ?? "father"}
              name="relationship_code"
              required
            >
              {parentTypes.map((type) => (
                <option key={type.id} value={type.code}>
                  {type.label_vi}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input
            name="relationship_code"
            type="hidden"
            value={relationshipCode}
          />
        )}

        <label className="form-control">
          <span className="label-text">Họ tên</span>
          <input
            aria-label="Họ tên"
            className="input input-bordered input-sm"
            name="full_name"
            required
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text">Giới tính</span>
            <select
              className="select select-bordered select-sm"
              defaultValue={normalizeGender(null)}
              name="gender"
            >
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control">
            <span className="label-text">Ngày sinh</span>
            <input
              className="input input-bordered input-sm"
              name="birth_date"
              type="date"
            />
          </label>
        </div>
        <label className="form-control">
          <span className="label-text">Quê quán</span>
          <input className="input input-bordered input-sm" name="hometown" />
        </label>
        <ToastSubmitButton
          className="btn btn-primary btn-sm"
          pendingLabel="Đang thêm..."
        >
          <CirclePlus size={16} />
          {submitLabel}
        </ToastSubmitButton>
      </ToastActionForm>
    </div>
  );
}

function EmptyTreeState({
  canEdit,
  relationshipTypes,
}: {
  canEdit: boolean;
  relationshipTypes: RelationshipTypeOption[];
}) {
  return (
    <div className="bg-base-100 border-base-300 grid min-h-[620px] place-items-center rounded-lg border border-dashed p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <div className="bg-primary/10 text-primary mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full">
            <UsersRound size={28} />
          </div>
          <h2 className="text-xl font-semibold">
            Chưa có thành viên trong cây
          </h2>
          <p className="text-base-content/60 mt-1 text-sm">
            {canEdit
              ? "Thêm người đầu tiên để bắt đầu dựng cây gia phả."
              : "Cây gia phả này chưa có thành viên được chia sẻ."}
          </p>
        </div>
        {canEdit ? (
          <TreePersonForm
            addMode="root"
            people={[]}
            relationshipTypes={relationshipTypes}
            relationships={[]}
            selectedPersonId=""
            submitLabel="Thêm người đầu tiên"
          />
        ) : null}
      </div>
    </div>
  );
}

export function TreeView({
  canEdit = true,
  people,
  relationships,
  relationshipTypes = [],
}: TreeViewProps) {
  const [selectedPersonId, setSelectedPersonId] = useState(people[0]?.id ?? "");
  const [addMode, setAddMode] = useState<TreePersonAddMode>("child");
  const [graphMode, setGraphMode] = useState<TreeGraphMode>("overview");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const centerPersonId = getDefaultTreeSelection(people, selectedPersonId);
  const peopleById = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [people],
  );
  const selectedPerson = peopleById.get(centerPersonId) ?? null;
  const selectPerson = (personId: string) => {
    setSelectedPersonId(personId);
    setIsEditingProfile(false);
  };

  const graph = useMemo(
    () =>
      graphMode === "overview"
        ? buildFullGraph({ people, relationships })
        : buildCenteredGraph({
            centerPersonId,
            people,
            relationships,
            radius: 1,
          }),
    [centerPersonId, graphMode, people, relationships],
  );

  const nodePositions = useMemo(
    () =>
      new Map(
        layoutFamilyGraph({
          nodes: graph.nodes,
          relationships,
        }).map((position) => [position.id, position]),
      ),
    [graph.nodes, relationships],
  );
  const nodes: Node<PersonNodeData>[] = graph.nodes.map((node) => {
    const person = peopleById.get(node.id);
    const isCenter = node.id === centerPersonId;
    const isDeceased = person ? isPersonDeceased(person) : false;
    const subtitle = person ? getPersonTreeSubtitle(person) : "Thành viên";
    const position = nodePositions.get(node.id) ?? {
      id: node.id,
      x: 0,
      y: node.depth * 190,
    };

    return {
      id: node.id,
      type: "person",
      position: { x: position.x, y: position.y },
      data: {
        label: (
          <div
            className={cn(
              "border-base-300 bg-base-100/95 min-w-52 rounded-2xl border p-2.5 text-left shadow-sm backdrop-blur transition",
              isCenter && "border-primary shadow-md",
              isDeceased && "opacity-55 grayscale",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-semibold",
                  isCenter
                    ? "bg-primary text-primary-content"
                    : "bg-base-200 text-base-content",
                )}
              >
                {node.label.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="block truncate font-medium">
                    {node.label}
                  </span>
                  <GenderBadge gender={person?.gender} />
                  {isDeceased ? (
                    <span className="badge badge-neutral badge-outline badge-xs">
                      Đã mất
                    </span>
                  ) : null}
                </span>
                <span className="text-base-content/60 block truncate text-xs">
                  {subtitle}
                </span>
              </span>
            </div>
          </div>
        ),
      },
      className: cn(
        "!border-0 !bg-transparent !p-0 !text-base-content !shadow-none",
      ),
    };
  });

  const edges: Edge<RelationshipFlowEdgeData>[] = buildRelationshipFlowEdges({
    graphEdges: graph.edges,
    nodePositions,
    relationships,
  });

  if (people.length === 0) {
    return (
      <EmptyTreeState canEdit={canEdit} relationshipTypes={relationshipTypes} />
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className="border-base-300 bg-base-100 overflow-hidden rounded-2xl border shadow-sm">
        <div className="border-base-300 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div>
            <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
              Không gian phả hệ
            </p>
            <h2 className="text-lg font-semibold">Cây quan hệ tổng quan</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-neutral badge-outline">
              {people.length} thành viên
            </span>
            <span className="badge badge-neutral badge-outline">
              {relationships.length} quan hệ
            </span>
          </div>
        </div>

        <div className="genealogy-canvas relative h-[680px] overflow-hidden">
          <div className="border-base-300 bg-base-100/95 absolute top-4 right-4 left-4 z-10 flex flex-col gap-3 rounded-2xl border p-3 shadow-md backdrop-blur lg:flex-row lg:items-end lg:justify-between">
            <div className="join">
              <button
                className={cn(
                  "btn join-item btn-sm",
                  graphMode === "overview" ? "btn-primary" : "btn-outline",
                )}
                onClick={() => setGraphMode("overview")}
                type="button"
              >
                Tổng quan
              </button>
              <button
                className={cn(
                  "btn join-item btn-sm",
                  graphMode === "centered" ? "btn-primary" : "btn-outline",
                )}
                onClick={() => setGraphMode("centered")}
                type="button"
              >
                Theo người trung tâm
              </button>
            </div>
            {graphMode !== "overview" && (
              <label className="form-control w-full lg:max-w-xs">
                <select
                className="select select-bordered select-sm bg-base-100"
                onChange={(event) => {
                  selectPerson(event.target.value);
                  setGraphMode("centered");
                }}
                value={centerPersonId}
                >
                  {people.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.full_name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <ReactFlow
            edges={edges}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={{ padding: 0.28 }}
            minZoom={0.25}
            nodes={nodes}
            nodeTypes={nodeTypes}
            nodesConnectable={false}
            nodesDraggable={false}
            onNodeClick={(_event, node) => selectPerson(node.id)}
          >
            <Background color="#d8dee6" gap={22} />
            <Controls />
          </ReactFlow>
        </div>
      </section>

      <aside className="border-base-300 bg-base-100 rounded-2xl border p-4 shadow-sm xl:sticky xl:top-24 xl:self-start">
        {selectedPerson ? (
          <div className="space-y-5">
            {isEditingProfile && canEdit ? (
              <SelectedPersonEditForm
                onCancel={() => setIsEditingProfile(false)}
                person={selectedPerson}
              />
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <PersonDetail person={selectedPerson} />
                  {canEdit ? (
                    <button
                      className="btn btn-outline btn-sm rounded-xl"
                      onClick={() => setIsEditingProfile(true)}
                      type="button"
                    >
                      <Pencil size={16} />
                      Chỉnh sửa
                    </button>
                  ) : null}
                </div>
                <div className="divider my-0" />
              </>
            )}
            {canEdit && !isEditingProfile ? (
              <div className="space-y-3">
                <div>
                  <h3 className="font-medium">Thêm người từ vị trí này</h3>
                  <p className="text-base-content/60 text-sm">
                    {`Người mới sẽ được nối quan hệ với ${selectedPerson.full_name}.`}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    className={cn(
                      "btn btn-sm rounded-xl",
                      addMode === "parent" ? "btn-primary" : "btn-outline",
                    )}
                    onClick={() => setAddMode("parent")}
                    type="button"
                  >
                    <UsersRound size={16} />
                    Thêm cha/mẹ
                  </button>
                  <button
                    className={cn(
                      "btn btn-sm rounded-xl",
                      addMode === "child" ? "btn-primary" : "btn-outline",
                    )}
                    onClick={() => setAddMode("child")}
                    type="button"
                  >
                    <Baby size={16} />
                    Thêm con
                  </button>
                  <button
                    className={cn(
                      "btn btn-sm rounded-xl",
                      addMode === "spouse" ? "btn-primary" : "btn-outline",
                    )}
                    onClick={() => setAddMode("spouse")}
                    type="button"
                  >
                    <Heart size={16} />
                    Thêm vợ/chồng
                  </button>
                  <button
                    className={cn(
                      "btn btn-sm rounded-xl",
                      addMode === "sibling" ? "btn-primary" : "btn-outline",
                    )}
                    onClick={() => setAddMode("sibling")}
                    type="button"
                  >
                    <UsersRound size={16} />
                    Thêm anh/chị/em
                  </button>
                </div>
                <TreePersonForm
                  addMode={addMode}
                  people={people}
                  relationshipTypes={relationshipTypes}
                  relationships={relationships}
                  selectedPersonId={centerPersonId}
                  submitLabel="Lưu người mới"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
