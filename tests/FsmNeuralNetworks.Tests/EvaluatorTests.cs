using FsmNeuralNetworks;
using Xunit;

namespace FsmNeuralNetworks.Tests;

public sealed class EvaluatorTests
{
    private static EvaluationBudget Budget(int trace = 8, int traceElements = 32) => new(16, 16, 1024, 256, 64, trace, traceElements, TimeSpan.FromSeconds(2));

    private static NeuralGraph Fixture() => new(
        "fixture-v1",
        [
            new InputNode("input-0", 2),
            new DenseNode("dense-0", 2, 2, [2, 1, -1, 3], [-1, 2]),
            new ReluNode("relu-0", 2)
        ],
        [
            new NeuralEdge("input-0", "values", "dense-0", "values"),
            new NeuralEdge("dense-0", "pre-activation", "relu-0", "values")
        ]);

    [Fact]
    public void DenseReluFixtureProducesFourAndThree()
    {
        var result = new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2, 1 } },
            Budget());

        Assert.Equal("fixture-v1", result.ModelVersion);
        Assert.Equal(new[] { 4d, 3d }, result.Outputs["relu-0.values"]);
    }

    [Fact]
    public void SupportsBranchingFromOneInputToIndependentOperations()
    {
        var graph = new NeuralGraph(
            "branching-v1",
            [
                new InputNode("input", 2),
                new DenseNode("dense-branch", 2, 1, [2d, 3d], [1d]),
                new ReluNode("relu-branch", 2)
            ],
            [
                new NeuralEdge("input", "values", "dense-branch", "values"),
                new NeuralEdge("input", "values", "relu-branch", "values")
            ]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 2d, -1d } },
            Budget());

        Assert.Equal(new[] { 2d }, result.Outputs["dense-branch.pre-activation"]);
        Assert.Equal(new[] { 2d, 0d }, result.Outputs["relu-branch.values"]);
    }

    [Fact]
    public void SupportsMultiInputElementWiseAddAndRelu()
    {
        var graph = new NeuralGraph(
            "merge-v1",
            [
                new InputNode("left-input", 2),
                new InputNode("right-input", 2),
                new AddNode("sum", 2),
                new ReluNode("relu", 2)
            ],
            [
                new NeuralEdge("left-input", "values", "sum", "left"),
                new NeuralEdge("right-input", "values", "sum", "right"),
                new NeuralEdge("sum", "values", "relu", "values")
            ]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>>
            {
                ["left-input"] = new double[] { 2d, -3d },
                ["right-input"] = new double[] { 3d, -4d }
            },
            Budget(),
            captureTrace: true);

        Assert.Equal(new[] { 5d, -7d }, result.Trace.Single(trace => trace.NodeId == "sum").Values);
        Assert.Equal(new[] { 5d, 0d }, result.Outputs["relu.values"]);
    }

    [Fact]
    public void SigmoidAndTanhProduceExpectedActivationValues()
    {
        var graph = new NeuralGraph(
            "activation-v1",
            [
                new InputNode("input", 3),
                new SigmoidNode("sigmoid", 3),
                new TanhNode("tanh", 3)
            ],
            [
                new NeuralEdge("input", "values", "sigmoid", "values"),
                new NeuralEdge("input", "values", "tanh", "values")
            ]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { -1d, 0d, 1d } },
            Budget());

        Assert.Equal(1d / (1d + Math.Exp(1d)), result.Outputs["sigmoid.values"][0], 14);
        Assert.Equal(0.5d, result.Outputs["sigmoid.values"][1], 14);
        Assert.Equal(1d / (1d + Math.Exp(-1d)), result.Outputs["sigmoid.values"][2], 14);
        Assert.Equal(Math.Tanh(-1d), result.Outputs["tanh.values"][0], 14);
        Assert.Equal(0d, result.Outputs["tanh.values"][1], 14);
        Assert.Equal(Math.Tanh(1d), result.Outputs["tanh.values"][2], 14);
    }

    [Fact]
    public void SigmoidRemainsFiniteForExtremeFiniteInputs()
    {
        var graph = new NeuralGraph(
            "sigmoid-extremes",
            [new InputNode("input", 3), new SigmoidNode("sigmoid", 3)],
            [new NeuralEdge("input", "values", "sigmoid", "values")]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { -1e308, 0d, 1e308 } },
            Budget());

        Assert.Equal(new[] { 0d, 0.5d, 1d }, result.Outputs["sigmoid.values"]);
        Assert.All(result.Outputs["sigmoid.values"], value => Assert.True(double.IsFinite(value)));
    }

    [Fact]
    public void SoftmaxNormalizesEqualLogitsToUniformProbabilities()
    {
        var graph = new NeuralGraph(
            "softmax-uniform",
            [new InputNode("input", 4), new SoftmaxNode("softmax", 4)],
            [new NeuralEdge("input", "values", "softmax", "values")]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 7d, 7d, 7d, 7d } },
            Budget(),
            captureTrace: true);

        Assert.Equal(new[] { 0.25d, 0.25d, 0.25d, 0.25d }, result.Outputs["softmax.values"]);
        Assert.Equal(1d, result.Outputs["softmax.values"].Sum(), 14);
        Assert.Equal(result.Outputs["softmax.values"], result.Trace.Single(t => t.NodeId == "softmax").Values);
    }

    [Fact]
    public void SoftmaxIsStableForExtremeFiniteLogits()
    {
        var graph = new NeuralGraph(
            "softmax-extremes",
            [new InputNode("input", 3), new SoftmaxNode("softmax", 3)],
            [new NeuralEdge("input", "values", "softmax", "values")]);

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 1e308, 1e308, -1e308 } },
            Budget());

        var probabilities = result.Outputs["softmax.values"];
        Assert.Equal(0.5d, probabilities[0], 14);
        Assert.Equal(0.5d, probabilities[1], 14);
        Assert.Equal(0d, probabilities[2]);
        Assert.Equal(1d, probabilities.Sum(), 14);
        Assert.All(probabilities, value => Assert.True(double.IsFinite(value) && value >= 0d && value <= 1d));
    }

    [Fact]
    public void SoftmaxRejectsWorkBudgetBelowThreePassCost()
    {
        var graph = new NeuralGraph(
            "softmax-budget",
            [new InputNode("input", 4), new SoftmaxNode("softmax", 4)],
            [new NeuralEdge("input", "values", "softmax", "values")]);

        Assert.Throws<NeuralBudgetExceededException>(() => new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 1d, 2d, 3d, 4d } },
            Budget() with { MaxWorkOperations = 11 }));
    }

    [Fact]
    public void RejectsMissingRequiredAddInput()
    {
        Assert.Throws<ArgumentException>(() => new NeuralGraph(
            "missing-add-port",
            [new InputNode("input", 2), new AddNode("sum", 2)],
            [new NeuralEdge("input", "values", "sum", "left")]));
    }

    [Fact]
    public void RejectsMismatchedAddInputShape()
    {
        Assert.Throws<ArgumentException>(() => new NeuralGraph(
            "bad-add-shape",
            [new InputNode("left", 2), new InputNode("right", 1), new AddNode("sum", 2)],
            [
                new NeuralEdge("left", "values", "sum", "left"),
                new NeuralEdge("right", "values", "sum", "right")
            ]));
    }

    [Fact]
    public void TraceComesFromSameExecutionAndIsBounded()
    {
        var result = new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2, 1 } },
            Budget(trace: 2, traceElements: 4),
            captureTrace: true);

        Assert.Equal(new[] { "input-0", "dense-0" }, result.Trace.Select(t => t.NodeId));
        Assert.True(result.TraceTruncated);
        Assert.Equal(new[] { 4d, 3d }, result.Trace[1].Values);
    }

    [Fact]
    public void RejectsNonFiniteInput()
    {
        Assert.Throws<NeuralValidationException>(() => new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { double.NaN, 1 } },
            Budget()));
    }

    [Fact]
    public void RejectsGraphWorkBudgetOverrun()
    {
        var graph = Fixture();
        var limited = Budget() with { MaxWorkOperations = 3 };

        Assert.Throws<NeuralBudgetExceededException>(() => new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2, 1 } },
            limited));
    }

    [Fact]
    public void RejectsInputBudgetOverrun()
    {
        Assert.Throws<NeuralBudgetExceededException>(() => new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2, 1 } },
            new EvaluationBudget(1, 16, 1024, 256, 64, 8, 32, TimeSpan.FromSeconds(2))));
    }

    [Fact]
    public void RejectsCycles()
    {
        Assert.Throws<ArgumentException>(() => new NeuralGraph(
            "cycle",
            [new InputNode("input", 1), new ReluNode("a", 1), new ReluNode("b", 1)],
            [
                new NeuralEdge("a", "values", "b", "values"),
                new NeuralEdge("b", "values", "a", "values")
            ]));
    }

    [Fact]
    public void RejectsShapeMismatch()
    {
        Assert.Throws<ArgumentException>(() => new NeuralGraph(
            "bad-shape",
            [new InputNode("input", 2), new ReluNode("relu", 3)],
            [new NeuralEdge("input", "values", "relu", "values")]));
    }

    [Fact]
    public void RejectsMissingFiniteBudget()
    {
        var invalid = Budget() with { MaxDuration = Timeout.InfiniteTimeSpan };
        Assert.Throws<ArgumentOutOfRangeException>(invalid.Validate);
    }

    [Fact]
    public void ReportsNumericalOverflowInsteadOfReturningPartialOutput()
    {
        var graph = new NeuralGraph("overflow",
            [new InputNode("input", 1), new DenseNode("dense", 1, 1, [2d], [0d])],
            [new NeuralEdge("input", "values", "dense", "values")]);

        Assert.Throws<NeuralNumericalFailureException>(() => new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 1e308 } },
            Budget()));
    }

    [Fact]
    public void TraceElementBudgetTruncatesWithoutAffectingInference()
    {
        var result = new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2, 1 } },
            Budget(trace: 8, traceElements: 2),
            captureTrace: true);

        Assert.Single(result.Trace);
        Assert.True(result.TraceTruncated);
        Assert.Equal(new[] { 4d, 3d }, result.Outputs["relu-0.values"]);
    }

    [Fact]
    public void ModelParametersAreSnapshotted()
    {
        var weights = new[] { 2d };
        var bias = new[] { 0d };
        var graph = new NeuralGraph("snapshot", [new InputNode("input", 1), new DenseNode("dense", 1, 1, weights, bias)],
            [new NeuralEdge("input", "values", "dense", "values")]);
        weights[0] = 100;
        var result = new CpuReferenceEvaluator().Evaluate(graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = new double[] { 3 } }, Budget());
        Assert.Equal(new[] { 6d }, result.Outputs["dense.pre-activation"]);
    }
    [Fact]
    public void CapturesCallerInputOnceBeforeValidationAndEvaluation()
    {
        var graph = Fixture();
        var changingInput = new EnumerationChangingReadOnlyList();

        var result = new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = changingInput },
            Budget());

        Assert.Equal(new[] { 4d, 3d }, result.Outputs["relu-0.values"]);
    }

    [Fact]
    public void CancellationIsObservedDuringInputSnapshotting()
    {
        using var cancellation = new CancellationTokenSource();
        var input = new ObservedReadOnlyList(2048, onRead: index =>
        {
            if (index == 0) cancellation.Cancel();
        });
        var graph = new NeuralGraph("cancel-snapshot", [new InputNode("input", 2048)], []);

        Assert.Throws<OperationCanceledException>(() => new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = input },
            Budget() with { MaxInputElements = 4096, MaxIntermediateElements = 4096 },
            cancellationToken: cancellation.Token));

        Assert.InRange(input.ReadCount, 1, 256);
    }

    [Fact]
    public void DurationBudgetIncludesCallerInputSnapshotting()
    {
        var input = new ObservedReadOnlyList(2, delay: TimeSpan.FromMilliseconds(15));
        var graph = new NeuralGraph("slow-snapshot", [new InputNode("input", 2)], []);

        Assert.Throws<NeuralBudgetExceededException>(() => new CpuReferenceEvaluator().Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>> { ["input"] = input },
            Budget() with { MaxDuration = TimeSpan.FromMilliseconds(5) }));
    }

    [Fact]
    public void TraceRecordsExposeStableSequenceTypeAndLogicalShape()
    {
        var result = new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2d, 1d } },
            Budget(),
            captureTrace: true);

        Assert.Equal(new[] { 0, 1, 2 }, result.Trace.Select(record => record.Sequence));
        Assert.All(result.Trace, record =>
        {
            Assert.Equal("float64", record.ElementType);
            Assert.Equal(new[] { record.Width }, record.Shape);
        });
        Assert.Equal(new[] { "input-0", "dense-0", "relu-0" }, result.Trace.Select(record => record.NodeId));
    }

    [Fact]
    public void ExecutionTraceRoundTripsAsVersionedCpuReferenceEvidence()
    {
        var result = new CpuReferenceEvaluator().Evaluate(
            Fixture(),
            new Dictionary<string, IReadOnlyList<double>> { ["input-0"] = new double[] { 2d, 1d } },
            Budget(trace: 2, traceElements: 4),
            captureTrace: true);

        var json = ExecutionTraceSerializer.Serialize(result);
        var document = ExecutionTraceSerializer.Deserialize(json);

        Assert.Equal(ExecutionTraceDocument.CurrentSchemaVersion, document.SchemaVersion);
        Assert.Equal("fixture-v1", document.ModelVersion);
        Assert.Equal("cpu-reference", document.EvaluatorId);
        Assert.Equal("float64", document.ElementType);
        Assert.True(document.Truncated);
        Assert.Equal(new[] { 0, 1 }, document.Records.Select(record => record.Sequence));
        Assert.Equal(new[] { 2 }, document.Records[0].Shape);
        Assert.Equal(new[] { 4d, 3d }, document.Records[1].Values);
        Assert.Equal("pre-activation", document.Records[1].OutputPort);
    }

    [Fact]
    public void ExecutionTraceRejectsUnsupportedSchemaVersions()
    {
        const string json = """
            {
              "schemaVersion": "fsm-neuralnetworks.execution-trace.v999",
              "modelVersion": "fixture-v1",
              "evaluatorId": "cpu-reference",
              "elementType": "float64",
              "truncated": false,
              "records": []
            }
            """;

        Assert.Throws<System.Text.Json.JsonException>(() => ExecutionTraceSerializer.Deserialize(json));
    }

    private sealed class ObservedReadOnlyList(
        int count,
        Action<int>? onRead = null,
        TimeSpan delay = default) : IReadOnlyList<double>
    {
        public int ReadCount { get; private set; }
        public int Count => count;

        public double this[int index]
        {
            get
            {
                if ((uint)index >= (uint)count) throw new ArgumentOutOfRangeException(nameof(index));
                ReadCount++;
                if (delay > TimeSpan.Zero) Thread.Sleep(delay);
                onRead?.Invoke(index);
                return 1d;
            }
        }

        public IEnumerator<double> GetEnumerator()
        {
            for (var i = 0; i < count; i++) yield return this[i];
        }

        System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
    }

    private sealed class EnumerationChangingReadOnlyList : IReadOnlyList<double>
    {
        private int _enumerationCount;

        public int Count => 2;
        public double this[int index] => index switch
        {
            0 => 2d,
            1 => 1d,
            _ => throw new ArgumentOutOfRangeException(nameof(index))
        };

        public IEnumerator<double> GetEnumerator()
        {
            _enumerationCount++;
            if (_enumerationCount == 1)
            {
                yield return 2d;
                yield return 1d;
                yield break;
            }

            yield return 2d;
            yield return double.NaN;
        }

        System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
    }

}
