using FsmNeuralNetworks;

if (args.Length != 1 || string.IsNullOrWhiteSpace(args[0]))
{
    Console.Error.WriteLine("Usage: FsmNeuralNetworks.TraceExporter <output-json-path>");
    return 2;
}

var graph = new NeuralGraph(
    "observatory-fixture-v1",
    [
        new InputNode("input-0", 2),
        new DenseNode("dense-0", 2, 2, [2d, 1d, -1d, 3d], [-1d, 2d]),
        new ReluNode("relu-0", 2)
    ],
    [
        new NeuralEdge("input-0", "values", "dense-0", "values"),
        new NeuralEdge("dense-0", "pre-activation", "relu-0", "values")
    ]);

var budget = new EvaluationBudget(
    MaxInputElements: 2,
    MaxNodes: 3,
    MaxWorkOperations: 8,
    MaxParameterElements: 6,
    MaxIntermediateElements: 6,
    MaxTraceRecords: 3,
    MaxTraceElements: 6,
    MaxDuration: TimeSpan.FromSeconds(2));

var result = new CpuReferenceEvaluator().Evaluate(
    graph,
    new Dictionary<string, IReadOnlyList<double>>
    {
        ["input-0"] = new double[] { 2d, 1d }
    },
    budget,
    captureTrace: true);

var outputPath = Path.GetFullPath(args[0]);
Directory.CreateDirectory(Path.GetDirectoryName(outputPath)!);
await File.WriteAllTextAsync(outputPath, ExecutionTraceSerializer.Serialize(result));
Console.WriteLine($"Wrote {result.Trace.Count} evaluator trace records for {result.ModelVersion} to {outputPath}.");
return 0;
