"""Offline checks: python3 -B -m unittest tools.test_citations"""
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

from tools import citations


def response(n):
    return io.BytesIO(json.dumps({"id": "W1", "cited_by_count": n}).encode())


def error(code):
    return HTTPError("https://api.openalex.org/", code, "test error", {}, None)


class CitationTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.pubs = Path(tmp.name) / "publications.toml"
        self.out = Path(tmp.name) / "citations.json"
        self.pubs.write_text('[[pub]]\nid="a"\ndoi="10.1/a"\narxiv="1234.5678"\n'
                             '[[pub]]\nid="b"\ndoi="10.1/b"\n[[pub]]\nid="c"\n')
        self.out.write_text('{"updated": "2026-01-01", "by_id": {"a": 2, "b": 3}}')
        self.enterContext(patch.multiple(citations, PUBS=self.pubs, OUT=self.out))
        self.request = self.enterContext(patch("urllib.request.urlopen"))

    def test_indexed_doi_wins_even_at_zero(self):
        self.request.side_effect = [response(0), response(7)]
        citations.main()
        snapshot = json.loads(self.out.read_text())
        self.assertEqual(snapshot["by_id"], {"a": 0, "b": 7})
        self.assertEqual(snapshot["total"], 7)
        self.assertEqual(snapshot["h_index"], 1)

    def test_unindexed_doi_falls_back_or_is_omitted(self):
        self.request.side_effect = [error(404), response(2), error(404)]
        citations.main()
        self.assertIn("10.48550/arxiv.1234.5678", self.request.call_args_list[1].args[0].full_url)
        self.assertEqual(json.loads(self.out.read_text())["by_id"], {"a": 2})

    def test_preprint_with_no_published_doi(self):
        self.pubs.write_text('[[pub]]\nid="p"\narxiv="1234.5678"\n')
        self.request.side_effect = [response(5)]
        citations.main()
        self.assertIn("10.48550/arxiv.1234.5678", self.request.call_args.args[0].full_url)
        self.assertEqual(json.loads(self.out.read_text())["by_id"], {"p": 5})

    def test_service_error_does_not_fall_back_to_preprint(self):
        before = self.out.read_bytes()
        self.request.side_effect = [error(503), response(1)]
        with self.assertRaises(HTTPError):
            citations.main()
        self.request.assert_called_once()
        self.assertEqual(self.out.read_bytes(), before)

    def test_partial_failure_preserves_snapshot_and_date(self):
        before = self.out.read_bytes()
        for failure in (error(429), error(503), TimeoutError(), response(None), response(-1)):
            with self.subTest(failure=failure):
                self.request.side_effect = [response(6), failure]
                with self.assertRaises((OSError, ValueError)):
                    citations.main()
                self.assertEqual(self.out.read_bytes(), before)

    def test_nothing_indexed_preserves_snapshot(self):
        before = self.out.read_bytes()
        self.request.side_effect = [error(404), error(404), error(404)]
        with self.assertRaises(SystemExit):
            citations.main()
        self.assertEqual(self.out.read_bytes(), before)
