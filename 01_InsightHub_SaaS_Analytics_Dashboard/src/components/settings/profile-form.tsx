"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { TIMEZONES, profileSchema, type ProfileFormValues } from "@/features/settings/schema";
import { profileUpdated } from "@/features/settings/settings-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { FormField, SettingsSection, describedBy } from "./form-field";

const BIO_LIMIT = 160;

export function ProfileForm() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.settings.profile);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
    mode: "onTouched",
  });

  // Re-sync when the stored profile changes (e.g. after preferences load from storage).
  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  const bioLength = watch("bio")?.length ?? 0;

  const onSubmit = (values: ProfileFormValues) => {
    dispatch(profileUpdated(values));
    toast.success("Profile updated", { description: "Your changes are saved in this browser." });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <SettingsSection
        title="User profile"
        description="Shown in the account menu and on the overview greeting. Stored locally because this demo has no user accounts."
        footer={
          <>
            <Button variant="ghost" onClick={() => reset(profile)} disabled={!isDirty || isSubmitting}>
              Discard changes
            </Button>
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              Save profile
            </Button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
            <Input
              id="fullName"
              autoComplete="name"
              aria-invalid={errors.fullName ? true : undefined}
              aria-describedby={describedBy("fullName", Boolean(errors.fullName))}
              {...register("fullName")}
            />
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email", Boolean(errors.email))}
              {...register("email")}
            />
          </FormField>
          <FormField id="jobTitle" label="Job title" error={errors.jobTitle?.message}>
            <Input
              id="jobTitle"
              autoComplete="organization-title"
              aria-invalid={errors.jobTitle ? true : undefined}
              aria-describedby={describedBy("jobTitle", Boolean(errors.jobTitle))}
              {...register("jobTitle")}
            />
          </FormField>
          <FormField id="company" label="Company" error={errors.company?.message}>
            <Input
              id="company"
              autoComplete="organization"
              aria-invalid={errors.company ? true : undefined}
              aria-describedby={describedBy("company", Boolean(errors.company))}
              {...register("company")}
            />
          </FormField>
          <FormField id="timezone" label="Time zone" error={errors.timezone?.message} className="sm:col-span-2">
            <NativeSelect
              id="timezone"
              className="sm:max-w-xs"
              aria-invalid={errors.timezone ? true : undefined}
              aria-describedby={describedBy("timezone", Boolean(errors.timezone))}
              {...register("timezone")}
            >
              {TIMEZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replace(/_/g, " ")}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField
            id="bio"
            label="Bio"
            error={errors.bio?.message}
            hint={`${bioLength}/${BIO_LIMIT} characters`}
            className="sm:col-span-2"
          >
            <Textarea
              id="bio"
              rows={3}
              placeholder="A short description of your role"
              aria-invalid={errors.bio ? true : undefined}
              aria-describedby={describedBy("bio", true)}
              {...register("bio")}
            />
          </FormField>
        </div>
      </SettingsSection>
    </form>
  );
}
