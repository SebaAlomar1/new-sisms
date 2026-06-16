import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useCreateCity } from "../../api/hooks/useCities";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { canAddCityForUser } from "../../utils/cityDisplayMode";
import { setSelectedCity } from "../../store/citySlice";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Label } from "../ui/Label";
import { Modal } from "../ui/Modal";
import { formatApiError } from "../../utils/formatApiError";

type Form = { name: string };

export function AddCityButton() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const createCity = useCreateCity();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<Form>({
    defaultValues: { name: "" },
  });

  if (!canAddCityForUser(user)) {
    return null;
  }

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const city = await createCity.mutateAsync({ name: values.name.trim() });
      dispatch(setSelectedCity(city.id));
      reset();
      setOpen(false);
    } catch (e) {
      setError(formatApiError(e, t));
    }
  });

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="gap-1.5 whitespace-nowrap font-semibold"
        onClick={() => setOpen(true)}
      >
        {t("city.addNew")}
      </Button>

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setError(null);
        }}
        title={t("city.addNewTitle")}
      >
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <div>
            <Label htmlFor="city-name">{t("city.nameField")}</Label>
            <Input
              id="city-name"
              {...register("name", { required: true })}
              placeholder={t("city.nameFieldPlaceholder")}
              autoFocus
            />
          </div>
          <p className="text-xs text-text-muted">{t("city.addNewHint")}</p>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={formState.isSubmitting || createCity.isPending}>
              {formState.isSubmitting || createCity.isPending ? t("city.creating") : t("city.saveCity")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
