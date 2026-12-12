// utils/plans.js
const plans = [
  {
    id: 1,
    name: "Free",
    cost: 0,
    offering: [
      { value: "Up to 3 mock interviews" },
      { value: "Unlimited retakes" },
      { value: "Practice questions" },
      { value: "Basic feedback report" },
    ]
  },
  {
    id: 2,
    name: "Premium",
    cost: 499,
    offering: [
      { value: "Unlimited mock interviews" },
      { value: "Real-time feedback on retakes" },
      { value: "Company-specific practice sets" },
      { value: "Detailed AI feedback" },
      { value: "Priority support and early access" },
    ]
  }
];

export default plans;
