import { activity, range } from "./calendar.js";
import type { Profile } from "./leetcode.js";

// Fictional data for the browser editor only. Never used by the card API.
const dates = range(new Date());
const weeks = [
  "0214003",
  "1030052",
  "0000130",
  "3021052",
  "6245203",
  "1108000",
  "3140072",
  "2175391",
  "0572321",
  "8070120",
  "3129021",
  "2741529",
  "4238125",
  "5122713",
  "2070132",
  "0524152",
  "3086540",
  "1262031",
];
const submissions = Object.fromEntries(
  dates.map((date, index) => {
    const week = weeks[Math.floor(index / 7) % weeks.length];
    const digit = Number(week[index % 7]);
    return [date.getTime() / 1000, digit === 9 ? 12 : digit];
  }),
);

export const sample: Profile = {
  name: "Nova Byte",
  username: "leetgraph_demo",
  avatar: undefined,
  rank: 42816,
  problems: [
    { label: "All", solved: 864, available: 4000 },
    { label: "Easy", solved: 326, available: 940 },
    { label: "Medium", solved: 462, available: 2100 },
    { label: "Hard", solved: 76, available: 960 },
  ],
  activity: activity(dates, [JSON.stringify(submissions)]),
};
