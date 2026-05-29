const rails = [
  {
    id: "morph",
    name: "Morph Stablecoin",
    settlementMinutes: 2,
    feePercent: 0.3,
    fixedFee: 0.25,
    fxSpreadPercent: 0.15,
    reliability: 0.98,
    liquidityScore: 0.94,
    description: "USDC settlement on Morph with local payout partner",
  },
  {
    id: "stellar",
    name: "Stellar Network",
    settlementMinutes: 8,
    feePercent: 0.8,
    fixedFee: 0.15,
    fxSpreadPercent: 0.25,
    reliability: 0.95,
    liquidityScore: 0.86,
    description: "Stablecoin settlement over Stellar with recipient payout",
  },
  {
    id: "wise",
    name: "Wise Local Rails",
    settlementMinutes: 720,
    feePercent: 1.4,
    fixedFee: 1.5,
    fxSpreadPercent: 0.4,
    reliability: 0.97,
    liquidityScore: 0.9,
    description: "Fiat-to-fiat transfer through local banking rails",
  },
  {
    id: "swift",
    name: "SWIFT Bank Wire",
    settlementMinutes: 4320,
    feePercent: 4.2,
    fixedFee: 15,
    fxSpreadPercent: 2.2,
    reliability: 0.88,
    liquidityScore: 0.82,
    description: "Traditional correspondent banking transfer",
  },
];

const scoreRoute = ({ rail, amount }) => {
  const variableFee = amount * (rail.feePercent / 100);
  const fxSpread = amount * (rail.fxSpreadPercent / 100);
  const totalFee = Number((variableFee + rail.fixedFee + fxSpread).toFixed(2));
  const feeScore = Math.max(0, 100 - totalFee * 2);
  const speedScore = Math.max(0, 100 - rail.settlementMinutes / 45);
  const reliabilityScore = rail.reliability * 100;
  const liquidityScore = rail.liquidityScore * 100;
  const aiScore = Number((
    feeScore * 0.4
    + speedScore * 0.25
    + reliabilityScore * 0.2
    + liquidityScore * 0.15
  ).toFixed(2));

  return {
    ...rail,
    totalFee,
    estimatedReceivedBeforeFx: Number((amount - totalFee).toFixed(2)),
    aiScore,
  };
};

export const routingService = {
  async compare({ amount }) {
    const comparison = rails
      .map((rail) => scoreRoute({ rail, amount }))
      .sort((a, b) => b.aiScore - a.aiScore);

    return {
      recommended: comparison[0],
      routes: comparison,
    };
  },
};
