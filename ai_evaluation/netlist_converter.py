
"""Convert a circuit netlist into DiagramIQ's graph format."""

import json
import re
from collections import defaultdict
from pathlib import Path
from typing import Any


def _safe_id(value: str) -> str:
    """Create a stable graph identifier from a source name."""
    return re.sub(r"[^A-Za-z0-9_-]", "_", value)


def convert_netlist_to_graph(data: dict[str, Any]) -> dict[str, list]:
    """Convert a component-pin-net netlist into DiagramIQ's graph schema."""

    if not isinstance(data, dict):
        raise ValueError("Netlist must be a JSON object.")

    components = data.get("ckt_netlist")

    if not isinstance(components, list) or not components:
        raise ValueError("Netlist must contain a non-empty ckt_netlist list.")

    nodes = []
    edges = []
    net_names = set()
    component_counts = defaultdict(int)
    used_node_ids = set()
    used_edge_ids = set()

    def add_node(node_id: str, label: str, node_type: str) -> None:
        if node_id in used_node_ids:
            raise ValueError(f"Duplicate node ID: {node_id}")

        used_node_ids.add(node_id)
        nodes.append({
            "id": node_id,
            "label": label,
            "type": node_type,
        })

    def add_edge(edge_id: str, source: str, target: str,
                 edge_type: str) -> None:
        if edge_id in used_edge_ids:
            raise ValueError(f"Duplicate edge ID: {edge_id}")

        used_edge_ids.add(edge_id)
        edges.append({
            "id": edge_id,
            "source": source,
            "target": target,
            "type": edge_type,
            "condition": None,
        })

    for index, component in enumerate(components, start=1):
        if not isinstance(component, dict):
            raise ValueError(f"Component {index} must be an object.")

        component_type = component.get("component_type")
        connections = component.get("port_connection")

        if not isinstance(component_type, str) or not component_type.strip():
            raise ValueError(f"Component {index} has an invalid type.")

        if not isinstance(connections, dict) or not connections:
            raise ValueError(
                f"Component {index} has invalid port connections."
            )

        component_counts[component_type] += 1
        component_name = (
            f"{component_type}_{component_counts[component_type]}"
        )

        add_node(component_name, component_name, "component")

        for pin, net in connections.items():
            if not isinstance(pin, str) or not pin.strip():
                raise ValueError(
                    f"Component {component_name} has an invalid pin."
                )

            if not isinstance(net, str) or not net.strip():
                raise ValueError(
                    f"Component {component_name}.{pin} has an invalid net."
                )

            terminal_id = f"{component_name}.{pin}"
            terminal_safe = _safe_id(terminal_id)

            add_node(terminal_id, terminal_id, "terminal")

            add_edge(
                f"E_COMP_TERM_{terminal_safe}",
                component_name,
                terminal_id,
                "component_to_terminal",
            )

            net_names.add(net)

    # Create one node for each unique electrical net.
    for net_name in sorted(net_names):
        add_node(net_name, net_name, "net")

    # Connect every component terminal to its assigned net.
    for component_index, component in enumerate(components, start=1):
        component_type = component["component_type"]

        # Reconstruct the same deterministic component identifier.
        occurrence = sum(
            1 for previous in components[:component_index]
            if previous["component_type"] == component_type
        )
        component_name = f"{component_type}_{occurrence}"

        for pin, net in component["port_connection"].items():
            terminal_id = f"{component_name}.{pin}"
            edge_suffix = _safe_id(f"{terminal_id}_{net}")

            add_edge(
                f"E_TERM_NET_{edge_suffix}",
                terminal_id,
                net,
                "terminal_to_net",
            )

    return {
        "nodes": nodes,
        "edges": edges,
    }


def load_netlist_as_graph(json_path: str | Path) -> dict[str, list]:
    """Load a source JSON file and convert it into a circuit graph."""

    path = Path(json_path)

    with path.open("r", encoding="utf-8") as file:
        data = json.load(file)

    return convert_netlist_to_graph(data)
