import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TreeView } from "@/components/tree/tree-view";
import type { Person, Relationship } from "@/lib/family/types";

vi.mock("@/lib/family/actions", () => ({
  createTreeExistingRelationshipAction: vi.fn(),
  createTreePersonAction: vi.fn(),
  updatePersonAction: vi.fn(() => vi.fn()),
}));

vi.mock("@xyflow/react", () => ({
  BaseEdge: ({ id }: { id: string }) => <path data-testid={`edge-${id}`} />,
  Background: () => <div data-testid="flow-background" />,
  Controls: () => <div data-testid="flow-controls" />,
  EdgeLabelRenderer: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  Handle: () => <span data-testid="node-handle" />,
  MarkerType: {
    ArrowClosed: "arrowclosed",
  },
  Position: {
    Bottom: "bottom",
    Left: "left",
    Right: "right",
    Top: "top",
  },
  ReactFlow: ({
    edges,
    nodes,
  }: {
    edges?: Array<{
      id: string;
      sourceHandle?: string;
      targetHandle?: string;
      type?: string;
    }>;
    nodes: Array<{
      data?: {
        label?: React.ReactNode;
      };
      id: string;
    }>;
  }) => (
    <div data-testid="react-flow">
      {nodes.map((node) => (
        <div key={node.id}>
          <button>{node.id}</button>
          <div data-testid={`node-label-${node.id}`}>{node.data?.label}</div>
        </div>
      ))}
      {edges?.map((edge) => (
        <span data-testid={`flow-edge-${edge.id}`} key={edge.id}>
          {edge.type}:{edge.sourceHandle}:{edge.targetHandle}
        </span>
      ))}
    </div>
  ),
}));

const people: Person[] = [
  {
    id: "p1",
    tree_id: "tree-1",
    full_name: "Nguyễn Văn A",
    other_names: "Tên khác",
    gender: "Nam",
    birth_date: "1970-01-01",
    death_date: null,
    notes: null,
    hometown: "Hà Nội",
    address: null,
    occupation: "Giáo viên",
    short_bio: null,
    photo_url: null,
  },
];

const relationships: Relationship[] = [];

describe("TreeView", () => {
  it("renders the selected person drawer and contextual add controls", () => {
    render(
      <TreeView
        people={people}
        relationshipTypes={[
          { id: "father", code: "father", label_vi: "Cha" },
          { id: "mother", code: "mother", label_vi: "Mẹ" },
          { id: "child", code: "child", label_vi: "Con" },
          { id: "sibling", code: "sibling", label_vi: "Anh/chị/em ruột" },
          { id: "spouse", code: "spouse", label_vi: "Vợ/chồng" },
        ]}
        relationships={relationships}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Nguyễn Văn A" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Hà Nội")).toBeInTheDocument();
    expect(screen.getByText("Giáo viên")).toBeInTheDocument();
    expect(screen.getByText("Không gian phả hệ")).toBeInTheDocument();
    expect(screen.getByText("Hồ sơ đang chọn")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Thêm cha/mẹ" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Thêm con" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Thêm vợ/chồng" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Thêm anh/chị/em" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Thêm người tự do" }),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText("Họ tên")).toBeInTheDocument();
  });

  it("renders a first-person form when the tree is empty", () => {
    const { container } = render(
      <TreeView people={[]} relationshipTypes={[]} relationships={[]} />,
    );

    expect(
      screen.getByText("Chưa có thành viên trong cây"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Họ tên")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Thêm người đầu tiên" }),
    ).toBeInTheDocument();
    expect(container.querySelector('input[name="mode"]')).toHaveAttribute(
      "value",
      "root",
    );
  });

  it("shows the overview mode with all people by default", () => {
    render(
      <TreeView
        people={[
          people[0],
          {
            ...people[0],
            id: "p2",
            full_name: "Nguyễn Văn B",
          },
          {
            ...people[0],
            id: "p3",
            full_name: "Nguyễn Văn C",
          },
        ]}
        relationships={relationships}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Tổng quan" }),
    ).toHaveClass("btn-primary");
    expect(screen.getByRole("button", { name: "p1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "p2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "p3" })).toBeInTheDocument();
  });

  it("hides add controls in read-only mode", () => {
    render(
      <TreeView
        canEdit={false}
        people={people}
        relationships={relationships}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Nguyễn Văn A" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Thêm con" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Họ tên")).not.toBeInTheDocument();
  });

  it("shows suggested existing people when adding from a selected node", () => {
    render(
      <TreeView
        people={[
          people[0],
          {
            ...people[0],
            id: "p2",
            full_name: "Nguyễn Văn B",
            birth_date: "2010-01-01",
          },
        ]}
        relationshipTypes={[
          { id: "child", code: "child", label_vi: "Con" },
          { id: "spouse", code: "spouse", label_vi: "Vợ/chồng" },
        ]}
        relationships={relationships}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Người đã có" }));

    expect(screen.getByLabelText("Chọn người đã có")).toBeInTheDocument();
    expect(screen.getByText("Gợi ý phù hợp")).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "Nguyễn Văn B - Nhỏ tuổi hơn người đang chọn",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Nối người đã chọn" }),
    ).toBeInTheDocument();
  });

  it("supports adding an existing sibling from the selected node", () => {
    render(
      <TreeView
        people={[
          people[0],
          {
            ...people[0],
            id: "p2",
            full_name: "Nguyễn Văn B",
            birth_date: "1971-01-01",
          },
        ]}
        relationshipTypes={[
          { id: "sibling", code: "sibling", label_vi: "Anh/chị/em ruột" },
        ]}
        relationships={relationships}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Thêm anh/chị/em" }));
    fireEvent.click(screen.getByRole("button", { name: "Người đã có" }));

    expect(screen.getByLabelText("Chọn người đã có")).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "Nguyễn Văn B - Tuổi gần nhau",
      }),
    ).toBeInTheDocument();
  });

  it("uses directional relationship edges in the overview graph", () => {
    render(
      <TreeView
        people={[
          people[0],
          {
            ...people[0],
            id: "p2",
            full_name: "Nguyễn Văn B",
          },
        ]}
        relationships={[
          {
            id: "r1",
            tree_id: "tree-1",
            person_a_id: "p1",
            person_b_id: "p2",
            relationship_type_id: "father",
            relationship_code: "father",
            relationship_label: "Cha",
            notes: null,
          },
        ]}
      />,
    );

    expect(screen.getByTestId("flow-edge-r1")).toHaveTextContent(
      "relationship:source-bottom:target-top",
    );
  });

  it("shows age in the tree node before hometown", () => {
    render(
      <TreeView people={people} relationships={relationships} />,
    );

    const nodeLabel = screen.getByTestId("node-label-p1");

    expect(nodeLabel).toHaveTextContent("56 tuổi");
    expect(nodeLabel).not.toHaveTextContent("Hà Nội");
  });

  it("marks deceased people clearly in the tree node", () => {
    render(
      <TreeView
        people={[
          {
            ...people[0],
            death_date: "2020-01-01",
          },
        ]}
        relationships={relationships}
      />,
    );

    const nodeLabel = screen.getByTestId("node-label-p1");

    expect(nodeLabel).toHaveTextContent("Đã mất");
    expect(nodeLabel.firstElementChild).toHaveClass("opacity-55");
  });

  it("allows editing the selected profile directly from the detail panel", () => {
    render(<TreeView people={people} relationships={relationships} />);

    fireEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));

    expect(screen.getByText("Chỉnh sửa hồ sơ")).toBeInTheDocument();
    expect(screen.getByLabelText("Họ tên")).toHaveValue("Nguyễn Văn A");
    expect(screen.getByLabelText("Đã mất")).not.toBeChecked();
    expect(
      screen.queryByLabelText("Ngày mất"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Đã mất"));

    expect(screen.getByLabelText("Ngày mất")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Lưu hồ sơ" }),
    ).toBeInTheDocument();
  });
});
