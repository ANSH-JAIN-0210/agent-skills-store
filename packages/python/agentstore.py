"""Discovery over HTTP. Optional installation through an explicitly supplied local CLI."""
import asyncio
import json
import re
import subprocess
from pathlib import Path
from typing import Any
from urllib.parse import urlencode
from urllib.request import urlopen
from urllib.error import URLError


class RegistryError(Exception):
    pass


class AgentStore:
    def __init__(self, registry_url: str = "https://agent-skills-store.onrender.com", timeout: float = 10,
                 cli: Path | None = None):
        if not registry_url.startswith(("http://", "https://")):
            raise ValueError("HTTP registry required")
        self.url = registry_url.rstrip("/") + "/v1/skills"
        self.timeout = timeout
        self.skills = self
        self.cli = cli

    def _read(self, suffix: str) -> Any:
        try:
            with urlopen(self.url + suffix, timeout=self.timeout) as response:
                if response.headers.get("x-registry-version") != "1":
                    raise RegistryError("Unsupported API")
                return json.load(response)
        except (URLError, TimeoutError, ValueError) as error:
            raise RegistryError(str(error)) from error

    def search(self, query: str = "", limit: int = 20, offset: int = 0,
               category: str = "") -> list[dict[str, Any]]:
        return self._read("?" + urlencode(dict(query=query, limit=limit,
                                                offset=offset, category=category)))

    async def asearch(self, query: str, limit: int = 20) -> list[dict[str, Any]]:
        return await asyncio.to_thread(self.search, query, limit)

    @staticmethod
    def _id(skill: str) -> str:
        if not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", skill):
            raise ValueError("Invalid skill")
        return skill

    def get(self, skill: str) -> dict[str, Any]:
        return self._read("/" + self._id(skill))

    def versions(self, skill: str) -> list[str]:
        return self._read("/" + self._id(skill) + "/versions")

    def install(self, skill: str, project: Path, agent: str = "codex",
                *, confirm: bool = False, bundle: bool = False) -> dict[str, Any]:
        if not self.cli:
            raise RegistryError("Set cli to the trusted local dist/index.js")
        args = ["node", str(self.cli.resolve(strict=True)), "add", self._id(skill),
                "--agent", self._id(agent), "--json", "--yes" if confirm is True else "--dry-run"]
        if bundle:
            args.append("--bundle")
        result = subprocess.run(args, cwd=project, capture_output=True,
                                encoding="utf8", timeout=self.timeout)
        if result.returncode:
            raise RegistryError(result.stderr)
        return json.loads(result.stdout)

    def plan(self, skill: str, project: Path, agent: str = "codex") -> dict[str, Any]:
        return self.install(skill, project, agent)
