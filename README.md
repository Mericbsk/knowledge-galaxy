# Knowledge Galaxy

Explore a source-linked graph of people, projects and systems in a local browser. Select nodes and edges to inspect the supporting sentence.

## Run

```bash
python3 app.py
```

Open http://127.0.0.1:8765 and select **Load example**. Drag nodes to rearrange the graph. The example uses explicit English relationship patterns and works without a model.

For broader extraction, select **Extract with Qwen3** while Ollama is running with `qwen3:30b` installed. Paste text under `## Document title` headings. Each source sentence must fit on one line. The prototype accepts up to 30,000 characters.

## Method and limitations

The rule mode recognizes a small set of explicit English verbs. The model mode requests JSON and accepts only nodes and edges with matching source quotations. A quote containing two names does not prove the relationship is correct. Review the graph before relying on it. Entity aliases and cross-sentence relationships are not resolved.

## Tests

```bash
python3 -m unittest -v
```

The example is fictional. Python 3.9+ is sufficient for rule mode. No license has been selected for the application code.
