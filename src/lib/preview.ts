import type { TableSummary } from "@/components/TableCard";

/** Static tables used to lay out the screens before live data is wired in. */
export const PREVIEW_TABLES: TableSummary[] = [
  {
    id: "p1",
    question: "Will ETH close the week above $4,000?",
    status: "open",
    yes: 140,
    no: 85,
    secondsLeft: 3 * 3600 + 1200,
    seats: [
      { address: "8xQm2vJr9Lk3aPz7eWq1", side: "yes", amount: 60 },
      { address: "Fh3kT9pL2mNs8Qx4bR7c", side: "yes", amount: 50 },
      { address: "2bVn6Yt8Kq3wZp1eRs9d", side: "yes", amount: 30 },
      { address: "Gm7rP2xQ9vLk4Ws8Nt3e", side: "no", amount: 55 },
      { address: "Kd9wE3rT6yU2iO8pA1sf", side: "no", amount: 30 },
    ],
  },
  {
    id: "p2",
    question: "Will the new phone ship before the end of the month?",
    status: "live",
    yes: 60,
    no: 140,
    secondsLeft: 2 * 86400 + 5 * 3600,
    seats: [
      { address: "Qp4nB7vC2xZ9mL3kJh8g", side: "yes", amount: 60 },
      { address: "Wt5yR8uI1oP4aS7dF2hj", side: "no", amount: 80 },
      { address: "Ez2xC5vB8nM1qW4eR7tk", side: "no", amount: 60 },
    ],
  },
  {
    id: "p3",
    question: "Will SOL flip $300 before the new year?",
    status: "settled",
    yes: 210,
    no: 90,
    secondsLeft: 0,
    winner: "no",
    seats: [
      { address: "Ap1sD4fG7hJ2kL5zX8cl", side: "yes", amount: 110 },
      { address: "Bn3mQ6wE9rT2yU5iO8pm", side: "yes", amount: 100 },
      { address: "Cv7bN0mL3kJ6hG9fD2sn", side: "no", amount: 90 },
    ],
  },
  {
    id: "p4",
    question: "Will the launch go out on the date they announced?",
    status: "refunded",
    yes: 40,
    no: 40,
    secondsLeft: 0,
    seats: [
      { address: "Dz8xC1vB4nM7qW0eR3to", side: "yes", amount: 40 },
      { address: "Ex2cV5bN8mQ1wE4rT7yp", side: "no", amount: 40 },
    ],
  },
];
