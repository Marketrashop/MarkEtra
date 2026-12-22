"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import { DangerZone } from "./DangerZone";
import { EditProfileDialog } from "./EditProfileDialog";
import ProfileHeader from "./ProfileHeader";

import type {
  ProfileFormValues,
  ProfileUser,
} from "./profile.types";

type Props = {
  user: ProfileUser;
};

/* Fields that live inside the edit dialog (must match the input ids). */
const EDITABLE_FIELDS = new Set([
  "first-name",
  "last-name",
  "primary-phone",
  "secondary-phone",
  "country",
]);

export default function ProfileClient({
  user,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams =
    useSearchParams();

  const [profile, setProfile] =
    useState(user);

  const [editOpen, setEditOpen] =
    useState(false);

  const [focusField, setFocusField] =
    useState<string | null>(null);

  /*
    Open the dialog from a link like /Profile?edit=secondary-phone
    (used by the "Add your ... to finish" hint), then clean the URL
    so a refresh doesn't reopen it.
  */
  const editParam =
    searchParams.get("edit");

  useEffect(() => {
    if (!editParam) {
      return;
    }

    if (EDITABLE_FIELDS.has(editParam)) {
      setFocusField(editParam);
      setEditOpen(true);
    }

    router.replace(pathname, {
      scroll: false,
    });
  }, [editParam, pathname, router]);

  const formValues =
    useMemo<ProfileFormValues>(
      () => ({
        firstName:
          profile.firstName,

        lastName:
          profile.lastName,

        phoneNumber:
          profile.phoneNumber,

        secondaryPhoneNumber:
          profile.secondaryPhoneNumber ??
          "",

        country:
          profile.country,
      }),
      [profile],
    );

  function openEditor() {
    setFocusField(null);
    setEditOpen(true);
  }

  function closeEditor() {
    setEditOpen(false);
    setFocusField(null);
  }

  function handleProfileUpdated(
    values: ProfileFormValues,
  ) {
    setProfile((previous) => ({
      ...previous,

      firstName:
        values.firstName,

      lastName:
        values.lastName,

      phoneNumber:
        values.phoneNumber,

      secondaryPhoneNumber:
        values.secondaryPhoneNumber ||
        null,

      country:
        values.country,
    }));

    closeEditor();

    router.refresh();
  }

  return (
    <div
      className="
        flex
        w-full
        flex-col
        gap-4
        sm:gap-8
      "
    >
      <ProfileHeader
        user={profile}
        onEdit={openEditor}
      />

      <EditProfileDialog
        open={editOpen}
        onClose={closeEditor}
        initialValues={
          formValues
        }
        onSuccess={
          handleProfileUpdated
        }
        focusField={focusField}
      />

      <DangerZone />
    </div>
  );
}