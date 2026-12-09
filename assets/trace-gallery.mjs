export const TRACE_GALLERY_SCHEMA = "fsm-neuralnetworks.trace-gallery.v1";

export function validateTraceDocument(trace) {
  if (!trace || trace.schemaVersion !== "fsm-neuralnetworks.execution-trace.v1" ||
      trace.evaluatorId !== "cpu-reference" || trace.elementType !== "float64" ||
      typeof trace.modelVersion !== "string" || !trace.modelVersion.trim() ||
      trace.truncated !== false || !Array.isArray(trace.records) || trace.records.length === 0) {
    throw new RangeError("Unsupported or incomplete CPU execution trace.");
  }

  trace.records.forEach((record, index) => {
    if (!record || record.sequence !== index || typeof record.nodeId !== "string" ||
        !record.nodeId.trim() || typeof record.outputPort !== "string" ||
        !record.outputPort.trim() || record.elementType !== "float64" ||
        !Array.isArray(record.shape) || record.shape.length !== 1 ||
        !Number.isInteger(record.shape[0]) || record.shape[0] <= 0 ||
        !Array.isArray(record.values) || record.values.length !== record.shape[0] ||
        !record.values.every(Number.isFinite)) {
      throw new RangeError("Trace record failed sequence, identity, shape, or finite-value validation.");
    }
  });
  return trace;
}

export function validateTraceGallery(manifest) {
  if (!manifest || manifest.schemaVersion !== TRACE_GALLERY_SCHEMA ||
      manifest.generatedBy !== "cpu-reference" || !Array.isArray(manifest.entries) ||
      manifest.entries.length === 0) {
    throw new RangeError("Unsupported or empty CPU trace gallery manifest.");
  }

  const ids = new Set();
  const entries = manifest.entries.map(entry => {
    if (!entry || typeof entry.id !== "string" || !entry.id.trim() || ids.has(entry.id) ||
        typeof entry.title !== "string" || !entry.title.trim() ||
        typeof entry.description !== "string" || !entry.description.trim() ||
        !Array.isArray(entry.input) || !entry.input.every(Number.isFinite)) {
      throw new RangeError("Trace gallery entry is missing unique identity or workload metadata.");
    }
    ids.add(entry.id);
    const trace = validateTraceDocument(entry.trace);
    const inputRecord = trace.records[0];
    if (inputRecord.nodeId !== "joint-observation" ||
        inputRecord.values.length !== entry.input.length ||
        inputRecord.values.some((value, index) => value !== entry.input[index])) {
      throw new RangeError("Gallery input does not match the captured evaluator input record.");
    }
    return Object.freeze({
      id: entry.id,
      title: entry.title,
      description: entry.description,
      input: Object.freeze([...entry.input]),
      trace
    });
  });

  return Object.freeze({
    schemaVersion: manifest.schemaVersion,
    generatedBy: manifest.generatedBy,
    entries: Object.freeze(entries)
  });
}

if (typeof document !== "undefined") {
  const status = document.getElementById("galleryStatus");
  const list = document.getElementById("traceEntries");
  const summary = document.getElementById("gallerySummary");

  fetch("./assets/neural-trace-gallery.json")
    .then(response => {
      if (!response.ok) throw new Error("The generated trace gallery artifact is unavailable.");
      return response.json();
    })
    .then(raw => {
      const gallery = validateTraceGallery(raw);
      status.textContent = "VERIFIED · .NET CPU REFERENCE";
      summary.textContent = `${gallery.entries.length} independent evaluations · ${gallery.schemaVersion}`;
      for (const entry of gallery.entries) {
        const card = document.createElement("article");
        card.className = "trace-card";

        const heading = document.createElement("h2");
        heading.textContent = entry.title;
        const description = document.createElement("p");
        description.textContent = entry.description;

        const provenance = document.createElement("p");
        provenance.className = "provenance";
        provenance.textContent = `model ${entry.trace.modelVersion} · ${entry.trace.evaluatorId} · ${entry.trace.elementType}`;

        const input = document.createElement("p");
        input.className = "input-values";
        input.textContent = `Captured input: [${entry.input.join(", ")}]`;

        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const header = document.createElement("tr");
        for (const label of ["Sequence", "Node / port", "Shape", "Captured values"]) {
          const cell = document.createElement("th");
          cell.textContent = label;
          header.append(cell);
        }
        thead.append(header);
        table.append(thead);

        const tbody = document.createElement("tbody");
        for (const record of entry.trace.records) {
          const row = document.createElement("tr");
          for (const value of [
            String(record.sequence),
            `${record.nodeId} · ${record.outputPort}`,
            `[${record.shape.join(", ")}]`,
            `[${record.values.map(x => Number(x.toPrecision(10))).join(", ")}]`
          ]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
          }
          tbody.append(row);
        }
        table.append(tbody);
        card.append(heading, description, provenance, input, table);
        list.append(card);
      }
    })
    .catch(error => {
      status.textContent = "TRACE ARTIFACT UNAVAILABLE";
      status.className = "status warning";
      summary.textContent = error.message;
      list.textContent = "No evaluator evidence is being shown. This gallery never substitutes browser-computed neural values for missing .NET traces.";
    });
}
