import { afterEach, expect, it, vi } from "vitest";
import { getSupabaseClient } from "./supabase";

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each(["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"])(
  "reports missing %s without trying to connect",
  (name) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_example");
    vi.stubEnv(name, "");
    expect(getSupabaseClient).toThrow(/Missing Supabase/);
  },
);
