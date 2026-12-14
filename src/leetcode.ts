import sharp from "sharp";
import { activity, range } from "./calendar.js";
import { CardError } from "./options.js";
export const levels = ["All", "Easy", "Medium", "Hard"] as const;
function count(rows: unknown, label: string) {
  const n = Array.isArray(rows) ? rows.find((r) => r?.difficulty === label)?.count : null;
  return Number.isSafeInteger(n) && n >= 0 && n <= 9999999 ? (n as number) : null;
}
async function read(r: Response, max: number) {
  if (!r.body || Number(r.headers.get("content-length")) > max) throw Error();
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of r.body) {
    size += chunk.length;
    if (size > max) throw Error();
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}
export async function avatar(url: unknown) {
  if (typeof url !== "string") return;
  try {
    const u = new URL(url);
    if (
      u.protocol !== "https:" ||
      !["https://assets.leetcode.com", "https://leetcode.com"].includes(u.origin) ||
      u.username ||
      u.password
    )
      return;
    const r = await fetch(u, { redirect: "error", signal: AbortSignal.timeout(3000) });
    if (!r.ok) return;
    const mime = r.headers.get("content-type")?.split(";")[0];
    const bytes = await read(r, 524288);
    const header = bytes.toString("hex", 0, 12);
    if (
      !(
        (mime === "image/png" && header.startsWith("89504e470d0a1a0a")) ||
        (mime === "image/jpeg" && header.startsWith("ffd8ff")) ||
        (mime === "image/webp" && /^52494646.{8}57454250/.test(header))
      )
    )
      return;
    const data = await sharp(bytes, { limitInputPixels: 10000000 })
      .rotate()
      .resize(120, 120)
      .png({ palette: true })
      .toBuffer();
    return "data:image/png;base64," + data.toString("base64");
  } catch {
    return;
  }
}
export async function profile(username: string, hideAvatar = false, now = new Date()) {
  const dates = range(now);
  const years = [...new Set(dates.map((d) => d.getUTCFullYear()))];
  const query = `query Activity($username:String!){
 allQuestionsCount{difficulty count}
 matchedUser(username:$username){
 username profile{realName userAvatar ranking}
 submitStatsGlobal{acSubmissionNum{difficulty count}}
 ${years.map((year) => "y" + year + ":userCalendar(year:" + year + "){submissionCalendar}").join("\n")}
 }}`;
  const signal = AbortSignal.timeout(7000);
  try {
    const r = await fetch("https://leetcode.com/graphql/", {
      method: "POST",
      redirect: "error",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { username } }),
    });
    if (r.status === 429) throw new CardError(429, "LeetCode rate limit reached. Try again later.");
    if (r.status === 403) throw new CardError(503, "LeetCode access is temporarily unavailable.");
    if (!r.ok) throw Error();
    const { data, errors } = JSON.parse((await read(r, 262144)).toString());
    const user = data?.matchedUser;
    if (
      user === null &&
      Array.isArray(errors) &&
      errors.some((e) => e?.message === "That user does not exist.")
    )
      throw new CardError(404, "LeetCode user not found.");
    if (user === null && !errors?.length)
      throw new CardError(404, "Profile is unavailable or private.");
    if (
      typeof user?.username !== "string" ||
      user.username.toLowerCase() !== username.toLowerCase()
    )
      throw Error();
    const problems = levels.map((label) => ({
      label,
      solved: count(user.submitStatsGlobal?.acSubmissionNum, label),
      available: count(data?.allQuestionsCount, label),
    }));
    if (problems.every((p) => p.solved === null)) throw Error();
    const p = user.profile;
    return {
      username: user.username as string,
      name: typeof p?.realName === "string" ? (p.realName.trim() as string) : "",
      rank: Number.isSafeInteger(p?.ranking) && p.ranking > 0 ? (p.ranking as number) : null,
      avatar: hideAvatar ? undefined : await avatar(p?.userAvatar),
      problems,
      activity: activity(
        dates,
        years.map((y) => user["y" + y]?.submissionCalendar),
      ),
    };
  } catch (e) {
    if (e instanceof CardError) throw e;
    throw signal.aborted
      ? new CardError(504, "LeetCode timed out. Try again shortly.")
      : new CardError(502, "LeetCode data is temporarily unavailable.");
  }
}
export type Profile = Awaited<ReturnType<typeof profile>>;
