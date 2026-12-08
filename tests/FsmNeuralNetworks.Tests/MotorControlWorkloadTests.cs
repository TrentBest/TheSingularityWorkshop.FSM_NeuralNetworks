using FsmNeuralNetworks;
using Xunit;

namespace FsmNeuralNetworks.Tests;

public sealed class MotorControlWorkloadTests
{
    private static readonly (string Name, double[] Observation, double ExpectedProposal)[] Samples =
    [
        ("shoulder-example", [0.5d, -0.1d, 0.8d], 0.3799489622552249d),
        ("elbow-example", [-0.25d, 0.2d, 0.6d], -0.12927258360605834d),
        ("finger-example", [0.1d, -0.3d, 0.9d], 0.20696649972945258d)
    ];

    private static NeuralGraph JointProposalGraph() => new(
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

    private static EvaluationBudget Budget() =>
        new(8, 8, 32, 8, 8, 8, 16, TimeSpan.FromSeconds(1));

    private static double Evaluate(CpuReferenceEvaluator evaluator, NeuralGraph graph, double[] observation)
    {
        var result = evaluator.Evaluate(
            graph,
            new Dictionary<string, IReadOnlyList<double>>
            {
                ["joint-observation"] = observation
            },
            Budget(),
            captureTrace: true);

        Assert.Equal(new[] { "joint-observation", "proposal-score", "bounded-proposal" },
            result.Trace.Select(record => record.NodeId));
        Assert.Equal(result.Outputs["bounded-proposal.values"], result.Trace[^1].Values);
        return result.Outputs["bounded-proposal.values"][0];
    }

    [Fact]
    public void RepeatedJointInvocationsAreIndependentAndDeterministic()
    {
        var evaluator = new CpuReferenceEvaluator();
        var graph = JointProposalGraph();

        var forward = Samples.ToDictionary(
            sample => sample.Name,
            sample => Evaluate(evaluator, graph, sample.Observation),
            StringComparer.Ordinal);

        foreach (var sample in Samples)
            Assert.Equal(sample.ExpectedProposal, forward[sample.Name], 12);

        var reverse = Samples.Reverse().ToDictionary(
            sample => sample.Name,
            sample => Evaluate(evaluator, graph, sample.Observation),
            StringComparer.Ordinal);

        foreach (var sample in Samples)
            Assert.Equal(forward[sample.Name], reverse[sample.Name], 14);
    }

    [Fact]
    public void ProposalFixtureIsBoundedAndContainsNoCrossInvocationState()
    {
        var evaluator = new CpuReferenceEvaluator();
        var graph = JointProposalGraph();

        foreach (var sample in Samples)
        {
            var proposal = Evaluate(evaluator, graph, sample.Observation);
            Assert.InRange(proposal, -1d, 1d);
        }

        var repeated = Evaluate(evaluator, graph, Samples[0].Observation);
        Assert.Equal(Samples[0].ExpectedProposal, repeated, 12);
    }
}
