
"""Generate independently verifiable evidence for circuit connectivity queries."""


def _validate_graph(graph: dict) -> tuple[dict, dict]:
    if not isinstance(graph, dict):
        raise ValueError("Graph must be a dictionary.")

    nodes = graph.get("nodes")
    edges = graph.get("edges")

    if not isinstance(nodes, list) or not isinstance(edges, list):
        raise ValueError("Graph must contain node and edge lists.")

    node_lookup = {}

    for node in nodes:
        if (
            not isinstance(node, dict)
            or not isinstance(node.get("id"), str)
            or not node["id"]
        ):
            raise ValueError("Every graph node must have a non-empty string ID.")

        if node["id"] in node_lookup:
            raise ValueError(f"Duplicate node ID: {node['id']}")

        node_lookup[node["id"]] = node

    edge_lookup = {}

    for edge in edges:
        if not isinstance(edge, dict):
            raise ValueError("Every graph edge must be a dictionary.")

        edge_id = edge.get("id")
        source = edge.get("source")
        target = edge.get("target")

        if not all(
            isinstance(value, str) and value
            for value in (edge_id, source, target)
        ):
            raise ValueError("Every edge needs an ID, source and target.")

        if edge_id in edge_lookup:
            raise ValueError(f"Duplicate edge ID: {edge_id}")

        if source not in node_lookup or target not in node_lookup:
            raise ValueError(f"Edge {edge_id} references an unknown node.")

        edge_lookup[edge_id] = edge

    return node_lookup, edge_lookup


def _get_terminal_net_map(
    node_lookup: dict,
    edge_lookup: dict,
) -> tuple[dict, dict]:
    terminal_net_map = {}
    terminal_edge_map = {}

    for edge_id, edge in edge_lookup.items():
        if edge.get("type") != "terminal_to_net":
            continue

        terminal_id = edge["source"]
        net_id = edge["target"]

        if node_lookup[terminal_id].get("type") != "terminal":
            raise ValueError(
                f"Edge {edge_id} must start at a terminal node."
            )

        if node_lookup[net_id].get("type") != "net":
            raise ValueError(
                f"Edge {edge_id} must end at a net node."
            )

        if terminal_id in terminal_net_map:
            raise ValueError(
                f"Terminal {terminal_id} is assigned to multiple nets."
            )

        terminal_net_map[terminal_id] = net_id
        terminal_edge_map[terminal_id] = edge_id

    return terminal_net_map, terminal_edge_map


def generate_circuit_evidence(graph: dict, query: dict) -> dict:
    """
    Generate evidence for a same_net query.

    The reference answer is calculated from terminal-to-net relationships,
    not copied from the task's ground-truth field.
    """

    if not isinstance(query, dict):
        raise ValueError("Query must be a dictionary.")

    if query.get("operation") != "same_net":
        raise ValueError("Only same_net queries are supported.")

    terminals = query.get("terminals")

    if (
        not isinstance(terminals, list)
        or len(terminals) != 2
        or any(not isinstance(item, str) or not item for item in terminals)
    ):
        raise ValueError("Query must contain exactly two terminal IDs.")

    if terminals[0] == terminals[1]:
        raise ValueError("Query terminals must be different.")

    node_lookup, edge_lookup = _validate_graph(graph)

    for terminal_id in terminals:
        if (
            terminal_id not in node_lookup
            or node_lookup[terminal_id].get("type") != "terminal"
        ):
            raise ValueError(
                f"Unknown or invalid terminal: {terminal_id}"
            )

    terminal_net_map, terminal_edge_map = _get_terminal_net_map(
        node_lookup,
        edge_lookup,
    )

    for terminal_id in terminals:
        if terminal_id not in terminal_net_map:
            raise ValueError(
                f"Terminal has no net assignment: {terminal_id}"
            )

    first_net = terminal_net_map[terminals[0]]
    second_net = terminal_net_map[terminals[1]]
    same_net = first_net == second_net

    net_ids = list(dict.fromkeys((first_net, second_net)))

    return {
        "expected_answer": same_net,
        "evidence_node_ids": terminals + net_ids,
        "evidence_edge_ids": [
            terminal_edge_map[terminal_id]
            for terminal_id in terminals
        ],
    }
