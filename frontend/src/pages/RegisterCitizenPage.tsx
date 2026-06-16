import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { RegisterBackToHubButton } from "../components/auth/RegisterBackToHubButton";
import { CitySelectField } from "../components/city/CitySelectField";
import { PublicIconField, PublicPasswordField } from "../components/public/PublicUi";
import { useCitizenRegistrationSubmit } from "../hooks/useCitizenRegistrationSubmit";

export function RegisterCitizenPage() {
  const { t, i18n } = useTranslation();
  const {
    register,
    formState,
    watch,
    error,
    cityValidationActive,
    existingCityNotice,
    onSubmit,
    requestedCityReg,
    onCityChange,
  } = useCitizenRegistrationSubmit(t, i18n.language);

  const isBusy = formState.isSubmitting;
  const fullName = register("fullName", { required: true });
  const email = register("email", { required: true });
  const password = register("password", { required: true, minLength: 8 });
  register("cityId");
  const cityId = watch("cityId") ?? "";

  return (
    <AuthScreenShell
      ariaBusy={isBusy}
      title={t("auth.registerCitizenPageTitle")}
      hint={t("auth.registerCitizenPageHint")}
      variant="register"
    >
      <form className="portal-auth-form" onSubmit={onSubmit} noValidate autoComplete="off">
        <PublicIconField
          id="fullName"
          autoComplete="name"
          icon={UserRound}
          label={t("auth.fullName")}
          placeholder={t("auth.fullName")}
          name={fullName.name}
          ref={fullName.ref}
          onBlur={fullName.onBlur}
          onChange={fullName.onChange}
        />
        <PublicIconField
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          icon={Mail}
          label={t("auth.email")}
          placeholder={t("auth.emailPlaceholder")}
          name={email.name}
          ref={email.ref}
          onBlur={email.onBlur}
          onChange={email.onChange}
        />
        <PublicPasswordField
          id="password"
          autoComplete="new-password"
          icon={LockKeyhole}
          label={t("auth.passwordMin")}
          placeholder={t("auth.passwordPlaceholder")}
          name={password.name}
          ref={password.ref}
          onBlur={password.onBlur}
          onChange={password.onChange}
        />

        <CitySelectField
          id="register-city"
          hint={t("city.loginHint")}
          cityId={cityId}
          showValidation={cityValidationActive}
          existingCityNotice={existingCityNotice}
          onCityChange={onCityChange}
          requestedCityRegister={requestedCityReg}
        />

        {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}

        <button type="submit" className="portal-auth-submit" disabled={isBusy}>
          {isBusy ? t("auth.creating") : t("auth.createCitizenAccount")}
        </button>
      </form>

      <RegisterBackToHubButton />

      <p className="portal-auth-footer">
        {t("auth.haveAccount")}{" "}
        <Link className="portal-auth-link" to="/login">
          {t("auth.signInLink")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
