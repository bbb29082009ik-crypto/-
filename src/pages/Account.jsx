import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavorites } from "../context/FavoritesContext";
import { supabase } from "../supabase";
import "./account.css";

export default function Account() {
  const { t } = useTranslation();
  const { user, ids, status, canImport, importGuest } = useFavorites();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function run(action) {
    setBusy(true);
    setNotice("");
    try {
      setNotice(await action());
    } catch {
      setNotice("account.failure");
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = { email: form.get("email").trim(), password: form.get("password") };
    run(async () => {
      const { data, error } = register
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: location.origin + "/account" } })
        : await supabase.auth.signInWithPassword(credentials);
      if (error) return register ? "account.failure" : "account.invalid";
      if (!data.session) {
        setRegister(false);
        return "account.confirm";
      }
      return "";
    });
  }

  return (
    <main className="account">
      <h1>{t("nav.account")}</h1>
      {!supabase ? <p>{t("account.offline")}</p> : user === undefined ? <p>{t("common.loading")}</p> : user ? (
        <>
          <p>{user.email}</p>
          <Link to="/favorites">{t("nav.favorites")} · {status === "ready" ? ids.length : "…"}</Link>
          <p>{t(status === "error" ? "account.syncError" : "account.sync")}</p>
          {canImport && <button className="place-button" disabled={busy} onClick={() =>
            run(async () => await importGuest() ? "account.imported" : "account.syncError")
          }>{t("account.import")}</button>}
          <button className="account-link" disabled={busy} onClick={() =>
            run(async () => (await supabase.auth.signOut({ scope: "local" })).error ? "account.failure" : "")
          }>{t("account.logout")}</button>
        </>
      ) : (
        <>
          <p>{t("account.sync")}</p>
          <form onSubmit={submit}>
            <label>Email<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
            <label>{t("account.password")}<input name="password" type="password" required
              minLength={register ? 8 : 1} autoComplete={register ? "new-password" : "current-password"} /></label>
            {register && <small>{t("account.minimum")}</small>}
            <button type="submit" className="place-button" disabled={busy}>
              {t(register ? "account.register" : "account.login")}
            </button>
          </form>
          <button className="account-link" disabled={busy} onClick={() => {
            setRegister(!register);
            setNotice("");
          }}>{t(register ? "account.login" : "account.register")}</button>
        </>
      )}
      {notice && <p role="status">{t(notice)}</p>}
      <Link to="/privacy">{t("nav.privacy")}</Link>
    </main>
  );
}
