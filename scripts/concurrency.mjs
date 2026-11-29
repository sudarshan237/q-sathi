import { createClient } from "@supabase/supabase-js";

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const { error: e1 } = await sb.auth.signInWithPassword({
  email: "reception@demo.com",
  password: process.env.RECEPTION_PASSWORD,
});
if (e1) throw e1;

const { data: depts } = await sb.from("departments").select("id").limit(1);

const results = await Promise.all(
  Array.from({ length: 50 }, (_, i) =>
    sb.rpc("issue_token", {
      p_dept: depts[0].id, p_name: "Load Test " + i, p_age: 30,
      p_priority: false, p_reason: null,
    })
  )
);

const nums = results.filter((r) => !r.error).map((r) => r.data.number);
console.log("succeeded:", nums.length, "| unique numbers:", new Set(nums).size);