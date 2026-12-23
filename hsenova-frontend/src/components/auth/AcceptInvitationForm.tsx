"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { errorMessage, setToken } from "@/src/lib/api";
import { homeForRole } from "@/src/lib/roles";
import { useApi } from "@/src/hooks/useApi";
import { acceptInvitation, getInvitation, type InvitationDetails } from "@/src/features/users/api";

export default function AcceptInvitationForm({ token }: { token: string }) {
  const fetcher = useCallback(
    () => (token ? getInvitation(token) : Promise.reject(new Error("Lien d'invitation invalide."))),
    [token]
  );
  const { data: invitation, loading, error } = useApi(fetcher);

  if (loading) {
    return <p className="ml-8 mt-16 font-secondary text-grey">Checking your invitation...</p>;
  }

  if (error || !invitation) {
    return (
      <div className="ml-8 mr-8 mt-16">
        <h1 className="font-primary text-3xl font-bold text-white">Invitation unavailable</h1>
        <p className="mt-3 font-secondary text-danger">{error}</p>
        <Link href="/login" className="mt-6 inline-block font-secondary text-primary">
          Go to sign in
        </Link>
      </div>
    );
  }

  return <Form token={token} invitation={invitation} />;
}

function Form({ token, invitation }: { token: string; invitation: InvitationDetails }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(invitation.firstName ?? "");
  const [lastName, setLastName] = useState(invitation.lastName ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < invitation.passwordMinLength) {
      setError(`Password must be at least ${invitation.passwordMinLength} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await acceptInvitation({
        token,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password,
      });
      setToken(result.token);
      router.replace(homeForRole(result.user.role));
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  const field = "flex w-full max-w-[600px] mt-2 h-[50px] items-center rounded-md border border-white px-5";
  const input = "w-full bg-transparent font-secondary text-base text-white outline-none placeholder:text-white/70";

  return (
    <form onSubmit={handleSubmit} className="px-8 pb-8">
      <h1 className="mt-12 font-primary text-3xl font-bold text-white">Join {invitation.companyName}</h1>
      <p className="mt-2 font-primary text-grey">
        You were invited as <span className="text-primary">{invitation.role}</span> ({invitation.email}).
      </p>

      {error && <p className="mt-3 text-sm text-danger">{error}</p>}

      <div className="mt-6 grid max-w-[600px] grid-cols-2 gap-4">
        <div>
          <label className="block font-secondary text-base text-white">First name</label>
          <div className={field}>
            <UserRound size={20} className="mr-3 text-white" />
            <input required className={input} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block font-secondary text-base text-white">Last name</label>
          <div className={field}>
            <input required className={input} value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
        </div>
      </div>

      <label className="mt-5 block font-secondary text-base text-white">Password</label>
      <div className={field}>
        <LockKeyhole size={20} className="mr-3 text-white" />
        <input
          required
          type={showPassword ? "text" : "password"}
          placeholder={`At least ${invitation.passwordMinLength} characters`}
          className={input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="button" onClick={() => setShowPassword((v) => !v)} className="ml-3 text-white" aria-label="Show password">
          {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
        </button>
      </div>

      <label className="mt-5 block font-secondary text-base text-white">Confirm password</label>
      <div className={field}>
        <LockKeyhole size={20} className="mr-3 text-white" />
        <input
          required
          type={showPassword ? "text" : "password"}
          className={input}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 flex h-[49px] w-full max-w-[600px] items-center justify-center gap-3 rounded-md bg-primary font-secondary text-lg font-medium text-white disabled:opacity-50"
      >
        {submitting ? "Creating your account..." : "Accept invitation"}
        {!submitting && <ArrowRight size={24} />}
      </button>
    </form>
  );
}
