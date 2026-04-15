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
import { Html } from "@react-three/drei";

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

export interface NodeCardStyle {
  width?: number;
  background?: string;
  headerBackground?: string;
  headerColor?: string;
  bodyColor?: string;
  borderColor?: string;
  borderRadius?: number;
  fontSize?: number;
  padding?: number;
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
  nodeDisplayType: "default" | "card";
  nodeCard: NodeCardStyle;
}

// ---------------------------------------------------------------------------
// NodeCard — rendered by Html inside the React 19 / r3f canvas
// ---------------------------------------------------------------------------
interface NodeCardProps {
  node: any; // InternalGraphNode — typed as any to avoid importing internal types
  style: NodeCardStyle;
}

const NodeCard: React.FC<NodeCardProps> = ({ node, style }) => {
  const s: Required<NodeCardStyle> = {
    width:            style.width            ?? 160,
    background:       style.background       ?? "#1e1e2e",
    headerBackground: style.headerBackground ?? "#2a2a3e",
    headerColor:      style.headerColor      ?? "#ffffff",
    bodyColor:        style.bodyColor        ?? "#cccccc",
    borderColor:      style.borderColor      ?? "#444466",
    borderRadius:     style.borderRadius     ?? 6,
    fontSize:         style.fontSize         ?? 12,
    padding:          style.padding          ?? 6,
  };

  const dataEntries = Object.entries((node.data as Record<string, unknown>) ?? {});

  return (
    // distanceFactor makes the card scale with zoom, like a normal node
    <Html center distanceFactor={120}>
      <div
        style={{
          width: s.width,
          background: s.background,
          border: `1px solid ${s.borderColor}`,
          borderRadius: s.borderRadius,
          overflow: "hidden",
          fontFamily: "sans-serif",
          fontSize: s.fontSize,
          cursor: "pointer",
          userSelect: "none",
          boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
          pointerEvents: "none",  // Pass events through to canvas so drag works
        }}
      >
        {/* Header */}
        <div style={{
          background: s.headerBackground,
          color: s.headerColor,
          padding: `${s.padding}px ${s.padding * 1.5}px`,
          fontWeight: "bold",
          textAlign: "center",
          borderBottom: `1px solid ${s.borderColor}`,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}>
          {node.label ?? node.id}
        </div>

        {/* Data rows */}
        {dataEntries.length > 0 && (
          <div style={{
            padding: s.padding,
            color: s.bodyColor,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}>
            {dataEntries.map(([key, value]) => (
              <div key={key} style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
                lineHeight: 1.4,
              }}>
                <span style={{ opacity: 0.65, flexShrink: 0 }}>{key}:</span>
                <span style={{
                  textAlign: "right",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "65%",
                }}>
                  {String(value)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Html>
  );
};

// ---------------------------------------------------------------------------
// InnerGraph — rendered entirely by our bundled React 19 via createRoot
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
    nodeDisplayType, nodeCard,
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

  // When using card nodes, hide reagraph's built-in label since the card
  // already shows it, and use a transparent fill so no sphere is visible.
  const isCard = nodeDisplayType === "card";

  return (
    <GraphCanvas
      nodes={graphNodes}
      edges={graphEdges}
      layoutType={layoutType ?? "forceDirected2d"}
      theme={graphTheme}
      labelType={isCard ? "none" : (labelType ?? "nodes")}
      draggable={draggable ?? true}
      animated={animated ?? true}
      cameraMode={cameraMode ?? "pan"}
      onNodeClick={onNodeClick}
      onEdgeClick={onEdgeClick}
      onCanvasClick={onCanvasClick}
      // Custom node renderer — only active when nodeDisplayType === "card"
      renderNode={isCard ? ({ node, opacity }) => (
        <group>
          {/* Transparent box behind the card — receives pointer events for
               click and drag since the Html card has pointerEvents:none */}
          <mesh
            onClick={() => onNodeClick?.(node as unknown as GraphNode)}
          >
            <boxGeometry args={[14, 10, 0.1]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
          <NodeCard
            node={node}
            style={nodeCard ?? {}}
          />
        </group>
      ) : undefined}
    />
  );
};

// ---------------------------------------------------------------------------
// ReagraphCanvas — Perspective component shell (see earlier comment re: React isolation)
// ---------------------------------------------------------------------------
export class ReagraphCanvas extends Component<ComponentProps<ReagraphCanvasProps>> {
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
    const h = (window as any).React.createElement;
    return h("div",
      {
        ...emit({ classes: ["reagraph-canvas-wrapper"] }),
        style: { width: "100%", height: "100%", position: "relative" },
      },
      h("div", {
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
      nodes:           tree.readArray("nodes",           []),
      edges:           tree.readArray("edges",           []),
      layoutType:      tree.readString("layoutType",      "forceDirected2d") as LayoutTypes,
      theme:           tree.readString("theme",           "dark") as "light" | "dark",
      labelType:       tree.readString("labelType",       "nodes") as "all" | "nodes" | "edges" | "none",
      draggable:       tree.readBoolean("draggable",      true),
      animated:        tree.readBoolean("animated",       true),
      cameraMode:      tree.readString("cameraMode",      "pan") as "pan" | "rotate" | "orbit",
      nodeDisplayType: tree.readString("nodeDisplayType", "default") as "default" | "card",
      nodeCard:        tree.readObject("nodeCard",        {}) as NodeCardStyle,
    };
  }
}
