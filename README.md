# reagraph-perspective-module

An Ignition Perspective module that adds a **reagraph** WebGL graph
visualization component to the Designer component palette.

## Prerequisites

| Tool | Version |
|------|---------|
| JDK  | 17 (compiles to Java 11 bytecode) |
| Gradle | 8.x (via wrapper) |
| Node.js | 18+ |
| Ignition | 8.1.45+ |

## Quick Start

```bash
# 1. Clone and enter the project
git clone <your-repo-url>
cd reagraph-perspective-module

# 2. Set up your gateway connection
cp gradle.properties.template gradle.properties
# Edit gradle.properties with your gateway host/port/credentials

# 3. Allow unsigned modules on your dev gateway
#    In ignition.conf, add:
#    wrapper.java.additional.XX=-Dignition.allowunsignedmodules=true

# 4. Install web dependencies
cd web && npm install && cd ..

# 5. Build and deploy
./gradlew build deployModl
```

## Project Structure

```
reagraph-perspective-module/
├── common/      # Java: ComponentDescriptor + JSON property/event schemas
├── designer/    # Java: Registers component in the Designer palette
├── gateway/     # Java: Serves the JS bundle, registers with Perspective runtime
└── web/         # TypeScript/React: The actual reagraph component
```

## Using the Component

Drop a **Reagraph Canvas** from the palette onto any Perspective view.

To populate the graph from a web API, write a script (e.g. on a Button click
or a Timer):

```python
import system

response = system.net.httpGet("https://your-api/graph")
data     = system.util.jsonDecode(response)

graph = self.getSibling("reagraphCanvas_0")
graph.props.nodes = data["nodes"]
graph.props.edges = data["edges"]
```

Each node must have at minimum `{"id": "..."}`.
Each edge must have `{"id": "...", "source": "...", "target": "..."}`.

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `onNodeClick`   | `{nodeId, label, data}` | User clicked a node |
| `onEdgeClick`   | `{edgeId, source, target, label}` | User clicked an edge |
| `onCanvasClick` | `{}` | User clicked the background |

## Development Workflow

```bash
# Fast iteration — watch mode rebuilds the bundle on every file save
cd web && npm run watch

# In a separate terminal, deploy to gateway without a full Gradle build
./gradlew deployModl
```
