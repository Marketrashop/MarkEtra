import Link from "next/link";
import { redirect } from "next/navigation";

import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Globe2,
  Mail,
  UserCircle2,
} from "lucide-react";

import ProfileClient from "./ProfileClient";

import { DashboardPage } from "@/components/dashboard";

import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  ).format(date);
}

export default async function ProfilePage() {
  const session =
    await getCurrentSession();

  if (!session) {
    redirect("/");
  }

  const user =
    await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        secondaryPhoneNumber: true,
        country: true,
        avatarKey: true,
        status: true,
        createdAt: true,
      },
    });

  if (!user) {
    redirect("/");
  }

  /*
    `anchor` is the id of the matching input / section inside ProfileClient.
    Add these ids there (e.g. <input id="secondary-phone" />) so the hint
    link scrolls straight to the missing field.
  */
  const profileFields = [
    {
      value: user.firstName,
      label: "first name",
      anchor: "first-name",
    },
    {
      value: user.lastName,
      label: "last name",
      anchor: "last-name",
    },
    {
      value: user.phoneNumber,
      label: "phone number",
      anchor: "primary-phone",
    },
    {
      value: user.secondaryPhoneNumber,
      label: "secondary phone number",
      anchor: "secondary-phone",
    },
    {
      value: user.country,
      label: "country",
      anchor: "country",
    },
    {
      value: user.avatarKey,
      label: "profile photo",
      anchor: "avatar",
    },
  ];

  const missingFields =
    profileFields.filter(
      (field) => !field.value,
    );

  const completion = Math.round(
    ((profileFields.length -
      missingFields.length) /
      profileFields.length) *
      100,
  );

  const nextMissing = missingFields[0];

  const extraMissing =
    missingFields.length - 1;

  // Form fields open the edit dialog (handled in ProfileClient);
  // the avatar isn't in the form, so it scrolls to id="avatar" instead.
  const hintHref = nextMissing
    ? nextMissing.anchor === "avatar"
      ? "#avatar"
      : `/Profile?edit=${nextMissing.anchor}`
    : "#";

  return (
    <DashboardPage
      environment="user"
      breadcrumb={[
        {
          label: "Profile",
        },
      ]}
    >
      <section
        className="
          pt-1
          pb-5
          sm:pt-6
          sm:pb-6
        "
      >
        <section
          className="
            relative
            overflow-hidden
            rounded-lg
            border
            bg-[var(--user-card-bg)]
            p-3
            shadow-[var(--user-card-shadow)]
            sm:rounded-[var(--user-radius-lg)]
            sm:p-6
          "
          style={{
            borderColor:
              "var(--user-card-border)",
          }}
        >
          <div
            className="
              pointer-events-none
              absolute
              inset-0
            "
            style={{
              background:
                "radial-gradient(circle at top right, rgba(99,102,241,.14), transparent 38%), radial-gradient(circle at bottom left, rgba(59,130,246,.10), transparent 42%)",
            }}
          />

          <div
            className="
              relative
              flex
              flex-col
              gap-3
              sm:gap-5
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            <div className="max-w-2xl">
              <div
                className="
                  inline-flex
                  items-center
                  gap-1
                  rounded-full
                  border
                  px-1.5
                  py-0.5
                  text-[8px]
                  font-semibold
                  sm:px-2.5
                  sm:py-1
                  sm:text-[11px]
                "
                style={{
                  borderColor:
                    "var(--user-card-border)",
                  background:
                    "rgba(99,102,241,.08)",
                }}
              >
                <UserCircle2
                  size={10}
                  className="sm:h-3 sm:w-3"
                />

                Hello, {user.firstName} 👋
              </div>

              <h1
                className="
                  mt-1.5
                  text-2xl
                  font-extrabold
                  leading-none
                  tracking-tight
                  text-[var(--user-title)]
                  sm:mt-4
                  sm:text-4xl
                "
              >
                Your Profile.
              </h1>

              <p
                className="
                  mt-1.5
                  max-w-xl
                  text-[10px]
                  leading-4
                  text-[var(--user-text-muted)]
                  sm:mt-3
                  sm:text-[15px]
                  sm:leading-7
                "
              >
                Manage your personal details, keep your contact information
                up to date, and make sure your profile is always complete.
              </p>
            </div>

            <div
              className="
                grid
                grid-cols-2
                gap-1.5
                sm:gap-2.5
                lg:w-[430px]
              "
            >
              {/* Email */}
              <div
                className="
                  rounded-lg
                  border
                  p-2
                  sm:rounded-2xl
                  sm:p-4
                "
                style={{
                  borderColor:
                    "var(--user-card-border)",
                  background:
                    "rgba(255,255,255,.03)",
                }}
              >
                <Mail
                  size={12}
                  className="
                    text-[var(--user-primary)]
                    sm:h-4
                    sm:w-4
                  "
                />

                <p
                  className="
                    mt-1
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.06em]
                    text-[var(--user-text-muted)]
                    sm:mt-2
                    sm:text-[10px]
                    sm:tracking-[0.08em]
                  "
                >
                  Email
                </p>

                <p
                  className="
                    mt-0.5
                    flex
                    items-center
                    gap-1
                    text-[10px]
                    font-semibold
                    leading-4
                    text-[var(--user-title)]
                    sm:text-sm
                  "
                >
                  <BadgeCheck
                    size={12}
                    aria-hidden="true"
                    className="
                      shrink-0
                      text-emerald-400
                      sm:h-4
                      sm:w-4
                    "
                  />
                  Verified
                </p>
              </div>

              {/* Country */}
              <div
                className="
                  rounded-lg
                  border
                  p-2
                  sm:rounded-2xl
                  sm:p-4
                "
                style={{
                  borderColor:
                    "var(--user-card-border)",
                  background:
                    "rgba(255,255,255,.03)",
                }}
              >
                <Globe2
                  size={12}
                  className="
                    text-[var(--user-primary)]
                    sm:h-4
                    sm:w-4
                  "
                />

                <p
                  className="
                    mt-1
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.06em]
                    text-[var(--user-text-muted)]
                    sm:mt-2
                    sm:text-[10px]
                    sm:tracking-[0.08em]
                  "
                >
                  Country
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-[10px]
                    font-semibold
                    leading-4
                    text-[var(--user-title)]
                    sm:text-sm
                  "
                >
                  {user.country}
                </p>
              </div>

              {/* Member since */}
              <div
                className="
                  rounded-lg
                  border
                  p-2
                  sm:rounded-2xl
                  sm:p-4
                "
                style={{
                  borderColor:
                    "var(--user-card-border)",
                  background:
                    "rgba(255,255,255,.03)",
                }}
              >
                <CalendarDays
                  size={12}
                  className="
                    text-[var(--user-primary)]
                    sm:h-4
                    sm:w-4
                  "
                />

                <p
                  className="
                    mt-1
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.06em]
                    text-[var(--user-text-muted)]
                    sm:mt-2
                    sm:text-[10px]
                    sm:tracking-[0.08em]
                  "
                >
                  Member Since
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-[10px]
                    font-semibold
                    leading-4
                    text-[var(--user-title)]
                    sm:text-sm
                  "
                >
                  {formatDate(
                    user.createdAt,
                  )}
                </p>
              </div>

              {/* Profile completion */}
              <div
                className="
                  rounded-lg
                  border
                  p-2
                  sm:rounded-2xl
                  sm:p-4
                "
                style={{
                  borderColor:
                    "var(--user-card-border)",
                  background:
                    "rgba(255,255,255,.03)",
                }}
              >
                <CheckCircle2
                  size={12}
                  className={`
                    sm:h-4
                    sm:w-4
                    ${
                      completion === 100
                        ? "text-emerald-400"
                        : "text-[var(--user-primary)]"
                    }
                  `}
                />

                <p
                  className="
                    mt-1
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.06em]
                    text-[var(--user-text-muted)]
                    sm:mt-2
                    sm:text-[10px]
                    sm:tracking-[0.08em]
                  "
                >
                  Profile
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-[10px]
                    font-semibold
                    leading-4
                    text-[var(--user-title)]
                    sm:text-sm
                  "
                >
                  {completion}% Complete
                </p>

                <div
                  role="progressbar"
                  aria-label="Profile completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={completion}
                  className="
                    mt-1.5
                    h-1
                    w-full
                    overflow-hidden
                    rounded-full
                    bg-white/10
                    sm:mt-2
                  "
                >
                  <div
                    className="
                      h-full
                      rounded-full
                      transition-[width]
                      duration-500
                    "
                    style={{
                      width: `${completion}%`,
                      background:
                        completion === 100
                          ? "#34d399"
                          : "linear-gradient(90deg, #6366f1, #60a5fa)",
                    }}
                  />
                </div>

                {nextMissing ? (
                  <Link
                    href={hintHref}
                    scroll={false}
                    className="
                      group
                      mt-1.5
                      inline-flex
                      items-start
                      gap-0.5
                      text-[8px]
                      font-semibold
                      leading-3
                      text-[var(--user-primary)]
                      hover:underline
                      sm:mt-2
                      sm:text-[11px]
                      sm:leading-4
                    "
                  >
                    <span>
                      Add your{" "}
                      {nextMissing.label}
                      {extraMissing > 0
                        ? ` +${extraMissing} more`
                        : " to finish"}
                    </span>

                    <ArrowRight
                      size={10}
                      aria-hidden="true"
                      className="
                        mt-px
                        shrink-0
                        transition-transform
                        group-hover:translate-x-0.5
                        sm:h-3
                        sm:w-3
                      "
                    />
                  </Link>
                ) : (
                  <p
                    className="
                      mt-1.5
                      text-[8px]
                      font-semibold
                      leading-3
                      text-emerald-400
                      sm:mt-2
                      sm:text-[11px]
                      sm:leading-4
                    "
                  >
                    Your profile is complete
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <div
          className="
            mt-4
            sm:mt-8
          "
        >
          <ProfileClient
            user={{
              ...user,
              createdAt:
                user.createdAt.toISOString(),
            }}
          />
        </div>
      </section>
    </DashboardPage>
  );
}