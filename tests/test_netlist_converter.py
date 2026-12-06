
from pathlib import Path

from ai_evaluation.netlist_converter import load_netlist_as_graph


def test_ci2n_001_netlist_conversion():
    path = Path(
        "evaluation/data/real_circuits/CI2N/001/001.json"
    )

    graph = load_netlist_as_graph(path)

    nodes = graph["nodes"]
    edges = graph["edges"]

    # Expected components: 1 resistor + 7 NMOS + 3 PMOS
    assert len([n for n in nodes if n["type"] == "component"]) == 11

    # Expected terminals: 2 + (7 * 3) + (3 * 3) = 32
    assert len([n for n in nodes if n["type"] == "terminal"]) == 32

    # Expected unique nets
    assert len([n for n in nodes if n["type"] == "net"]) == 10

    # Every terminal connects to one component and one net
    assert len([
        e for e in edges
        if e["type"] == "component_to_terminal"
    ]) == 32

    assert len([
        e for e in edges
        if e["type"] == "terminal_to_net"
    ]) == 32
