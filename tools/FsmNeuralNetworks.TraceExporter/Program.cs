using System.Text.Json;
using FsmNeuralNetworks;

if (args.Length != 2 || string.IsNullOrWhiteSpace(args[0]) || string.IsNullOrWhiteSpace(args[1]))
{
    Console.Error.WriteLine("Usage: FsmNeuralNetworks.TraceExporter <observatory-output-json-path> <gallery-output-json-path>");
    return 2;
}

var evaluator = new CpuReferenceEvaluator();
var observatoryGraph = new NeuralGraph(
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

var observatoryResult = evaluator.Evaluate(
    observatoryGraph,
    new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2d, 1d } },
    new EvaluationBudget(2, 3, 8, 6, 6, 3, 6, TimeSpan.FromSeconds(2)),
    captureTrace: true);

var jointGraph = new NeuralGraph(
    "joint-proposal-fixture-v1",
    [
        new InputNode("joint-observation", 3),
        new DenseNode("proposal-score", 3, 1, [0.6d, -0.2d, 0.1d], [0d]),
        new TanhNode("bounded-proposal", 1)
    ],
    [
        new NeuralEdge("joint-observation", "values", "proposal-score", "values"),
        new NeuralEdge("proposal-score", "pre-activation", "bounded-proposal", "values")
    ]);

var jointBudget = new EvaluationBudget(8, 8, 32, 8, 8, 8, 16, TimeSpan.FromSeconds(1));
var samples = new[]
{
    (Id: "shoulder", Title: "Shoulder proposal", Input: new double[] { 0.5d, -0.1d, 0.8d },
        Description: "A synthetic shoulder observation. Dense(3 → 1) feeds a bounded Tanh proposal."),
    (Id: "elbow", Title: "Elbow proposal", Input: new double[] { -0.25d, 0.2d, 0.6d },
        Description: "A separate synthetic elbow observation evaluated against the same immutable graph."),
    (Id: "finger", Title: "Finger proposal", Input: new double[] { 0.1d, -0.3d, 0.9d },
        Description: "A third independent invocation; no state is carried over from other samples.")
};

var entries = samples.Select(sample =>
{
    var result = evaluator.Evaluate(
        jointGraph,
        new Dictionary<string, IReadOnlyList<double>> { ["joint-observation"] = sample.Input },
        jointBudget,
        captureTrace: true);
    return new
    {
        id = sample.Id,
        title = sample.Title,
        description = sample.Description,
        input = sample.Input,
        trace = ExecutionTraceDocument.FromResult(result)
    };
}).ToArray();

var observatoryPath = Path.GetFullPath(args[0]);
var galleryPath = Path.GetFullPath(args[1]);
Directory.CreateDirectory(Path.GetDirectoryName(observatoryPath)!);
Directory.CreateDirectory(Path.GetDirectoryName(galleryPath)!);
await File.WriteAllTextAsync(observatoryPath, ExecutionTraceSerializer.Serialize(observatoryResult));

var options = new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    WriteIndented = true
};
var gallery = JsonSerializer.Serialize(new
{
    schemaVersion = "fsm-neuralnetworks.trace-gallery.v1",
    generatedBy = ExecutionTraceDocument.CpuReferenceEvaluatorId,
    entries
}, options);
await File.WriteAllTextAsync(galleryPath, gallery);

Console.WriteLine($"Wrote {observatoryResult.Trace.Count} Observatory records and {entries.Length} independent joint-workload traces.");
return 0;
