import asyncio
from pathlib import Path
import pytest
from agentstore import AgentStore


def test_invalid():
    with pytest.raises(ValueError):
        AgentStore().get("../bad")


def test_search(monkeypatch):
    store = AgentStore()
    monkeypatch.setattr(store, "_read", lambda url: [url])
    assert "query=a+b" in asyncio.run(store.asearch("a b"))[0]


def test_install(tmp_path):
    client = AgentStore(cli=Path(__file__).parents[1] / "cli/dist/index.js")
    client.plan("docker-debugging", tmp_path)
    assert not list(tmp_path.iterdir())
    client.install("docker-debugging", tmp_path, confirm=True)
    assert (tmp_path / ".agents/skills/docker-debugging/SKILL.md").is_file()
