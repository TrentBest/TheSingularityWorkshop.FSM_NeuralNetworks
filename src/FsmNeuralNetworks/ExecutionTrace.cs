using System.Text.Json;
using System.Text.Json.Serialization;

namespace FsmNeuralNetworks;

/// <summary>
/// Versioned, backend-labelled interchange snapshot of one evaluator result's captured trace.
/// Values and shapes are copied so the document is independent of evaluator-owned buffers.
/// </summary>
public sealed record ExecutionTraceDocument
{
    public const string CurrentSchemaVersion = "fsm-neuralnetworks.execution-trace.v1";
    public const string CpuReferenceEvaluatorId = "cpu-reference";

    [JsonConstructor]
    public ExecutionTraceDocument(
        string schemaVersion,
        string modelVersion,
        string evaluatorId,
        string elementType,
        bool truncated,
        IReadOnlyList<ExecutionTraceRecord> records)
    {
        if (string.IsNullOrWhiteSpace(schemaVersion)) throw new ArgumentException("Schema version is required.", nameof(schemaVersion));
        if (string.IsNullOrWhiteSpace(modelVersion)) throw new ArgumentException("Model version is required.", nameof(modelVersion));
        if (string.IsNullOrWhiteSpace(evaluatorId)) throw new ArgumentException("Evaluator id is required.", nameof(evaluatorId));
        if (string.IsNullOrWhiteSpace(elementType)) throw new ArgumentException("Element type is required.", nameof(elementType));
        ArgumentNullException.ThrowIfNull(records);
        SchemaVersion = schemaVersion;
        ModelVersion = modelVersion;
        EvaluatorId = evaluatorId;
        ElementType = elementType;
        Truncated = truncated;
        Records = Array.AsReadOnly(records.ToArray());
        for (var i = 0; i < Records.Count; i++)
        {
            if (Records[i].Sequence != i)
                throw new ArgumentException("Trace record sequence must be contiguous and zero-based.", nameof(records));
            if (!string.Equals(Records[i].ElementType, ElementType, StringComparison.Ordinal))
                throw new ArgumentException("Every trace record must use the document element type.", nameof(records));
        }
    }

    public string SchemaVersion { get; }
    public string ModelVersion { get; }
    public string EvaluatorId { get; }
    public string ElementType { get; }
    public bool Truncated { get; }
    public IReadOnlyList<ExecutionTraceRecord> Records { get; }

    public static ExecutionTraceDocument FromResult(EvaluationResult result)
    {
        ArgumentNullException.ThrowIfNull(result);
        var records = result.Trace.Select(trace => new ExecutionTraceRecord(
            trace.Sequence,
            trace.NodeId,
            trace.OutputPort,
            trace.ElementType,
            trace.Shape,
            trace.Values)).ToArray();

        return new ExecutionTraceDocument(
            CurrentSchemaVersion,
            result.ModelVersion,
            CpuReferenceEvaluatorId,
            NodeTrace.Binary64ElementType,
            result.TraceTruncated,
            records);
    }
}

/// <summary>One ordered tensor output captured from the same inference execution as its result.</summary>
public sealed record ExecutionTraceRecord
{
    [JsonConstructor]
    public ExecutionTraceRecord(
        int sequence,
        string nodeId,
        string outputPort,
        string elementType,
        IReadOnlyList<int> shape,
        IReadOnlyList<double> values)
    {
        if (sequence < 0) throw new ArgumentOutOfRangeException(nameof(sequence));
        if (string.IsNullOrWhiteSpace(nodeId)) throw new ArgumentException("Node id is required.", nameof(nodeId));
        if (string.IsNullOrWhiteSpace(outputPort)) throw new ArgumentException("Output port is required.", nameof(outputPort));
        if (string.IsNullOrWhiteSpace(elementType)) throw new ArgumentException("Element type is required.", nameof(elementType));
        ArgumentNullException.ThrowIfNull(shape);
        ArgumentNullException.ThrowIfNull(values);
        if (shape.Count != 1 || shape[0] <= 0)
            throw new ArgumentException("The current CPU profile requires a positive rank-1 shape.", nameof(shape));
        if (shape[0] != values.Count)
            throw new ArgumentException("Shape element count must equal the value count.", nameof(values));
        if (values.Any(value => !double.IsFinite(value)))
            throw new ArgumentException("Trace values must be finite.", nameof(values));

        Sequence = sequence;
        NodeId = nodeId;
        OutputPort = outputPort;
        ElementType = elementType;
        Shape = Array.AsReadOnly(shape.ToArray());
        Values = Array.AsReadOnly(values.ToArray());
    }

    public int Sequence { get; }
    public string NodeId { get; }
    public string OutputPort { get; }
    public string ElementType { get; }
    public IReadOnlyList<int> Shape { get; }
    public IReadOnlyList<double> Values { get; }
}

/// <summary>JSON serialization helpers for the versioned execution-trace interchange document.</summary>
public static class ExecutionTraceSerializer
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    public static string Serialize(EvaluationResult result)
    {
        return JsonSerializer.Serialize(ExecutionTraceDocument.FromResult(result), Options);
    }

    public static ExecutionTraceDocument Deserialize(string json)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(json);
        var document = JsonSerializer.Deserialize<ExecutionTraceDocument>(json, Options)
            ?? throw new JsonException("Execution trace document was empty.");
        if (!string.Equals(document.SchemaVersion, ExecutionTraceDocument.CurrentSchemaVersion, StringComparison.Ordinal))
            throw new JsonException($"Unsupported execution trace schema '{document.SchemaVersion}'.");
        return document;
    }
}
