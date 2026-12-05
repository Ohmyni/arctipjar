"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { isAddress } from "viem";
import { ArcTestnetNotice } from "@/components/add-arc-network-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  cardClass,
  Eyebrow,
  hintClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui";
import { getSupabaseBrowserClient } from "@/lib/supabase";

function normalizeUsername(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
}

export default function CreatePage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [recipientWallet, setRecipientWallet] = useState("");
  const [bio, setBio] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const normalizedUsername = normalizeUsername(username);
  const previewUsername = normalizedUsername || "username";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!normalizedUsername) {
      setError("Username is required. Use letters, numbers, or hyphens.");
      return;
    }

    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }

    if (!isAddress(recipientWallet)) {
      setError("Recipient wallet must be a valid 0x address.");
      return;
    }

    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable profile saving.",
      );
      return;
    }

    setIsSaving(true);

    const { error: insertError } = await supabase.from("profiles").insert({
      username: normalizedUsername,
      display_name: displayName.trim(),
      recipient_wallet: recipientWallet,
      bio: bio.trim() || null,
      social_link: socialLink.trim() || null,
    });

    if (insertError) {
      setIsSaving(false);
      if (insertError.code === "23505") {
        setError("That username is already taken. Try another one.");
        return;
      }

      setError(insertError.message);
      return;
    }

    router.push(`/${normalizedUsername}`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-ink text-slate-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <section>
            <Eyebrow>Create</Eyebrow>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">
              Create your jar
            </h1>
            <p className="mt-3 max-w-xl leading-7 text-slate-300">
              Your jar gets a public page. Tips sent from it go to the
              recipient wallet you set here.
            </p>
            <div className="mt-5 max-w-xl">
              <ArcTestnetNotice />
            </div>

            <div className={`${cardClass} mt-6 p-5`}>
              <p className="text-sm font-semibold text-slate-200">
                Your link
              </p>
              <p className="mt-2 break-all font-mono text-sm text-accent/90">
                arctipjar.vercel.app/{previewUsername}
              </p>
              <p className="mt-2.5 text-sm leading-6 text-slate-400">
                Share it after creating your jar. Tips settle through the
                ArcTipJar contract.
              </p>
            </div>
          </section>

          <form
            onSubmit={handleSubmit}
            className={`${cardClass} p-6`}
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="builder-name"
                  className={`${inputClass} mt-2`}
                />
                <p className={hintClass}>
                  Letters, numbers, and hyphens only.
                </p>
              </div>

              <div>
                <label className={labelClass} htmlFor="displayName">
                  Display name
                </label>
                <input
                  id="displayName"
                  name="displayName"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="Arc Builder"
                  className={`${inputClass} mt-2`}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="wallet">
                  Recipient wallet
                </label>
                <input
                  id="wallet"
                  name="wallet"
                  value={recipientWallet}
                  onChange={(event) => setRecipientWallet(event.target.value)}
                  placeholder="0x..."
                  className={`${inputClass} mt-2 font-mono`}
                />
                <p className={hintClass}>
                  This wallet receives the USDC tips sent from your jar.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="bio">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="Tell supporters what their tips help fund."
                  className={`${inputClass} mt-2 min-h-32`}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="link">
                  Project / social link
                </label>
                <input
                  id="link"
                  name="link"
                  type="url"
                  value={socialLink}
                  onChange={(event) => setSocialLink(event.target.value)}
                  placeholder="https://x.com/..."
                  className={`${inputClass} mt-2`}
                />
              </div>
            </div>

            {error ? (
              <p className="mt-5 rounded-lg border border-red-300/25 bg-red-300/10 p-3 text-sm text-red-100">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSaving}
              className={`${primaryButtonClass} mt-6 w-full`}
            >
              {isSaving ? "Creating jar..." : "Create jar"}
            </button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
