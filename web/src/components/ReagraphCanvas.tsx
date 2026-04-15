import * as React from "react";
import { createRoot, Root } from "react-dom/client";
import {
  Component,
  ComponentMeta,
  ComponentProps,
  PComponent,
  PropertyTree,
  SizeObject,
} from "@inductiveautomation/perspective-client";
import {
  GraphCanvas,
  GraphNode,
  GraphEdge,
  LayoutTypes,
  lightTheme,
  darkTheme,
  Theme,
} from "reagraph";

export const COMPONENT_ID = "dev.perspective.reagraph.canvas";

// ---------------------------------------------------------------------------
// Prop types
// ---------------------------------------------------------------------------
export interface NodeProp {
  id: string;
  label?: string;
  fill?: string;
  size?: number;
  data?: Record<string, unknown>;
}

export interface EdgeProp {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface ReagraphCanvasProps {
  nodes: NodeProp[];
  edges: EdgeProp[];
  layoutType: LayoutTypes;
  theme: "light" | "dark";
  labelType: "all" | "nodes" | "edges" | "none";
  draggable: boolean;
  animated: boolean;
  cameraMode: "pan" | "rotate" | "orbit";
}

// ---------------------------------------------------------------------------
// InnerGraph — rendered entirely by our bundled React 19 via createRoot.
// Reagraph and react-three/fiber live here, isolated from Perspective's React.
// ---------------------------------------------------------------------------
interface InnerGraphProps extends ReagraphCanvasProps {
  onNodeClick?: (node: GraphNode) => void;
  onEdgeClick?: (edge: GraphEdge) => void;
  onCanvasClick?: (event: MouseEvent) => void;
}

const InnerGraph: React.FC<InnerGraphProps> = (props) => {
  const {
    nodes, edges, layoutType, theme, labelType,
    draggable, animated, cameraMode,
    onNodeClick, onEdgeClick, onCanvasClick,
  } = props;

  const graphTheme: Theme = theme === "light" ? lightTheme : darkTheme;

  const graphNodes: GraphNode[] = (nodes ?? []).map((n) => ({
    id: n.id, label: n.label, fill: n.fill, size: n.size, data: n.data,
  }));

  const graphEdges: GraphEdge[] = (edges ?? []).map((e) => ({
    id: e.id, source: e.source, target: e.target, label: e.label,
  }));

  if (graphNodes.length === 0) {
    return (
      <div className="reagraph-canvas-empty">
        <span>No graph data. Bind <code>nodes</code> and <code>edges</code> props.</span>
      </div>
    );
  }

  return (
    <GraphCanvas
      nodes={graphNodes}
      edges={graphEdges}
      layoutType={layoutType ?? "forceDirected2d"}
      theme={graphTheme}
      labelType={labelType ?? "all"}
      draggable={draggable ?? true}
      animated={animated ?? true}
      cameraMode={cameraMode ?? "pan"}
      onNodeClick={onNodeClick}
      onEdgeClick={onEdgeClick}
      onCanvasClick={onCanvasClick}
    />
  );
};

// ---------------------------------------------------------------------------
// ReagraphCanvas — the Perspective component.
//
// This class extends PerspectiveClient.Component (backed by Perspective's React).
// Its render() method deliberately avoids JSX and calls window.React.createElement
// directly so the elements it returns are created by Perspective's React instance,
// not our bundled React 19. This prevents the "two React instances" conflict.
//
// The actual graph rendering is delegated to InnerGraph via createRoot(), which
// runs in a completely isolated React 19 tree inside the inner div.
// ---------------------------------------------------------------------------
export class ReagraphCanvas extends Component<ComponentProps<ReagraphCanvasProps>> {
  // Plain callback ref — no React.createRef() so there's no React version dependency
  private innerContainer: HTMLDivElement | null = null;
  private react19Root: Root | null = null;

  componentDidMount() {
    if (this.innerContainer) {
      this.react19Root = createRoot(this.innerContainer);
      this.syncGraph();
    }
  }

  componentDidUpdate() {
    this.syncGraph();
  }

  componentWillUnmount() {
    this.react19Root?.unmount();
    this.react19Root = null;
  }

  private handleNodeClick = (node: GraphNode) => {
    if (!this.props.eventsEnabled) return;
    this.props.componentEvents.fireComponentEvent("onNodeClick", {
      nodeId: node.id, label: node.label ?? "", data: (node as any).data ?? {},
    });
  };

  private handleEdgeClick = (edge: GraphEdge) => {
    if (!this.props.eventsEnabled) return;
    this.props.componentEvents.fireComponentEvent("onEdgeClick", {
      edgeId: edge.id, source: edge.source, target: edge.target, label: edge.label ?? "",
    });
  };

  private handleCanvasClick = () => {
    if (!this.props.eventsEnabled) return;
    this.props.componentEvents.fireComponentEvent("onCanvasClick", {});
  };

  private syncGraph() {
    if (!this.react19Root) return;
    const { props } = this.props;
    // React.createElement here uses our bundled React 19 — correct, since this
    // element is consumed by the React 19 createRoot, not Perspective's React.
    this.react19Root.render(
      React.createElement(InnerGraph, {
        ...props,
        onNodeClick: this.handleNodeClick,
        onEdgeClick: this.handleEdgeClick,
        onCanvasClick: this.handleCanvasClick,
      })
    );
  }

  render() {
    const { emit } = this.props;

    // IMPORTANT: Use window.React.createElement (Perspective's React instance)
    // so these elements are compatible with Perspective's rendering tree.
    // Using JSX here would call our bundled React 19 createElement, which would
    // produce elements incompatible with Perspective's React, causing error #31.
    const h = (window as any).React.createElement;

    return h("div",
      {
        ...emit({ classes: ["reagraph-canvas-wrapper"] }),
        style: { width: "100%", height: "100%", position: "relative" },
      },
      h("div", {
        // Callback ref — no React version dependency
        ref: (el: HTMLDivElement | null) => { this.innerContainer = el; },
        style: { width: "100%", height: "100%", position: "absolute", inset: 0 },
      })
    );
  }
}

// ---------------------------------------------------------------------------
// ComponentMeta
// ---------------------------------------------------------------------------
export class ReagraphCanvasMeta implements ComponentMeta {
  getComponentType(): string { return COMPONENT_ID; }
  getViewComponent(): PComponent { return ReagraphCanvas; }
  getDefaultSize(): SizeObject { return { width: 600, height: 400 }; }

  getPropsReducer(tree: PropertyTree): ReagraphCanvasProps {
    return {
      nodes:      tree.readArray("nodes",      []),
      edges:      tree.readArray("edges",      []),
      layoutType: tree.readString("layoutType", "forceDirected2d") as LayoutTypes,
      theme:      tree.readString("theme",      "dark") as "light" | "dark",
      labelType:  tree.readString("labelType",  "all") as "all" | "nodes" | "edges" | "none",
      draggable:  tree.readBoolean("draggable", true),
      animated:   tree.readBoolean("animated",  true),
      cameraMode: tree.readString("cameraMode", "pan") as "pan" | "rotate" | "orbit",
    };
  }
}
