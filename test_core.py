import unittest
from core import EXAMPLE, rules, validate, sections, ident

class GraphTests(unittest.TestCase):
    def test_example(self):
        g=rules(EXAMPLE)
        self.assertEqual(len(g["edges"]),7)
        self.assertIn(ident("Mira"),{n["id"] for n in g["nodes"]})
        self.assertTrue(all(e["quote"] in EXAMPLE for e in g["edges"]))
    def test_unsupported(self):
        g=validate("Mira leads Atlas.",{"nodes":[{"name":"Mira","quote":"Mira leads Atlas.","type":"person"},
          {"name":"Fake","quote":"Invented","type":"person"}],"edges":[]})
        self.assertEqual(len(g["nodes"]),1)
    def test_invalid_edge(self):
        g=validate("Mira leads Atlas.",{"nodes":[{"name":"Mira","quote":"Mira leads Atlas."},
          {"name":"Atlas","quote":"Mira leads Atlas."}],"edges":[{"source":"Mira","target":"Atlas","relation":"leads","quote":"Fabricated"}]})
        self.assertEqual(g["edges"],[])
    def test_sections(self):
        self.assertEqual(sections("## One\nHello.")[0]["source"],"One")
        with self.assertRaises(ValueError): sections("")
if __name__=="__main__": unittest.main()
